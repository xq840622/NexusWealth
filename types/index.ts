export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: 'income' | 'expense';
  category?: string;
  subCategory?: string;
  sentiment?: string;
  isRecurring?: boolean;
  isAdjusted?: boolean;
  originalAmount?: number;
  accrualPeriod?: number; // months
  payee?: string; // 收款方
  account?: string; // 账户
}

export interface CategorizedTransaction extends Transaction {
  category: string;
  subCategory: string;
  sentiment: string;
  isRecurring: boolean;
}

export interface AccrualRule {
  transactionId: string;
  originalAmount: number;
  periodMonths: number;
  monthlyAmount: number;
  startDate: string;
}

export interface MonthlySummary {
  month: string;
  rawIncome: number;
  rawExpense: number;
  adjustedIncome: number;
  adjustedExpense: number;
  netCashflow: number;
}

export interface ExpenseComposition {
  category: string;
  amount: number;
  percentage: number;
}

export interface FinancialProfile {
  monthlyExpense: number;
  totalSavings: number;
  riskAppetite: number; // months of expenses covered
  savingsTemplate: {
    needs: number; // 50%
    wants: number; // 30%
    savings: number; // 20%
  };
}

export interface AdvisorRecommendation {
  type: 'emergency_fund' | 'investment' | 'debt' | 'savings_rate';
  message: string;
  priority: 'high' | 'medium' | 'low';
}

