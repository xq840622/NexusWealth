// API 配置
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export const API_ENDPOINTS = {
  transactions: `${API_BASE_URL}/api/transactions`,
  products: `${API_BASE_URL}/api/products`,
  financialAnalysis: `${API_BASE_URL}/api/financial-analysis`,
  advisor: `${API_BASE_URL}/api/advisor`,
};


