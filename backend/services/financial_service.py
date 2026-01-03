from typing import Dict, List, Any
from collections import defaultdict
from services.csv_service import CSVService
from services.accrual_service import AccrualService
from services.categorization_service import CategorizationService
from services.risk_service import RiskService
from services.product_service import ProductService

class FinancialService:
    """财务分析服务"""
    
    def __init__(self):
        self.csv_service = CSVService()
        self.accrual_service = AccrualService()
        self.categorization_service = CategorizationService()
        self.risk_service = RiskService()
        self.product_service = ProductService()
    
    def get_financial_analysis(self) -> Dict[str, Any]:
        """获取完整的财务分析数据"""
        # 获取交易数据
        transactions_data = self.csv_service.get_transactions()
        raw_transactions = transactions_data['raw']
        adjusted_transactions = transactions_data['adjusted']
        
        # 计算月度汇总
        monthly_summary = self._calculate_monthly_summary(raw_transactions, adjusted_transactions)
        
        # 计算支出构成
        expense_composition = self._calculate_expense_composition(adjusted_transactions)
        
        # 计算财务概况
        financial_profile = self._calculate_financial_profile(monthly_summary, adjusted_transactions)
        
        # 计算风险承受能力
        risk_tolerance = self.risk_service.calculate_risk_tolerance(financial_profile)
        
        # 生成推荐建议
        recommendations = self._generate_recommendations(financial_profile, monthly_summary)
        
        # 获取产品推荐
        all_products = self.product_service.get_products()
        recommended_products = self.risk_service.recommend_products(
            all_products, risk_tolerance, financial_profile['totalSavings']
        )
        
        return {
            'monthlySummary': monthly_summary,
            'expenseComposition': expense_composition,
            'financialProfile': financial_profile,
            'riskTolerance': risk_tolerance,
            'recommendations': recommendations,
            'recommendedProducts': recommended_products,
        }
    
    def _calculate_monthly_summary(self, raw: List[Dict], adjusted: List[Dict]) -> List[Dict]:
        """计算月度汇总"""
        monthly_data = {}
        
        # 处理原始交易
        for tx in raw:
            month = tx['date'][:7]  # YYYY-MM
            if month not in monthly_data:
                monthly_data[month] = {
                    'raw': {'income': 0, 'expense': 0},
                    'adjusted': {'income': 0, 'expense': 0}
                }
            if tx['type'] == 'income':
                monthly_data[month]['raw']['income'] += tx['amount']
            else:
                monthly_data[month]['raw']['expense'] += tx['amount']
        
        # 处理调整后的交易
        for tx in adjusted:
            month = tx['date'][:7]
            if month not in monthly_data:
                monthly_data[month] = {
                    'raw': {'income': 0, 'expense': 0},
                    'adjusted': {'income': 0, 'expense': 0}
                }
            if tx['type'] == 'income':
                monthly_data[month]['adjusted']['income'] += tx['amount']
            else:
                monthly_data[month]['adjusted']['expense'] += tx['amount']
        
        # 转换为列表格式
        result = []
        for month in sorted(monthly_data.keys()):
            data = monthly_data[month]
            result.append({
                'month': month,
                'rawIncome': data['raw']['income'],
                'rawExpense': data['raw']['expense'],
                'adjustedIncome': data['adjusted']['income'],
                'adjustedExpense': data['adjusted']['expense'],
                'netCashflow': data['adjusted']['income'] - data['adjusted']['expense'],
            })
        
        return result
    
    def _calculate_expense_composition(self, transactions: List[Dict]) -> List[Dict]:
        """计算支出构成"""
        category_map = defaultdict(float)
        total = 0
        
        for tx in transactions:
            if tx['type'] == 'expense':
                category = tx.get('category', '其他')
                category_map[category] += tx['amount']
                total += tx['amount']
        
        result = []
        for category, amount in sorted(category_map.items(), key=lambda x: x[1], reverse=True):
            result.append({
                'category': category,
                'amount': amount,
                'percentage': (amount / total * 100) if total > 0 else 0
            })
        
        return result
    
    def _calculate_financial_profile(self, monthly_summary: List[Dict], transactions: List[Dict]) -> Dict:
        """计算财务概况"""
        if not monthly_summary:
            return {
                'monthlyExpense': 0,
                'totalSavings': 0,
                'riskAppetite': 0,
                'savingsTemplate': {'needs': 0, 'wants': 0, 'savings': 0}
            }
        
        avg_monthly_expense = sum(m['adjustedExpense'] for m in monthly_summary) / len(monthly_summary)
        avg_monthly_income = sum(m['adjustedIncome'] for m in monthly_summary) / len(monthly_summary)
        
        # 计算总储蓄
        total_income = sum(tx['amount'] for tx in transactions if tx['type'] == 'income')
        total_expense = sum(tx['amount'] for tx in transactions if tx['type'] == 'expense')
        total_savings = total_income - total_expense
        
        risk_appetite = total_savings / avg_monthly_expense if avg_monthly_expense > 0 else 0
        
        # 计算50/30/20规则
        latest_month = monthly_summary[-1]
        needs_percentage = (latest_month['adjustedExpense'] * 0.5 / avg_monthly_income * 100) if avg_monthly_income > 0 else 0
        wants_percentage = (latest_month['adjustedExpense'] * 0.3 / avg_monthly_income * 100) if avg_monthly_income > 0 else 0
        savings_percentage = (latest_month['adjustedExpense'] * 0.2 / avg_monthly_income * 100) if avg_monthly_income > 0 else 0
        
        return {
            'monthlyExpense': avg_monthly_expense,
            'totalSavings': max(0, total_savings),
            'riskAppetite': max(0, risk_appetite),
            'savingsTemplate': {
                'needs': needs_percentage,
                'wants': wants_percentage,
                'savings': savings_percentage,
            }
        }
    
    def _generate_recommendations(self, profile: Dict, monthly_summary: List[Dict]) -> List[Dict]:
        """生成推荐建议"""
        recommendations = []
        
        # 计算实际储蓄率
        if monthly_summary:
            avg_income = sum(m['adjustedIncome'] for m in monthly_summary) / len(monthly_summary)
            avg_expense = sum(m['adjustedExpense'] for m in monthly_summary) / len(monthly_summary)
            avg_savings = avg_income - avg_expense
            actual_savings_rate = (avg_savings / avg_income * 100) if avg_income > 0 else 0
        else:
            actual_savings_rate = 0
        
        # 应急基金建议
        risk_appetite = profile['riskAppetite']
        if risk_appetite < 3:
            recommendations.append({
                'type': 'emergency_fund',
                'message': f"您的应急基金目前可覆盖 {risk_appetite:.1f} 个月支出。建议建立至少 6 个月的应急基金（{profile['monthlyExpense'] * 6:.0f} 元），以应对突发情况。",
                'priority': 'high'
            })
        elif risk_appetite >= 3 and risk_appetite < 6:
            recommendations.append({
                'type': 'emergency_fund',
                'message': f"您的应急基金可覆盖 {risk_appetite:.1f} 个月支出。建议继续积累至 6 个月（还需 {profile['monthlyExpense'] * 6 - profile['totalSavings']:.0f} 元）。",
                'priority': 'medium'
            })
        elif risk_appetite >= 6 and risk_appetite < 12:
            recommendations.append({
                'type': 'investment',
                'message': f"您的应急基金充足（{risk_appetite:.1f} 个月）。建议将超出 6 个月的部分（{profile['totalSavings'] - profile['monthlyExpense'] * 6:.0f} 元）配置到投资产品以获得更好回报。",
                'priority': 'medium'
            })
        elif risk_appetite >= 12:
            recommendations.append({
                'type': 'investment',
                'message': f"您的应急基金非常充足（{risk_appetite:.1f} 个月）。建议将 40-50% 的储蓄（约 {profile['totalSavings'] * 0.4:.0f} 元）配置到投资产品，实现资产增值。",
                'priority': 'high'
            })
        
        # 储蓄率建议
        if actual_savings_rate < 0:
            recommendations.append({
                'type': 'savings_rate',
                'message': f"您的月均支出超过收入 {abs(actual_savings_rate):.1f}%，存在财务赤字。建议立即审查支出结构，减少非必要开支，确保收支平衡。",
                'priority': 'high'
            })
        elif actual_savings_rate > 0 and actual_savings_rate < 10:
            recommendations.append({
                'type': 'savings_rate',
                'message': f"您的储蓄率为 {actual_savings_rate:.1f}%，处于较低水平。建议通过优化支出结构，将储蓄率提升至 15% 以上，以加快财富积累。",
                'priority': 'medium'
            })
        elif actual_savings_rate >= 10 and actual_savings_rate < 20:
            recommendations.append({
                'type': 'savings_rate',
                'message': f"您的储蓄率为 {actual_savings_rate:.1f}%，表现良好。继续保持并尝试提升至 20% 以上，将显著加快财务目标实现。",
                'priority': 'low'
            })
        elif actual_savings_rate >= 20:
            recommendations.append({
                'type': 'savings_rate',
                'message': f"您的储蓄率为 {actual_savings_rate:.1f}%，表现优秀！建议将部分储蓄配置到合适的投资产品，实现资产增值。",
                'priority': 'low'
            })
        
        # 支出结构建议
        if profile['savingsTemplate']['needs'] > 70:
            recommendations.append({
                'type': 'debt',
                'message': f"您的必需支出占比为 {profile['savingsTemplate']['needs']:.1f}%，偏高。建议审查固定支出（如房租、保险等），寻找优化空间。",
                'priority': 'medium'
            })
        
        return recommendations

