'use client';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { toast } from 'react-toastify';
import { api } from '@/lib/api';
import type { LoginFormData } from '../schemas/login.schema';

export function useLogin() {
  const router = useRouter();

  return useMutation({
    mutationFn: (data: LoginFormData) => api.post('/auth/login', data),
    onSuccess: () => router.push('/dashboard'),
    onError: (error: any) => {
      const message = error.response?.data?.message ?? 'Login failed';
      toast.error(message);
    },
  });
}
