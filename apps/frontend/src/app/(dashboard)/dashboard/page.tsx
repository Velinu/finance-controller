import { SummaryCard } from '@/features/dashboard/components/SummaryCard';

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-4">
        <SummaryCard title="Income" value="R$ —" variant="income" />
        <SummaryCard title="Expenses" value="R$ —" variant="expense" />
        <SummaryCard title="Balance" value="R$ —" variant="balance" />
      </div>
      <div className="rounded-lg border border-border bg-card p-6">
        <h2 className="text-sm font-semibold text-muted-foreground mb-4">Recent Transactions</h2>
        <p className="text-muted-foreground text-sm">Upload a CSV to see transactions.</p>
      </div>
    </div>
  );
}
