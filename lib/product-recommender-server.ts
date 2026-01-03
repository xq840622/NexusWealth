import { FinancialProduct } from '@/types';
import fs from 'fs';
import path from 'path';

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
 * 服务器端解析理财产品CSV
 */
export async function parseProductsCSVServer(): Promise<FinancialProduct[]> {
  try {
    const filePath = path.join(process.cwd(), 'public', 'data', 'products.csv');
    const csvText = fs.readFileSync(filePath, 'utf-8');
    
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
        const key = header.replace(/[()]/g, '').replace(/\s+/g, '') as keyof CSVProductRow;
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

