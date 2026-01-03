import re
from typing import List, Dict, Any

class CategorizationService:
    """交易分类服务"""
    
    def categorize_transaction(self, transaction: Dict[str, Any]) -> Dict[str, Any]:
        """分类单个交易"""
        description = transaction.get('description', '').lower()
        category = transaction.get('category', '')
        
        # 分类规则
        if re.search(r'房租|rent|lease', description):
            category = '房租'
            sub_category = '住房'
            is_recurring = True
            sentiment = 'neutral'
        elif re.search(r'餐饮|咖啡|餐厅|拿铁|聚餐|晚餐', description):
            category = '餐饮'
            sub_category = '外出就餐' if re.search(r'餐厅|聚餐', description) else '饮品'
            sentiment = 'positive' if '米其林' in description else 'neutral'
            is_recurring = False
        elif re.search(r'娱乐|netflix|演唱会|音乐会', description):
            category = '娱乐'
            sub_category = '流媒体' if 'netflix' in description else '活动'
            is_recurring = 'netflix' in description
            sentiment = 'neutral'
        elif re.search(r'投资|基金|股票', description):
            category = '投资'
            sub_category = '证券'
            sentiment = 'positive'
            is_recurring = False
        elif re.search(r'交通|打车|滴滴', description):
            category = '交通'
            sub_category = '出行'
            sentiment = 'neutral'
            is_recurring = False
        elif re.search(r'购物|采购|沃尔玛', description):
            category = '购物'
            sub_category = '日常用品'
            sentiment = 'neutral'
            is_recurring = False
        elif re.search(r'健身|健身房', description):
            category = '健身'
            sub_category = '会员'
            is_recurring = True
            sentiment = 'neutral'
        elif re.search(r'工资|薪资|salary', description):
            category = '工资'
            sub_category = '收入'
            sentiment = 'positive'
            is_recurring = False
        else:
            # 使用CSV中的原始分类
            if category == '房租':
                category = '房租'
                sub_category = '住房'
            elif category == '餐饮':
                category = '餐饮'
                sub_category = '其他'
            elif category == '娱乐':
                category = '娱乐'
                sub_category = '其他'
            elif category == '投资':
                category = '投资'
                sub_category = '其他'
            elif category == '工资':
                category = '工资'
                sub_category = '收入'
                sentiment = 'positive'
            else:
                category = category or '其他'
                sub_category = '其他'
            sentiment = 'neutral'
            is_recurring = False
        
        result = transaction.copy()
        result['category'] = category
        result['subCategory'] = sub_category
        result['sentiment'] = sentiment
        result['isRecurring'] = is_recurring
        
        return result
    
    def categorize_transactions(self, transactions: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """批量分类交易"""
        return [self.categorize_transaction(tx) for tx in transactions]


