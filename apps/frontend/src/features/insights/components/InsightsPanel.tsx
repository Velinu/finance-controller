'use client';
import { Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useInsights } from '../hooks/useInsights';

export function InsightsPanel() {
  const { text, status, generate } = useInsights();

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" />
          AI Financial Insights
        </CardTitle>
        <Button size="sm" onClick={generate} disabled={status === 'streaming'}>
          {status === 'streaming' ? 'Analysing…' : status === 'done' ? 'Regenerate' : 'Generate'}
        </Button>
      </CardHeader>

      <CardContent>
        {status === 'idle' && (
          <p className="text-sm text-muted-foreground">
            Click Generate to get AI-powered insights about your spending.
          </p>
        )}

        {status === 'error' && (
          <p className="text-sm text-destructive">
            Failed to generate insights. Check your API key and try again.
          </p>
        )}

        {status === 'streaming' && !text && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="inline-block w-1.5 h-4 bg-primary animate-pulse" />
            Thinking…
          </div>
        )}

        {(status === 'streaming' || status === 'done') && text && (
          <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">
            {text}
            {status === 'streaming' && (
              <span className="inline-block w-1.5 h-4 ml-0.5 bg-primary animate-pulse align-middle" />
            )}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
