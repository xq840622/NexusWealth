import { Transaction, AccrualRule, MonthlySummary } from '@/types';

interface AccrualPattern {
  description: RegExp;
  periodMonths: number;
  minAmount: number;
}

// Patterns that indicate periodic payments
const ACCRUAL_PATTERNS: AccrualPattern[] = [
  { description: /房租|rent|lease/i, periodMonths: 3, minAmount: 5000 },
  { description: /季度|Q[1-4]|quarterly/i, periodMonths: 3, minAmount: 5000 },
  { description: /保险|insurance/i, periodMonths: 6, minAmount: 3000 },
  { description: /年度|annual|yearly/i, periodMonths: 12, minAmount: 5000 },
];

export function detectAccrualPattern(transaction: Transaction): AccrualRule | null {
  // Check if transaction matches any accrual pattern
  for (const pattern of ACCRUAL_PATTERNS) {
    if (
      pattern.description.test(transaction.description) &&
      transaction.amount >= pattern.minAmount &&
      transaction.type === 'expense'
    ) {
      return {
        transactionId: transaction.id,
        originalAmount: transaction.amount,
        periodMonths: pattern.periodMonths,
        monthlyAmount: transaction.amount / pattern.periodMonths,
        startDate: transaction.date,
      };
    }
  }
  return null;
}

export function applyAccrualEngine(transactions: Transaction[]): {
  adjustedTransactions: Transaction[];
  accrualRules: AccrualRule[];
} {
  const accrualRules: AccrualRule[] = [];
  const adjustedTransactions: Transaction[] = [];

  // First pass: detect accrual patterns
  transactions.forEach((transaction) => {
    const rule = detectAccrualPattern(transaction);
    if (rule) {
      accrualRules.push(rule);
    }
  });

  // Second pass: create adjusted transactions
  transactions.forEach((transaction) => {
    const rule = accrualRules.find((r) => r.transactionId === transaction.id);
    
    if (rule) {
      // Create monthly spread transactions
      const startDate = new Date(rule.startDate);
      for (let i = 0; i < rule.periodMonths; i++) {
        const adjustedDate = new Date(startDate);
        adjustedDate.setMonth(adjustedDate.getMonth() + i);
        
        adjustedTransactions.push({
          ...transaction,
          id: `${transaction.id}-accrual-${i}`,
          date: adjustedDate.toISOString().split('T')[0],
          amount: rule.monthlyAmount,
          isAdjusted: true,
          originalAmount: rule.originalAmount,
          accrualPeriod: rule.periodMonths,
        });
      }
    } else {
      // Keep original transaction
      adjustedTransactions.push(transaction);
    }
  });

  return { adjustedTransactions, accrualRules };
}

export function calculateMonthlySummary(
  transactions: Transaction[],
  adjustedTransactions: Transaction[]
): MonthlySummary[] {
  const monthlyData: Map<string, { raw: { income: number; expense: number }; adjusted: { income: number; expense: number } }> = new Map();

  // Process raw transactions
  transactions.forEach((tx) => {
    const month = tx.date.substring(0, 7); // YYYY-MM
    if (!monthlyData.has(month)) {
      monthlyData.set(month, {
        raw: { income: 0, expense: 0 },
        adjusted: { income: 0, expense: 0 },
      });
    }
    const data = monthlyData.get(month)!;
    if (tx.type === 'income') {
      data.raw.income += tx.amount;
    } else {
      data.raw.expense += tx.amount;
    }
  });

  // Process adjusted transactions
  adjustedTransactions.forEach((tx) => {
    const month = tx.date.substring(0, 7);
    if (!monthlyData.has(month)) {
      monthlyData.set(month, {
        raw: { income: 0, expense: 0 },
        adjusted: { income: 0, expense: 0 },
      });
    }
    const data = monthlyData.get(month)!;
    if (tx.type === 'income') {
      data.adjusted.income += tx.amount;
    } else {
      data.adjusted.expense += tx.amount;
    }
  });

  // Convert to array
  return Array.from(monthlyData.entries())
    .map(([month, data]) => ({
      month,
      rawIncome: data.raw.income,
      rawExpense: data.raw.expense,
      adjustedIncome: data.adjusted.income,
      adjustedExpense: data.adjusted.expense,
      netCashflow: data.adjusted.income - data.adjusted.expense,
    }))
    .sort((a, b) => a.month.localeCompare(b.month));
}

