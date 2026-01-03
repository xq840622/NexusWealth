import re
from typing import List, Dict, Any, Optional
from datetime import datetime
from dateutil.relativedelta import relativedelta

class AccrualService:
    """权责调整服务"""
    
    # 权责调整模式
    ACCRUAL_PATTERNS = [
        {'pattern': r'房租|rent|lease', 'period_months': 3, 'min_amount': 5000},
        {'pattern': r'季度|Q[1-4]|quarterly', 'period_months': 3, 'min_amount': 5000},
        {'pattern': r'保险|insurance', 'period_months': 6, 'min_amount': 3000},
        {'pattern': r'年度|annual|yearly', 'period_months': 12, 'min_amount': 5000},
    ]
    
    def detect_accrual_pattern(self, transaction: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """检测权责调整模式"""
        description = transaction.get('description', '').lower()
        amount = transaction.get('amount', 0)
        transaction_type = transaction.get('type', '')
        
        if transaction_type != 'expense':
            return None
        
        for pattern_info in self.ACCRUAL_PATTERNS:
            if re.search(pattern_info['pattern'], description, re.IGNORECASE):
                if amount >= pattern_info['min_amount']:
                    return {
                        'transaction_id': transaction['id'],
                        'original_amount': amount,
                        'period_months': pattern_info['period_months'],
                        'monthly_amount': amount / pattern_info['period_months'],
                        'start_date': transaction['date'],
                    }
        return None
    
    def apply_accrual(self, transactions: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """应用权责调整"""
        accrual_rules = []
        adjusted_transactions = []
        
        # 第一遍：检测权责调整模式
        for transaction in transactions:
            rule = self.detect_accrual_pattern(transaction)
            if rule:
                accrual_rules.append(rule)
        
        # 第二遍：创建调整后的交易
        for transaction in transactions:
            rule = next((r for r in accrual_rules if r['transaction_id'] == transaction['id']), None)
            
            if rule:
                # 创建月度分摊交易
                try:
                    start_date = datetime.strptime(rule['start_date'], '%Y-%m-%d')
                    for i in range(rule['period_months']):
                        # 使用relativedelta进行月份增量，更准确
                        adjusted_date = start_date + relativedelta(months=i)
                        adjusted_transaction = transaction.copy()
                        adjusted_transaction['id'] = f"{transaction['id']}-accrual-{i}"
                        adjusted_transaction['date'] = adjusted_date.strftime('%Y-%m-%d')
                        adjusted_transaction['amount'] = rule['monthly_amount']
                        adjusted_transaction['isAdjusted'] = True
                        adjusted_transaction['originalAmount'] = rule['original_amount']
                        adjusted_transaction['accrualPeriod'] = rule['period_months']
                        adjusted_transactions.append(adjusted_transaction)
                except (ValueError, KeyError) as e:
                    # 如果日期解析失败，使用原交易
                    adjusted_transactions.append(transaction)
            else:
                # 保持原交易
                adjusted_transactions.append(transaction)
        
        return adjusted_transactions

