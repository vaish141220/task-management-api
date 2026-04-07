import { TaskStatus, Priority, Prisma } from '@prisma/client';
import prisma from '../utils/prisma';
import { createError } from '../utils/errors';

interface TaskFilters {
  page?: number;
  limit?: number;
  status?: TaskStatus;
  priority?: Priority;
  search?: string;
  sortBy?: 'createdAt' | 'dueDate' | 'priority';
  sortDir?: 'asc' | 'desc';
}

const STATUS_CYCLE: TaskStatus[] = ['PENDING', 'IN_PROGRESS', 'COMPLETED'];

export async function getTasks(userId: string, filters: TaskFilters) {
  const page = Math.max(1, filters.page || 1);
  const limit = Math.min(50, Math.max(1, filters.limit || 10));
  const skip = (page - 1) * limit;

  const where: Prisma.TaskWhereInput = {
    userId,
    ...(filters.status && { status: filters.status }),
    ...(filters.priority && { priority: filters.priority }),
    ...(filters.search && {
      OR: [
        { title: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
      ],
    }),
  };

  const orderBy: Prisma.TaskOrderByWithRelationInput =
    filters.sortBy === 'priority'
      ? { priority: filters.sortDir || 'desc' }
      : { [filters.sortBy || 'createdAt']: filters.sortDir || 'desc' };

  const [data, total] = await Promise.all([
    prisma.task.findMany({ where, orderBy, skip, take: limit }),
    prisma.task.count({ where }),
  ]);

  return {
    data,
    meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
  };
}

export async function getTaskById(id: string, userId: string) {
  const task = await prisma.task.findUnique({ where: { id } });
  if (!task || task.userId !== userId) throw createError.notFound('Task');
  return task;
}

export async function createTask(
  userId: string,
  data: {
    title: string;
    description?: string;
    status?: TaskStatus;
    priority?: Priority;
    dueDate?: string | null;
  }
) {
  return prisma.task.create({
    data: {
      userId,
      title: data.title,
      description: data.description,
      status: data.status || 'PENDING',
      priority: data.priority || 'MEDIUM',
      dueDate: data.dueDate ? new Date(data.dueDate) : null,
    },
  });
}

export async function updateTask(
  id: string,
  userId: string,
  data: {
    title?: string;
    description?: string | null;
    status?: TaskStatus;
    priority?: Priority;
    dueDate?: string | null;
  }
) {
  await getTaskById(id, userId);
  return prisma.task.update({
    where: { id },
    data: {
      ...data,
      dueDate: data.dueDate !== undefined ? (data.dueDate ? new Date(data.dueDate) : null) : undefined,
    },
  });
}

export async function deleteTask(id: string, userId: string) {
  await getTaskById(id, userId);
  await prisma.task.delete({ where: { id } });
}

export async function toggleTask(id: string, userId: string) {
  const task = await getTaskById(id, userId);
  const currentIndex = STATUS_CYCLE.indexOf(task.status);
  const nextStatus = STATUS_CYCLE[(currentIndex + 1) % STATUS_CYCLE.length];
  return prisma.task.update({ where: { id }, data: { status: nextStatus } });
}
