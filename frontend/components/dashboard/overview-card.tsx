'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, TrendingDown, DollarSign } from 'lucide-react';
import { MonthlySummary } from '@/types';

interface OverviewCardProps {
  latestMonth: MonthlySummary;
}

export function OverviewCard({ latestMonth }: OverviewCardProps) {
  const rawCashflow = latestMonth.rawIncome - latestMonth.rawExpense;
  const adjustedCashflow = latestMonth.netCashflow;
  const difference = adjustedCashflow - rawCashflow;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <DollarSign className="h-5 w-5" />
          月度现金流概览
        </CardTitle>
        <CardDescription>实际支出 vs 原始支出对比</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">原始现金流</p>
            <p className="text-2xl font-bold">
              {rawCashflow.toLocaleString('zh-CN', {
                style: 'currency',
                currency: 'CNY',
              })}
            </p>
            <div className="flex items-center gap-1 text-xs">
              <span>收入: </span>
              <span className="text-green-400">
                {latestMonth.rawIncome.toLocaleString('zh-CN', {
                  style: 'currency',
                  currency: 'CNY',
                })}
              </span>
            </div>
            <div className="flex items-center gap-1 text-xs">
              <span>支出: </span>
              <span className="text-red-400">
                {latestMonth.rawExpense.toLocaleString('zh-CN', {
                  style: 'currency',
                  currency: 'CNY',
                })}
              </span>
            </div>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">调整后现金流</p>
            <p className="text-2xl font-bold text-primary">
              {adjustedCashflow.toLocaleString('zh-CN', {
                style: 'currency',
                currency: 'CNY',
              })}
            </p>
            <div className="flex items-center gap-1 text-xs">
              <span>收入: </span>
              <span className="text-green-400">
                {latestMonth.adjustedIncome.toLocaleString('zh-CN', {
                  style: 'currency',
                  currency: 'CNY',
                })}
              </span>
            </div>
            <div className="flex items-center gap-1 text-xs">
              <span>支出: </span>
              <span className="text-red-400">
                {latestMonth.adjustedExpense.toLocaleString('zh-CN', {
                  style: 'currency',
                  currency: 'CNY',
                })}
              </span>
            </div>
          </div>
        </div>
        {difference !== 0 && (
          <div className="flex items-center gap-2 pt-2 border-t">
            {difference > 0 ? (
              <TrendingUp className="h-4 w-4 text-green-400" />
            ) : (
              <TrendingDown className="h-4 w-4 text-red-400" />
            )}
            <span className="text-sm text-muted-foreground">
              权责调整:{' '}
              <span className={difference > 0 ? 'text-green-400' : 'text-red-400'}>
                {difference > 0 ? '+' : ''}
                {difference.toLocaleString('zh-CN', {
                  style: 'currency',
                  currency: 'CNY',
                })}
              </span>
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

