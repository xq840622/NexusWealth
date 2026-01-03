import { CategorizedTransaction, MonthlySummary } from '@/types';

export interface FinancialInsights {
  avgMonthlyIncome: number;
  avgMonthlyExpense: number;
  avgMonthlySavings: number;
  savingsRate: number; // 储蓄率
  riskAppetite: number; // 应急基金覆盖月数
  topExpenseCategory: {
    category: string;
    amount: number;
    percentage: number;
  };
  incomeStability: number; // 收入稳定性（标准差/均值，越小越稳定）
  expenseTrend: 'increasing' | 'decreasing' | 'stable'; // 支出趋势
}

/**
 * 计算财务洞察信息（基于实际数据）
 */
export function calculateFinancialInsights(
  monthlySummary: MonthlySummary[],
  transactions: CategorizedTransaction[]
): FinancialInsights {
  // 基础统计
  const avgMonthlyIncome =
    monthlySummary.reduce((sum, m) => sum + m.adjustedIncome, 0) / monthlySummary.length;
  const avgMonthlyExpense =
    monthlySummary.reduce((sum, m) => sum + m.adjustedExpense, 0) / monthlySummary.length;
  const avgMonthlySavings = avgMonthlyIncome - avgMonthlyExpense;
  const savingsRate = avgMonthlyIncome > 0 ? (avgMonthlySavings / avgMonthlyIncome) * 100 : 0;

  // 计算总储蓄
  const totalIncome = transactions
    .filter(tx => tx.type === 'income')
    .reduce((sum, tx) => sum + tx.amount, 0);
  const totalExpense = transactions
    .filter(tx => tx.type === 'expense')
    .reduce((sum, tx) => sum + tx.amount, 0);
  const totalSavings = totalIncome - totalExpense;
  const riskAppetite = avgMonthlyExpense > 0 ? totalSavings / avgMonthlyExpense : 0;

  // 最大支出类别
  const expenseByCategory = new Map<string, number>();
  transactions
    .filter(tx => tx.type === 'expense')
    .forEach(tx => {
      const category = tx.category || '其他';
      expenseByCategory.set(category, (expenseByCategory.get(category) || 0) + tx.amount);
    });

  const totalExpenseAmount = Array.from(expenseByCategory.values()).reduce((a, b) => a + b, 0);
  const topCategory = Array.from(expenseByCategory.entries())
    .map(([category, amount]) => ({
      category,
      amount,
      percentage: totalExpenseAmount > 0 ? (amount / totalExpenseAmount) * 100 : 0,
    }))
    .sort((a, b) => b.amount - a.amount)[0] || { category: '无', amount: 0, percentage: 0 };

  // 收入稳定性（计算月收入的变异系数）
  const monthlyIncomes = monthlySummary.map(m => m.adjustedIncome);
  const incomeMean = avgMonthlyIncome;
  const incomeVariance = monthlyIncomes.reduce((sum, income) => {
    return sum + Math.pow(income - incomeMean, 2);
  }, 0) / monthlyIncomes.length;
  const incomeStdDev = Math.sqrt(incomeVariance);
  const incomeStability = incomeMean > 0 ? (1 - incomeStdDev / incomeMean) * 100 : 0; // 稳定性百分比

  // 支出趋势
  if (monthlySummary.length >= 2) {
    const recentExpenses = monthlySummary.slice(-3).map(m => m.adjustedExpense);
    const firstHalf = monthlySummary.slice(0, Math.floor(monthlySummary.length / 2));
    const secondHalf = monthlySummary.slice(Math.floor(monthlySummary.length / 2));
    const firstAvg = firstHalf.reduce((sum, m) => sum + m.adjustedExpense, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((sum, m) => sum + m.adjustedExpense, 0) / secondHalf.length;
    
    const changePercent = firstAvg > 0 ? ((secondAvg - firstAvg) / firstAvg) * 100 : 0;
    let expenseTrend: 'increasing' | 'decreasing' | 'stable' = 'stable';
    if (changePercent > 5) {
      expenseTrend = 'increasing';
    } else if (changePercent < -5) {
      expenseTrend = 'decreasing';
    }
  }

  return {
    avgMonthlyIncome,
    avgMonthlyExpense,
    avgMonthlySavings,
    savingsRate,
    riskAppetite: Math.max(0, riskAppetite),
    topExpenseCategory: topCategory,
    incomeStability: Math.max(0, Math.min(100, incomeStability)),
    expenseTrend: monthlySummary.length >= 2 ? 
      (() => {
        const firstHalf = monthlySummary.slice(0, Math.floor(monthlySummary.length / 2));
        const secondHalf = monthlySummary.slice(Math.floor(monthlySummary.length / 2));
        const firstAvg = firstHalf.reduce((sum, m) => sum + m.adjustedExpense, 0) / firstHalf.length;
        const secondAvg = secondHalf.reduce((sum, m) => sum + m.adjustedExpense, 0) / secondHalf.length;
        const changePercent = firstAvg > 0 ? ((secondAvg - firstAvg) / firstAvg) * 100 : 0;
        if (changePercent > 5) return 'increasing';
        if (changePercent < -5) return 'decreasing';
        return 'stable';
      })() : 'stable',
  };
}


