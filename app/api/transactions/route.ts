import { NextResponse } from 'next/server';
import { parseBillsCSVServer } from '@/lib/csv-parser';
import { applyAccrualEngine } from '@/lib/accrual-engine';
import { categorizeTransactions } from '@/lib/ai-categorization';

export async function GET() {
  try {
    // Get raw transactions from CSV (server-side)
    const rawTransactions = await parseBillsCSVServer();
    
    // Apply accrual engine
    const { adjustedTransactions } = applyAccrualEngine(rawTransactions);
    
    // Categorize transactions
    const categorized = await categorizeTransactions(adjustedTransactions);
    
    return NextResponse.json({
      raw: rawTransactions,
      adjusted: categorized,
    });
  } catch (error) {
    return NextResponse.json(
      { error: '获取交易数据失败' },
      { status: 500 }
    );
  }
}

