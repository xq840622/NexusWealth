import csv
import os
from pathlib import Path
from typing import Dict, List, Any

class CSVService:
    def __init__(self):
        # 获取项目根目录
        self.base_path = Path(__file__).parent.parent.parent
        self.bills_path = self.base_path / "public" / "data" / "bills.csv"
    
    def _parse_csv_row(self, row: Dict[str, str]) -> Dict[str, Any]:
        """解析CSV行数据"""
        amount = float(row.get('Amount', '0'))
        date = row.get('Date', '')
        description = row.get('Description', '') or row.get('Payee (收款方)', '')
        payee = row.get('Payee (收款方)', '')
        category = row.get('Category (原始)', '')
        account = row.get('Account', '')
        
        # 判断交易类型
        transaction_type = 'income' if amount >= 0 else 'expense'
        absolute_amount = abs(amount)
        
        return {
            'id': f"csv-{hash(f'{date}{description}{amount}')}",
            'date': date,
            'description': description or payee,
            'amount': absolute_amount,
            'type': transaction_type,
            'category': category if category else None,
            'payee': payee if payee else None,
            'account': account if account else None,
        }
    
    def get_transactions(self) -> Dict[str, List[Dict[str, Any]]]:
        """从CSV文件读取交易数据"""
        if not self.bills_path.exists():
            return {"raw": [], "adjusted": []}
        
        raw_transactions = []
        
        with open(self.bills_path, 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                transaction = self._parse_csv_row(row)
                raw_transactions.append(transaction)
        
        # 按日期排序
        raw_transactions.sort(key=lambda x: x['date'])
        
        # 应用权责调整和分类（这里简化处理，实际应该调用相应的服务）
        adjusted_transactions = self._apply_accrual_and_categorize(raw_transactions)
        
        return {
            "raw": raw_transactions,
            "adjusted": adjusted_transactions
        }
    
    def _apply_accrual_and_categorize(self, transactions: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """应用权责调整和分类"""
        from services.accrual_service import AccrualService
        from services.categorization_service import CategorizationService
        
        accrual_service = AccrualService()
        categorization_service = CategorizationService()
        
        # 应用权责调整
        adjusted = accrual_service.apply_accrual(transactions)
        
        # 应用分类
        categorized = categorization_service.categorize_transactions(adjusted)
        
        return categorized
    
    def get_raw_transactions(self) -> List[Dict[str, Any]]:
        """仅获取原始交易数据（不处理）"""
        if not self.bills_path.exists():
            return []
        
        raw_transactions = []
        
        with open(self.bills_path, 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                transaction = self._parse_csv_row(row)
                raw_transactions.append(transaction)
        
        raw_transactions.sort(key=lambda x: x['date'])
        return raw_transactions

