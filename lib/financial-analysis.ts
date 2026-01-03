import { MonthlySummary, ExpenseComposition, FinancialProfile, AdvisorRecommendation } from '@/types';
import { CategorizedTransaction } from '@/types';

export function calculateExpenseComposition(
  transactions: CategorizedTransaction[]
): ExpenseComposition[] {
  const categoryMap = new Map<string, number>();
  let total = 0;

  transactions
    .filter((tx) => tx.type === 'expense')
    .forEach((tx) => {
      const category = tx.category || '其他';
      const current = categoryMap.get(category) || 0;
      categoryMap.set(category, current + tx.amount);
      total += tx.amount;
    });

  return Array.from(categoryMap.entries())
    .map(([category, amount]) => ({
      category,
      amount,
      percentage: total > 0 ? (amount / total) * 100 : 0,
    }))
    .sort((a, b) => b.amount - a.amount);
}

export function calculateFinancialProfile(
  monthlySummary: MonthlySummary[],
  totalSavings: number
): FinancialProfile {
  const latestMonth = monthlySummary[monthlySummary.length - 1];
  const avgMonthlyExpense =
    monthlySummary.reduce((sum, m) => sum + m.adjustedExpense, 0) / monthlySummary.length;

  const riskAppetite = totalSavings / avgMonthlyExpense;

  // Calculate 50/30/20 rule compliance
  const avgMonthlyIncome =
    monthlySummary.reduce((sum, m) => sum + m.adjustedIncome, 0) / monthlySummary.length;

  const needsPercentage = (latestMonth.adjustedExpense * 0.5) / avgMonthlyIncome;
  const wantsPercentage = (latestMonth.adjustedExpense * 0.3) / avgMonthlyIncome;
  const savingsPercentage = (latestMonth.adjustedExpense * 0.2) / avgMonthlyIncome;

  return {
    monthlyExpense: avgMonthlyExpense,
    totalSavings,
    riskAppetite,
    savingsTemplate: {
      needs: needsPercentage * 100,
      wants: wantsPercentage * 100,
      savings: savingsPercentage * 100,
    },
  };
}

export function generateRecommendations(profile: FinancialProfile): AdvisorRecommendation[] {
  const recommendations: AdvisorRecommendation[] = [];

  // Emergency fund recommendation
  if (profile.riskAppetite < 3) {
    recommendations.push({
      type: 'emergency_fund',
      message: `您的应急基金可覆盖 ${profile.riskAppetite.toFixed(1)} 个月。建议将其建立到 6 个月的支出（${(profile.monthlyExpense * 6).toLocaleString('zh-CN', { style: 'currency', currency: 'CNY' })}）。`,
      priority: 'high',
    });
  } else if (profile.riskAppetite >= 6 && profile.riskAppetite < 12) {
    recommendations.push({
      type: 'investment',
      message: `您的应急基金可覆盖 ${profile.riskAppetite.toFixed(1)} 个月。考虑将 20%（${(profile.totalSavings * 0.2).toLocaleString('zh-CN', { style: 'currency', currency: 'CNY' })}）配置到指数基金以获得更好的回报。`,
      priority: 'medium',
    });
  } else if (profile.riskAppetite >= 12) {
    recommendations.push({
      type: 'investment',
      message: `您已储蓄了 ${profile.riskAppetite.toFixed(1)} 个月的支出。考虑将 40% 配置到投资（${(profile.totalSavings * 0.4).toLocaleString('zh-CN', { style: 'currency', currency: 'CNY' })}）。`,
      priority: 'high',
    });
  }

  // Savings rate recommendation
  if (profile.savingsTemplate.savings < 15) {
    recommendations.push({
      type: 'savings_rate',
      message: `您的储蓄率为 ${profile.savingsTemplate.savings.toFixed(1)}%。目标是至少 20% 以更快地积累财富。`,
      priority: 'medium',
    });
  }

  return recommendations;
}

