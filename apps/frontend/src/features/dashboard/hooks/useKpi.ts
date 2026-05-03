'use client';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { TransactionSummary } from '@shared/types/transaction.types';

export function useKpi() {
  return useQuery({
    queryKey: ['transactions', 'kpi'],
    queryFn: () => api.get<TransactionSummary>('/transactions/kpi').then((r) => r.data),
  });
}
