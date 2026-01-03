'use client';

import { useEffect, useState } from 'react';
import { OverviewCard } from '@/components/dashboard/overview-card';
import { ExpensePieChart } from '@/components/dashboard/expense-pie-chart';
import { MonthlyBarChart } from '@/components/dashboard/monthly-bar-chart';
import { LedgerView } from '@/components/dashboard/ledger-view';
import { MonthSelector } from '@/components/dashboard/month-selector';
import { AIAdvisor } from '@/components/advisor/ai-advisor';
import { LLMConfigPanel } from '@/components/settings/llm-config';
import { ProductRecommendations } from '@/components/products/product-recommendations';
import {
  Transaction,
  CategorizedTransaction,
  MonthlySummary,
  ExpenseComposition,
  FinancialProfile,
  RiskTolerance,
  FinancialProduct,
  LLMConfig,
} from '@/types';
import { calculateRiskTolerance, getRiskToleranceDescription } from '@/lib/risk-assessment';
import { parseProductsCSV, recommendProducts } from '@/lib/product-recommender';
import { applyAccrualEngine, calculateMonthlySummary } from '@/lib/accrual-engine';
import { categorizeTransactions } from '@/lib/ai-categorization';
import {
  calculateExpenseComposition,
  calculateFinancialProfile,
  generateRecommendations,
} from '@/lib/financial-analysis';
import { calculateFinancialInsights } from '@/lib/financial-insights';
import { TrendingUp, Wallet, PieChart as PieChartIcon } from 'lucide-react';

export default function Home() {
  const [transactions, setTransactions] = useState<CategorizedTransaction[]>([]);
  const [monthlySummary, setMonthlySummary] = useState<MonthlySummary[]>([]);
  const [expenseComposition, setExpenseComposition] = useState<ExpenseComposition[]>([]);
  const [profile, setProfile] = useState<FinancialProfile | null>(null);
  const [riskTolerance, setRiskTolerance] = useState<RiskTolerance | null>(null);
  const [recommendedProducts, setRecommendedProducts] = useState<FinancialProduct[]>([]);
  const [llmConfig, setLlmConfig] = useState<LLMConfig | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        // Load data from API (which reads CSV server-side)
        const response = await fetch('/api/transactions');
        const data = await response.json();
        const rawTransactions = data.raw;
        const adjustedTransactions = data.adjusted;
        
        // Apply accrual engine (already done in API, but we need raw for summary)
        const { adjustedTransactions: adjusted } = applyAccrualEngine(rawTransactions);

        // Use categorized transactions from API
        setTransactions(adjustedTransactions);

        // Calculate monthly summary
        const summary = calculateMonthlySummary(rawTransactions, adjusted);
        setMonthlySummary(summary);
        
        // Set default selected month to latest
        if (summary.length > 0) {
          setSelectedMonth(summary[summary.length - 1].month);
        }

        // Calculate expense composition
        const composition = calculateExpenseComposition(adjustedTransactions);
        setExpenseComposition(composition);

        // Calculate financial profile (from actual data)
        const financialProfile = calculateFinancialProfile(summary, adjustedTransactions);
        setProfile(financialProfile);
        
        // Calculate risk tolerance
        const risk = calculateRiskTolerance(financialProfile);
        setRiskTolerance(risk);
        
        // Load and recommend products
        const allProducts = await parseProductsCSV();
        const recommended = recommendProducts(allProducts, risk, financialProfile.totalSavings);
        setRecommendedProducts(recommended);
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  if (loading) {
    return (
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="text-center space-y-4">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            <p className="text-muted-foreground">正在加载财务数据...</p>
          </div>
        </div>
    );
  }

  // Get available months
  const availableMonths = monthlySummary.map(m => m.month).sort();
  const selectedMonthData = monthlySummary.find(m => m.month === selectedMonth) || monthlySummary[monthlySummary.length - 1] || monthlySummary[0];
  
  // Filter transactions by selected month
  const filteredTransactions = selectedMonth 
    ? transactions.filter(tx => tx.date.startsWith(selectedMonth))
    : transactions;
  
  // Calculate expense composition for selected month
  const monthlyExpenseComposition = calculateExpenseComposition(filteredTransactions);
  
  const recommendations = profile && monthlySummary.length > 0 ? generateRecommendations(profile, monthlySummary) : [];

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-4xl font-bold">NexusWealth AI</h1>
          <p className="text-muted-foreground">
            智能财务管理中心
          </p>
        </div>

        {/* Month Selector */}
        {availableMonths.length > 0 && (
          <MonthSelector
            selectedMonth={selectedMonth}
            availableMonths={availableMonths}
            onMonthChange={setSelectedMonth}
          />
        )}

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Main Dashboard */}
          <div className="lg:col-span-2 space-y-6">
            {/* Overview Card */}
            {selectedMonthData && <OverviewCard latestMonth={selectedMonthData} />}

            {/* Charts Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {monthlyExpenseComposition.length > 0 && (
                <ExpensePieChart data={monthlyExpenseComposition} />
              )}
              {monthlySummary.length > 0 && (
                <MonthlyBarChart data={monthlySummary} />
              )}
            </div>

            {/* Risk Tolerance */}
            {riskTolerance && profile && (
              <div className="bg-card border rounded-lg p-6 space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Wallet className="h-5 w-5" />
                  风险承受能力评估
                </h3>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">风险等级：</span>
                    <span className="text-lg font-semibold text-primary">{riskTolerance}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {getRiskToleranceDescription(riskTolerance)}
                  </p>
                </div>
              </div>
            )}
            
            {/* Product Recommendations */}
            {riskTolerance && recommendedProducts.length > 0 && profile && (
              <ProductRecommendations
                products={recommendedProducts}
                riskTolerance={riskTolerance}
                availableCapital={profile.totalSavings}
              />
            )}

            {/* Recommendations Card */}
            {recommendations.length > 0 && (
              <div className="bg-card border rounded-lg p-6 space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  推荐建议
                </h3>
                <div className="space-y-3">
                  {recommendations.map((rec, idx) => (
                    <div
                      key={idx}
                      className={`p-3 rounded-lg border ${
                        rec.priority === 'high'
                          ? 'border-red-500/50 bg-red-500/10'
                          : rec.priority === 'medium'
                          ? 'border-yellow-500/50 bg-yellow-500/10'
                          : 'border-blue-500/50 bg-blue-500/10'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm flex-1">{rec.message}</p>
                        <span
                          className={`text-xs px-2 py-1 rounded ${
                            rec.priority === 'high'
                              ? 'bg-red-500/20 text-red-400'
                              : rec.priority === 'medium'
                              ? 'bg-yellow-500/20 text-yellow-400'
                              : 'bg-blue-500/20 text-blue-400'
                          }`}
                        >
                          {rec.priority === 'high' ? '高' : rec.priority === 'medium' ? '中' : '低'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Financial Insights */}
            {profile && transactions.length > 0 && monthlySummary.length > 0 && (() => {
              const insights = calculateFinancialInsights(monthlySummary, transactions);
              return (
                <div className="bg-card border rounded-lg p-6 space-y-4">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <Wallet className="h-5 w-5" />
                    财务洞察
                  </h3>
                  <div className="space-y-3 text-sm">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-muted-foreground text-xs">月均收入</p>
                        <p className="font-semibold text-green-400">
                          {insights.avgMonthlyIncome.toLocaleString('zh-CN', {
                            style: 'currency',
                            currency: 'CNY',
                          })}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs">月均支出</p>
                        <p className="font-semibold text-red-400">
                          {insights.avgMonthlyExpense.toLocaleString('zh-CN', {
                            style: 'currency',
                            currency: 'CNY',
                          })}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs">月均储蓄</p>
                        <p className={`font-semibold ${insights.avgMonthlySavings >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                          {insights.avgMonthlySavings.toLocaleString('zh-CN', {
                            style: 'currency',
                            currency: 'CNY',
                          })}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs">储蓄率</p>
                        <p className={`font-semibold ${insights.savingsRate >= 20 ? 'text-green-400' : insights.savingsRate >= 10 ? 'text-yellow-400' : 'text-red-400'}`}>
                          {insights.savingsRate.toFixed(1)}%
                        </p>
                      </div>
                    </div>
                    
                    <div className="pt-2 border-t space-y-2">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">应急基金覆盖:</span>
                        <span className="font-medium">
                          {insights.riskAppetite.toFixed(1)} 个月
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">最大支出类别:</span>
                        <span className="font-medium">
                          {insights.topExpenseCategory.category} ({insights.topExpenseCategory.percentage.toFixed(1)}%)
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">收入稳定性:</span>
                        <span className="font-medium">
                          {insights.incomeStability.toFixed(1)}%
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">支出趋势:</span>
                        <span className={`font-medium ${
                          insights.expenseTrend === 'increasing' ? 'text-red-400' :
                          insights.expenseTrend === 'decreasing' ? 'text-green-400' :
                          'text-muted-foreground'
                        }`}>
                          {insights.expenseTrend === 'increasing' ? '上升' :
                           insights.expenseTrend === 'decreasing' ? '下降' : '稳定'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Ledger View */}
            <LedgerView transactions={filteredTransactions} />
          </div>

          {/* Right Column - AI Advisor & LLM Config */}
          <div className="space-y-6">
            {/* LLM Config */}
            <LLMConfigPanel onConfigChange={setLlmConfig} />
            
            {profile && (
              <AIAdvisor 
                profile={profile} 
                riskTolerance={riskTolerance || undefined}
                llmConfig={llmConfig}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

