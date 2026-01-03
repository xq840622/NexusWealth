'use client';

import { Card, CardContent } from '@/components/ui/card';

interface MonthSelectorProps {
  selectedMonth: string;
  availableMonths: string[];
  onMonthChange: (month: string) => void;
}

export function MonthSelector({ selectedMonth, availableMonths, onMonthChange }: MonthSelectorProps) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center gap-4">
          <label className="text-sm font-medium">选择月份：</label>
          <select
            value={selectedMonth}
            onChange={(e) => onMonthChange(e.target.value)}
            className="px-3 py-2 rounded-md border bg-background text-foreground"
          >
            {availableMonths.map((month) => (
              <option key={month} value={month}>
                {month}
              </option>
            ))}
          </select>
        </div>
      </CardContent>
    </Card>
  );
}


