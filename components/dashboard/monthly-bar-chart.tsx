'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { MonthlySummary } from '@/types';

interface MonthlyBarChartProps {
  data: MonthlySummary[];
}

export function MonthlyBarChart({ data }: MonthlyBarChartProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>月度对比</CardTitle>
        <CardDescription>收入 vs 调整后支出</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip
              formatter={(value: number) =>
                value.toLocaleString('zh-CN', { style: 'currency', currency: 'CNY' })
              }
            />
            <Legend />
            <Bar dataKey="adjustedIncome" fill="#10b981" name="收入" />
            <Bar dataKey="adjustedExpense" fill="#ef4444" name="支出" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

