import { FinancialProduct, RiskTolerance } from '@/types';

interface CSVProductRow {
  产品名称: string;
  风险级别: string;
  预期收益率年化?: string;
  预期收益率?: string;
  最低投资额: string;
  投资期限月?: string;
  投资期限?: string;
  产品类型: string;
  适合风险等级: string;
  描述: string;
}

/**
 * 解析理财产品CSV
 */
export async function parseProductsCSV(): Promise<FinancialProduct[]> {
  try {
    const response = await fetch('/data/products.csv');
    const csvText = await response.text();
    
    const lines = csvText.split('\n').filter(line => line.trim());
    if (lines.length < 2) return [];
    
    const headers = lines[0].split(',').map(h => h.trim());
    const products: FinancialProduct[] = [];
    
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      const values: string[] = [];
      let current = '';
      let inQuotes = false;
      
      for (let j = 0; j < line.length; j++) {
        const char = line[j];
        if (char === '"') {
          inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
          values.push(current.trim());
          current = '';
        } else {
          current += char;
        }
      }
      values.push(current.trim());
      
      if (values.length < headers.length) continue;
      
      const row: Partial<CSVProductRow> = {};
      headers.forEach((header, index) => {
        // 处理列名映射：去掉括号和空格，统一格式
        let key = header.replace(/[()（）]/g, '').replace(/\s+/g, '') as keyof CSVProductRow;
        // 特殊处理：预期收益率(年化) -> 预期收益率年化
        if (header.includes('预期收益率') && (header.includes('年化') || header.includes('(年化)'))) {
          key = '预期收益率年化' as keyof CSVProductRow;
        }
        // 特殊处理：投资期限(月) -> 投资期限月
        if (header.includes('投资期限') && (header.includes('月') || header.includes('(月)'))) {
          key = '投资期限月' as keyof CSVProductRow;
        }
        row[key] = values[index] || '';
      });
      
      // 解析预期收益率（去掉%号）
      const returnRateStr = (row.预期收益率年化 || row.预期收益率 || '0').replace('%', '');
      const returnRate = parseFloat(returnRateStr);
      // 解析最低投资额（去掉逗号）
      const minInvestment = parseFloat((row.最低投资额 || '0').replace(/,/g, ''));
      // 解析投资期限
      const duration = parseInt(row.投资期限月 || row.投资期限 || '0');
      
      products.push({
        id: `product-${i}`,
        name: row.产品名称 || '',
        riskLevel: (row.风险级别 || '中') as FinancialProduct['riskLevel'],
        expectedReturn: returnRate,
        minInvestment: minInvestment,
        duration: duration,
        productType: row.产品类型 || '',
        suitableRiskLevel: row.适合风险等级 || '',
        description: row.描述 || '',
      });
    }
    
    return products;
  } catch (error) {
    console.error('Error parsing products CSV:', error);
    return [];
  }
}

/**
 * 根据风险承受能力推荐理财产品
 */
export function recommendProducts(
  products: FinancialProduct[],
  riskTolerance: RiskTolerance,
  availableCapital: number
): FinancialProduct[] {
  // 风险等级映射 - 优先推荐匹配等级的产品
  const riskMapping: Record<RiskTolerance, string[]> = {
    '保守型': ['保守型'],
    '稳健型': ['稳健型', '保守型'],
    '平衡型': ['平衡型', '稳健型', '保守型'],
    '积极型': ['积极型', '平衡型', '稳健型', '保守型'],
    '激进型': ['激进型', '积极型', '平衡型', '稳健型', '保守型'],
  };
  
  const priorityLevels = riskMapping[riskTolerance];
  
  // 筛选适合的产品（按投资门槛）
  const availableProducts = products.filter(product => 
    product.minInvestment <= availableCapital
  );
  
  // 优先推荐匹配风险等级的产品
  const exactMatch = availableProducts.filter(p => 
    p.suitableRiskLevel === riskTolerance
  );
  
  // 如果精确匹配的产品不足5个，补充其他等级的产品
  let recommended = [...exactMatch];
  
  if (recommended.length < 5) {
    const additional = availableProducts
      .filter(p => 
        p.suitableRiskLevel !== riskTolerance && 
        priorityLevels.includes(p.suitableRiskLevel) &&
        !recommended.some(r => r.id === p.id)
      )
      .sort((a, b) => {
        // 按优先级排序
        const aPriority = priorityLevels.indexOf(a.suitableRiskLevel);
        const bPriority = priorityLevels.indexOf(b.suitableRiskLevel);
        if (aPriority !== bPriority) {
          return aPriority - bPriority;
        }
        // 同优先级按收益率降序
        return b.expectedReturn - a.expectedReturn;
      });
    
    recommended = [...recommended, ...additional];
  }
  
  // 按收益率排序（在风险等级内）
  recommended = recommended.sort((a, b) => {
    // 首先按适合风险等级匹配度排序
    const aPriority = priorityLevels.indexOf(a.suitableRiskLevel);
    const bPriority = priorityLevels.indexOf(b.suitableRiskLevel);
    if (aPriority !== bPriority) {
      return aPriority - bPriority;
    }
    // 然后按收益率降序
    return b.expectedReturn - a.expectedReturn;
  });
  
  // 返回前5个推荐
  return recommended.slice(0, 5);
}

