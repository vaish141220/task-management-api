  'use client';
  import { useState } from 'react';
  import Link from 'next/link';
  import { useForm } from 'react-hook-form';
  import { zodResolver } from '@hookform/resolvers/zod';
  import { z } from 'zod';
  import { useAuth } from '@/hooks/useAuth';
  import toast from 'react-hot-toast';
  import { Loader2, CheckSquare } from 'lucide-react';

  const schema = z.object({
    email: z.string().email('Invalid email'),
    password: z.string().min(1, 'Password is required'),
  });
  type FormData = z.infer<typeof schema>;

  export default function LoginPage() {
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
      resolver: zodResolver(schema),
    });

    const onSubmit = async (data: FormData) => {
      setLoading(true);
      try {
        await login(data.email, data.password);
      } catch (err: any) {
        toast.error(err.response?.data?.error?.message || 'Login failed');
      } finally {
        setLoading(false);
      }
    };

    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-sky-50 to-slate-100 p-4">
        <div className="w-full max-w-md">
          <div className="flex items-center gap-2 justify-center mb-8">
            <CheckSquare className="text-sky-600" size={32} />
            <span className="text-2xl font-bold text-slate-900">TaskFlow</span>
          </div>
          <div className="card p-8 animate-fade-in">
            <h1 className="text-xl font-semibold text-slate-900 mb-1">Welcome back</h1>
            <p className="text-sm text-slate-500 mb-6">Sign in to your account</p>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="label">Email</label>
                <input {...register('email')} type="email" className="input" placeholder="you@example.com" />
                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
              </div>
              <div>
                <label className="label">Password</label>
                <input {...register('password')} type="password" className="input" placeholder="••••••••" />
                {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
                {loading ? <Loader2 size={16} className="animate-spin" /> : null}
                {loading ? 'Signing in…' : 'Sign in'}
              </button>
            </form>

            <p className="text-center text-sm text-slate-500 mt-6">
              Don&apos;t have an account?{' '}
              <Link href="/register" className="text-sky-600 font-medium hover:underline">Register</Link>
            </p>
          </div>
        </div>
      </div>
    );
  }
