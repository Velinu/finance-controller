import { InsightsPanel } from '@/features/insights/components/InsightsPanel';

export default function InsightsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold">Insights</h1>
        <p className="text-sm text-muted-foreground mt-1">
          AI analysis of your spending patterns and recommendations.
        </p>
      </div>
      <InsightsPanel />
    </div>
  );
}
