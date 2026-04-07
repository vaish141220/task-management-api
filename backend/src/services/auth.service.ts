import bcrypt from 'bcrypt';
import prisma from '../utils/prisma';
import { signAccessToken, signRefreshToken, verifyRefreshToken, getRefreshTokenExpiry } from '../utils/jwt';
import { createError } from '../utils/errors';

const SALT_ROUNDS = 12;

export async function registerUser(name: string, email: string, password: string) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw createError.conflict('An account with this email already exists');

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await prisma.user.create({
    data: { name, email, passwordHash },
    select: { id: true, name: true, email: true, createdAt: true },
  });

  const tokens = await generateTokenPair(user.id, user.email);
  return { user, ...tokens };
}

export async function loginUser(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw createError.unauthorized('Invalid email or password');

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) throw createError.unauthorized('Invalid email or password');

  const safeUser = { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt };
  const tokens = await generateTokenPair(user.id, user.email);
  return { user: safeUser, ...tokens };
}

export async function refreshAccessToken(refreshToken: string) {
  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw createError.unauthorized('Invalid or expired refresh token');
  }

  const stored = await prisma.refreshToken.findUnique({ where: { token: refreshToken } });
  if (!stored || stored.expiresAt < new Date()) {
    throw createError.unauthorized('Refresh token not found or expired');
  }

  const accessToken = signAccessToken({ sub: payload.sub, email: payload.email });
  return { accessToken };
}

export async function logoutUser(refreshToken: string) {
  await prisma.refreshToken.deleteMany({ where: { token: refreshToken } });
}

async function generateTokenPair(userId: string, email: string) {
  const accessToken = signAccessToken({ sub: userId, email });
  const refreshToken = signRefreshToken({ sub: userId, email });

  await prisma.refreshToken.create({
    data: { token: refreshToken, userId, expiresAt: getRefreshTokenExpiry() },
  });

  return { accessToken, refreshToken };
}
