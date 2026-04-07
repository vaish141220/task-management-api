import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';

export function useAuth() {
  const router = useRouter();
  const { setAuth, clearAuth, refreshToken } = useAuthStore();

  const login = async (email: string, password: string) => {
    const { data } = await api.post('/auth/login', { email, password });
    setAuth(data.user, data.accessToken, data.refreshToken);
    router.push('/tasks');
    // router.push('/dashboard');
  };

  const register = async (name: string, email: string, password: string) => {
    const { data } = await api.post('/auth/register', { name, email, password });
    setAuth(data.user, data.accessToken, data.refreshToken);
    router.push('/tasks');
    // router.push('/dashboard');
  };

  const logout = async () => {
    try {
      if (refreshToken) await api.post('/auth/logout', { refreshToken });
    } catch {}
    clearAuth();
    router.push('/login');
    toast.success('Logged out successfully');
  };

  return { login, register, logout };
}
