import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface SummaryCardProps {
  title: string;
  value: string;
  variant: 'income' | 'expense' | 'balance';
}

const variantStyles = {
  income: 'text-emerald-400',
  expense: 'text-rose-400',
  balance: 'text-primary',
};

export function SummaryCard({ title, value, variant }: SummaryCardProps) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className={cn('text-2xl font-bold', variantStyles[variant])}>{value}</p>
      </CardContent>
    </Card>
  );
}
