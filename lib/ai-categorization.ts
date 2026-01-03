import { z } from 'zod';
import { Transaction, CategorizedTransaction } from '@/types';

const categorizationSchema = z.object({
  category: z.enum([
    '餐饮',
    '房租',
    '娱乐',
    '投资',
    '交通',
    '购物',
    '健身',
    '工资',
    '其他',
  ]),
  subCategory: z.string(),
  sentiment: z.enum(['positive', 'neutral', 'negative']),
  isRecurring: z.boolean(),
});

export type CategorizationResult = z.infer<typeof categorizationSchema>;

// Mock AI categorization (in production, this would call Vercel AI SDK)
export async function categorizeTransaction(
  transaction: Transaction
): Promise<CategorizedTransaction> {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 300));

  // Mock categorization logic based on description
  const desc = transaction.description.toLowerCase();
  let category: CategorizationResult['category'] = '其他';
  let subCategory = '其他';
  let sentiment: CategorizationResult['sentiment'] = 'neutral';
  let isRecurring = false;

  // Category detection (中文)
  if (desc.includes('房租') || desc.includes('rent') || desc.includes('lease')) {
    category = '房租';
    subCategory = '住房';
    isRecurring = true;
  } else if (desc.includes('餐饮') || desc.includes('咖啡') || desc.includes('餐厅') || desc.includes('拿铁') || desc.includes('聚餐') || desc.includes('晚餐')) {
    category = '餐饮';
    subCategory = desc.includes('餐厅') || desc.includes('聚餐') ? '外出就餐' : '饮品';
    sentiment = desc.includes('米其林') ? 'positive' : 'neutral';
  } else if (desc.includes('娱乐') || desc.includes('netflix') || desc.includes('演唱会') || desc.includes('音乐会')) {
    category = '娱乐';
    subCategory = desc.includes('netflix') ? '流媒体' : '活动';
    isRecurring = desc.includes('netflix');
  } else if (desc.includes('投资') || desc.includes('基金') || desc.includes('股票')) {
    category = '投资';
    subCategory = '证券';
    sentiment = 'positive';
  } else if (desc.includes('交通') || desc.includes('打车') || desc.includes('滴滴')) {
    category = '交通';
    subCategory = '出行';
  } else if (desc.includes('购物') || desc.includes('采购') || desc.includes('沃尔玛')) {
    category = '购物';
    subCategory = '日常用品';
  } else if (desc.includes('健身') || desc.includes('健身房')) {
    category = '健身';
    subCategory = '会员';
    isRecurring = true;
  } else if (desc.includes('工资') || desc.includes('薪资') || desc.includes('salary')) {
    category = '工资';
    subCategory = '收入';
    sentiment = 'positive';
  } else {
    // 使用 CSV 中的原始分类，映射到标准分类
    const csvCategory = transaction.category || '';
    if (csvCategory === '房租') {
      category = '房租';
      subCategory = '住房';
    } else if (csvCategory === '餐饮') {
      category = '餐饮';
      subCategory = '其他';
    } else if (csvCategory === '娱乐') {
      category = '娱乐';
      subCategory = '其他';
    } else if (csvCategory === '投资') {
      category = '投资';
      subCategory = '其他';
    } else if (csvCategory === '工资') {
      category = '工资';
      subCategory = '收入';
      sentiment = 'positive';
    } else {
      category = '其他';
      subCategory = '其他';
    }
  }

  return {
    ...transaction,
    category,
    subCategory,
    sentiment,
    isRecurring,
  };
}

export async function categorizeTransactions(
  transactions: Transaction[]
): Promise<CategorizedTransaction[]> {
  return Promise.all(transactions.map(categorizeTransaction));
}

