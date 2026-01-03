import { FinancialProfile, RiskTolerance } from '@/types';

/**
 * 根据财务指标计算风险承受能力等级
 */
export function calculateRiskTolerance(profile: FinancialProfile): RiskTolerance {
  const { riskAppetite, savingsTemplate, monthlyExpense, totalSavings } = profile;
  
  // 规则1: 应急基金覆盖月数
  let score = 0;
  
  if (riskAppetite < 3) {
    score += 0; // 保守
  } else if (riskAppetite < 6) {
    score += 1; // 稳健
  } else if (riskAppetite < 12) {
    score += 2; // 平衡
  } else if (riskAppetite < 24) {
    score += 3; // 积极
  } else {
    score += 4; // 激进
  }
  
  // 规则2: 储蓄率
  if (savingsTemplate.savings >= 30) {
    score += 2; // 高储蓄率，可承受更高风险
  } else if (savingsTemplate.savings >= 20) {
    score += 1;
  } else if (savingsTemplate.savings < 10) {
    score -= 1; // 低储蓄率，降低风险
  }
  
  // 规则3: 年龄因素（简化：基于储蓄规模推断）
  // 假设：总储蓄/月支出 > 100 可能年龄较大，更保守
  const savingsRatio = totalSavings / monthlyExpense;
  if (savingsRatio > 100) {
    score -= 1; // 可能接近退休，更保守
  } else if (savingsRatio < 20) {
    score += 1; // 年轻，可承受更高风险
  }
  
  // 规则4: 收入稳定性（简化：基于收入波动）
  // 这里假设收入稳定，如果未来有数据可以加入收入波动率
  
  // 规则5: 债务负担（简化：基于必需支出占比）
  if (savingsTemplate.needs > 70) {
    score -= 2; // 高债务负担，降低风险
  } else if (savingsTemplate.needs < 40) {
    score += 1; // 低债务负担，可承受更高风险
  }
  
  // 限制分数范围
  score = Math.max(0, Math.min(4, score));
  
  // 映射到风险等级
  const riskLevels: RiskTolerance[] = ['保守型', '稳健型', '平衡型', '积极型', '激进型'];
  return riskLevels[score];
}

/**
 * 获取风险承受能力的详细说明
 */
export function getRiskToleranceDescription(riskTolerance: RiskTolerance): string {
  const descriptions: Record<RiskTolerance, string> = {
    '保守型': '您偏好低风险投资，注重本金安全，可接受较低的收益率。适合货币基金、银行理财、国债等产品。',
    '稳健型': '您希望在保证本金安全的前提下获得稳定收益。适合企业债、稳健型混合基金等产品。',
    '平衡型': '您追求风险与收益的平衡，可接受中等波动。适合指数基金、可转债基金等产品。',
    '积极型': '您愿意承担较高风险以追求更高收益。适合股票型基金、REITs基金等产品。',
    '激进型': '您追求高收益，可承受高风险和较大波动。适合科技主题基金、成长股基金等产品。',
  };
  return descriptions[riskTolerance];
}


