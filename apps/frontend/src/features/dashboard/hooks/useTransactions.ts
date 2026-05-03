'use client';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { Transaction, PaginatedTransactions } from '@shared/types/transaction.types';

export function useTransactions(page: number, limit: number) {
  return useQuery({
    queryKey: ['transactions', 'page', page, limit],
    queryFn: () =>
      api
        .get<PaginatedTransactions<Transaction>>('/transactions/page', { params: { page, limit } })
        .then((r) => r.data),
  });
}
