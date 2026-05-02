'use client';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';

export function Header() {
  const router = useRouter();
  const { mutate: logout } = useMutation({
    mutationFn: () => api.post('/auth/logout'),
    onSuccess: () => router.push('/login'),
  });

  return (
    <header className="h-16 border-b border-border bg-card flex items-center justify-between px-6">
      <h1 className="text-lg font-semibold">Good morning 👋</h1>
      <Button variant="ghost" size="sm" onClick={() => logout()}>Sign out</Button>
    </header>
  );
}
