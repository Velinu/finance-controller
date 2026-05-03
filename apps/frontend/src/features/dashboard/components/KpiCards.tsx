'use client';
import { SummaryCard } from './SummaryCard';
import { useKpi } from '../hooks/useKpi';

function fmt(value: number) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function KpiCards() {
  const { data, isLoading } = useKpi();

  const placeholder = 'R$ —';

  return (
    <div className="grid grid-cols-3 gap-4">
      <SummaryCard
        title="Income"
        value={isLoading || !data ? placeholder : fmt(data.income)}
        variant="income"
      />
      <SummaryCard
        title="Expenses"
        value={isLoading || !data ? placeholder : fmt(data.expense)}
        variant="expense"
      />
      <SummaryCard
        title="Balance"
        value={isLoading || !data ? placeholder : fmt(data.balance)}
        variant="balance"
      />
    </div>
  );
}
