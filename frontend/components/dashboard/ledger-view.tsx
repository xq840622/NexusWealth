'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CategorizedTransaction } from '@/types';

interface LedgerViewProps {
  transactions: CategorizedTransaction[];
}

export function LedgerView({ transactions }: LedgerViewProps) {
  const getSentimentColor = (sentiment?: string) => {
    switch (sentiment) {
      case 'positive':
        return 'text-green-400';
      case 'negative':
        return 'text-red-400';
      default:
        return 'text-muted-foreground';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>交易账本</CardTitle>
        <CardDescription>AI 分类的交易记录</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-2 max-h-[600px] overflow-y-auto">
          {transactions.map((tx) => (
            <div
              key={tx.id}
              className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
            >
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <p className="font-medium">{tx.description}</p>
                  {tx.isAdjusted && (
                    <span className="text-xs px-2 py-0.5 rounded bg-primary/20 text-primary">
                      权责调整
                    </span>
                  )}
                  {tx.isRecurring && (
                    <span className="text-xs px-2 py-0.5 rounded bg-secondary text-secondary-foreground">
                      定期
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span>{new Date(tx.date).toLocaleDateString()}</span>
                  <span className={getSentimentColor(tx.sentiment)}>
                    {tx.category} • {tx.subCategory}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <p
                  className={`text-lg font-semibold ${
                    tx.type === 'income' ? 'text-green-400' : 'text-red-400'
                  }`}
                >
                  {tx.type === 'income' ? '+' : '-'}
                  {tx.amount.toLocaleString('zh-CN', {
                    style: 'currency',
                    currency: 'CNY',
                  })}
                </p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

