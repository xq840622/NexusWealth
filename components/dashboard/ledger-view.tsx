'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CategorizedTransaction } from '@/types';
import { Edit2, CheckCircle2, XCircle } from 'lucide-react';
import { useState } from 'react';

interface LedgerViewProps {
  transactions: CategorizedTransaction[];
  onAdjust?: (id: string) => void;
}

export function LedgerView({ transactions, onAdjust }: LedgerViewProps) {
  const [adjustedIds, setAdjustedIds] = useState<Set<string>>(new Set());

  const handleAdjust = (id: string) => {
    setAdjustedIds(new Set([...adjustedIds, id]));
    onAdjust?.(id);
  };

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
        <CardDescription>AI 分类的交易记录，支持手动调整</CardDescription>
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
                {adjustedIds.has(tx.id) ? (
                  <div className="flex items-center gap-1 text-green-400">
                    <CheckCircle2 className="h-4 w-4" />
                    <span className="text-xs">已调整</span>
                  </div>
                ) : (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleAdjust(tx.id)}
                    className="h-8"
                  >
                    <Edit2 className="h-4 w-4 mr-1" />
                    调整
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

