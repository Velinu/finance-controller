import { KpiCards } from '@/features/dashboard/components/KpiCards';
import { TransactionsTable } from '@/features/dashboard/components/TransactionsTable';

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <KpiCards />
      <TransactionsTable />
    </div>
  );
}
