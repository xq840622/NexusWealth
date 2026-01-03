import csv
import os
from pathlib import Path
from typing import List, Dict, Any

class ProductService:
    """理财产品服务"""
    
    def __init__(self):
        self.base_path = Path(__file__).parent.parent.parent
        self.products_path = self.base_path / "public" / "data" / "products.csv"
    
    def get_products(self) -> List[Dict[str, Any]]:
        """从CSV读取理财产品"""
        if not self.products_path.exists():
            return []
        
        products = []
        
        with open(self.products_path, 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for i, row in enumerate(reader, 1):
                # 解析预期收益率（处理不同的列名格式）
                return_rate_str = (
                    row.get('预期收益率(年化)', '') or 
                    row.get('预期收益率年化', '') or 
                    '0'
                ).replace('%', '')
                return_rate = float(return_rate_str) if return_rate_str else 0.0
                
                # 解析最低投资额
                min_investment_str = row.get('最低投资额', '0').replace(',', '')
                min_investment = float(min_investment_str) if min_investment_str else 0.0
                
                # 解析投资期限（处理不同的列名格式）
                duration_str = (
                    row.get('投资期限(月)', '') or 
                    row.get('投资期限月', '') or 
                    '0'
                )
                duration = int(duration_str) if duration_str else 0
                
                product = {
                    'id': f'product-{i}',
                    'name': row.get('产品名称', ''),
                    'riskLevel': row.get('风险级别', '中'),
                    'expectedReturn': return_rate,
                    'minInvestment': min_investment,
                    'duration': duration,
                    'productType': row.get('产品类型', ''),
                    'suitableRiskLevel': row.get('适合风险等级', ''),
                    'description': row.get('描述', ''),
                }
                products.append(product)
        
        return products

