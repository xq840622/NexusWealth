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
  transactions: CategorizedTransaction[]
): FinancialProfile {
  const latestMonth = monthlySummary[monthlySummary.length - 1];
  const avgMonthlyExpense =
    monthlySummary.reduce((sum, m) => sum + m.adjustedExpense, 0) / monthlySummary.length;
  const avgMonthlyIncome =
    monthlySummary.reduce((sum, m) => sum + m.adjustedIncome, 0) / monthlySummary.length;
  
  // 计算总储蓄：从交易数据计算（累计收入 - 累计支出）
  const totalIncome = transactions
    .filter(tx => tx.type === 'income')
    .reduce((sum, tx) => sum + tx.amount, 0);
  const totalExpense = transactions
    .filter(tx => tx.type === 'expense')
    .reduce((sum, tx) => sum + tx.amount, 0);
  const totalSavings = totalIncome - totalExpense;

  const riskAppetite = totalSavings > 0 ? totalSavings / avgMonthlyExpense : 0;

  // Calculate 50/30/20 rule compliance
  const needsPercentage = (latestMonth.adjustedExpense * 0.5) / avgMonthlyIncome;
  const wantsPercentage = (latestMonth.adjustedExpense * 0.3) / avgMonthlyIncome;
  const savingsPercentage = (latestMonth.adjustedExpense * 0.2) / avgMonthlyIncome;

  return {
    monthlyExpense: avgMonthlyExpense,
    totalSavings: Math.max(0, totalSavings), // 确保不为负数
    riskAppetite: Math.max(0, riskAppetite),
    savingsTemplate: {
      needs: needsPercentage * 100,
      wants: wantsPercentage * 100,
      savings: savingsPercentage * 100,
    },
  };
}

export function generateRecommendations(
  profile: FinancialProfile,
  monthlySummary: MonthlySummary[]
): AdvisorRecommendation[] {
  const recommendations: AdvisorRecommendation[] = [];

  // 计算实际储蓄率（基于实际数据）
  const avgMonthlyIncome = monthlySummary.reduce((sum, m) => sum + m.adjustedIncome, 0) / monthlySummary.length;
  const avgMonthlyExpense = monthlySummary.reduce((sum, m) => sum + m.adjustedExpense, 0) / monthlySummary.length;
  const avgMonthlySavings = avgMonthlyIncome - avgMonthlyExpense;
  const actualSavingsRate = avgMonthlyIncome > 0 ? (avgMonthlySavings / avgMonthlyIncome) * 100 : 0;

  // Emergency fund recommendation (基于实际应急基金覆盖月数)
  if (profile.riskAppetite < 3) {
    recommendations.push({
      type: 'emergency_fund',
      message: `您的应急基金目前可覆盖 ${profile.riskAppetite.toFixed(1)} 个月支出。建议建立至少 6 个月的应急基金（${(profile.monthlyExpense * 6).toLocaleString('zh-CN', { style: 'currency', currency: 'CNY' })}），以应对突发情况。`,
      priority: 'high',
    });
  } else if (profile.riskAppetite >= 3 && profile.riskAppetite < 6) {
    recommendations.push({
      type: 'emergency_fund',
      message: `您的应急基金可覆盖 ${profile.riskAppetite.toFixed(1)} 个月支出。建议继续积累至 6 个月（还需 ${((profile.monthlyExpense * 6) - profile.totalSavings).toLocaleString('zh-CN', { style: 'currency', currency: 'CNY' })}）。`,
      priority: 'medium',
    });
  } else if (profile.riskAppetite >= 6 && profile.riskAppetite < 12) {
    recommendations.push({
      type: 'investment',
      message: `您的应急基金充足（${profile.riskAppetite.toFixed(1)} 个月）。建议将超出 6 个月的部分（${(profile.totalSavings - profile.monthlyExpense * 6).toLocaleString('zh-CN', { style: 'currency', currency: 'CNY' })}）配置到投资产品以获得更好回报。`,
      priority: 'medium',
    });
  } else if (profile.riskAppetite >= 12) {
    recommendations.push({
      type: 'investment',
      message: `您的应急基金非常充足（${profile.riskAppetite.toFixed(1)} 个月）。建议将 40-50% 的储蓄（约 ${(profile.totalSavings * 0.4).toLocaleString('zh-CN', { style: 'currency', currency: 'CNY' })}）配置到投资产品，实现资产增值。`,
      priority: 'high',
    });
  }

  // 基于实际储蓄率的建议
  if (actualSavingsRate < 0) {
    recommendations.push({
      type: 'savings_rate',
      message: `您的月均支出超过收入 ${Math.abs(actualSavingsRate).toFixed(1)}%，存在财务赤字。建议立即审查支出结构，减少非必要开支，确保收支平衡。`,
      priority: 'high',
    });
  } else if (actualSavingsRate > 0 && actualSavingsRate < 10) {
    recommendations.push({
      type: 'savings_rate',
      message: `您的储蓄率为 ${actualSavingsRate.toFixed(1)}%，处于较低水平。建议通过优化支出结构，将储蓄率提升至 15% 以上，以加快财富积累。`,
      priority: 'medium',
    });
  } else if (actualSavingsRate >= 10 && actualSavingsRate < 20) {
    recommendations.push({
      type: 'savings_rate',
      message: `您的储蓄率为 ${actualSavingsRate.toFixed(1)}%，表现良好。继续保持并尝试提升至 20% 以上，将显著加快财务目标实现。`,
      priority: 'low',
    });
  } else if (actualSavingsRate >= 20) {
    recommendations.push({
      type: 'savings_rate',
      message: `您的储蓄率为 ${actualSavingsRate.toFixed(1)}%，表现优秀！建议将部分储蓄配置到合适的投资产品，实现资产增值。`,
      priority: 'low',
    });
  }

  // 支出结构建议（基于实际数据）
  if (profile.savingsTemplate.needs > 70) {
    recommendations.push({
      type: 'debt',
      message: `您的必需支出占比为 ${profile.savingsTemplate.needs.toFixed(1)}%，偏高。建议审查固定支出（如房租、保险等），寻找优化空间。`,
      priority: 'medium',
    });
  }

  return recommendations;
}

