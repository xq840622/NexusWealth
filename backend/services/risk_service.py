from typing import Dict, List, Any

class RiskService:
    """风险评估服务"""
    
    RISK_LEVELS = ['保守型', '稳健型', '平衡型', '积极型', '激进型']
    
    def calculate_risk_tolerance(self, profile: Dict) -> str:
        """计算风险承受能力"""
        risk_appetite = profile.get('riskAppetite', 0)
        savings_template = profile.get('savingsTemplate', {})
        monthly_expense = profile.get('monthlyExpense', 0)
        total_savings = profile.get('totalSavings', 0)
        
        score = 0
        
        # 规则1: 应急基金覆盖月数
        if risk_appetite < 3:
            score += 0
        elif risk_appetite < 6:
            score += 1
        elif risk_appetite < 12:
            score += 2
        elif risk_appetite < 24:
            score += 3
        else:
            score += 4
        
        # 规则2: 储蓄率
        savings_rate = savings_template.get('savings', 0)
        if savings_rate >= 30:
            score += 2
        elif savings_rate >= 20:
            score += 1
        elif savings_rate < 10:
            score -= 1
        
        # 规则3: 储蓄规模
        savings_ratio = total_savings / monthly_expense if monthly_expense > 0 else 0
        if savings_ratio > 100:
            score -= 1
        elif savings_ratio < 20:
            score += 1
        
        # 规则4: 债务负担
        needs_percentage = savings_template.get('needs', 0)
        if needs_percentage > 70:
            score -= 2
        elif needs_percentage < 40:
            score += 1
        
        score = max(0, min(4, score))
        return self.RISK_LEVELS[score]
    
    def recommend_products(self, products: List[Dict], risk_tolerance: str, available_capital: float) -> List[Dict]:
        """推荐理财产品"""
        risk_mapping = {
            '保守型': ['保守型'],
            '稳健型': ['稳健型', '保守型'],
            '平衡型': ['平衡型', '稳健型', '保守型'],
            '积极型': ['积极型', '平衡型', '稳健型', '保守型'],
            '激进型': ['激进型', '积极型', '平衡型', '稳健型', '保守型'],
        }
        
        priority_levels = risk_mapping.get(risk_tolerance, ['保守型'])
        
        # 筛选可用产品
        available_products = [p for p in products if p.get('minInvestment', 0) <= available_capital]
        
        # 优先推荐匹配风险等级的产品
        exact_match = [p for p in available_products if p.get('suitableRiskLevel') == risk_tolerance]
        
        recommended = exact_match.copy()
        
        # 如果精确匹配不足，补充其他等级
        if len(recommended) < 5:
            additional = [
                p for p in available_products
                if p.get('suitableRiskLevel') != risk_tolerance
                and p.get('suitableRiskLevel') in priority_levels
                and p not in recommended
            ]
            # 按优先级和收益率排序
            additional.sort(key=lambda x: (
                priority_levels.index(x.get('suitableRiskLevel', '')),
                -x.get('expectedReturn', 0)
            ))
            recommended.extend(additional)
        
        # 最终排序
        recommended.sort(key=lambda x: (
            priority_levels.index(x.get('suitableRiskLevel', '')),
            -x.get('expectedReturn', 0)
        ))
        
        return recommended[:5]


