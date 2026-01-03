# Quick Start Guide

## Installation & Running

1. **Install dependencies** (if not already done):
```bash
npm install
```

2. **Start the development server**:
```bash
npm run dev
```

3. **Open your browser**:
Navigate to [http://localhost:3000](http://localhost:3000)

## What You'll See

### Dashboard Features

1. **Overview Card**
   - Shows Raw vs Adjusted Monthly Cashflow
   - Highlights the difference made by accrual adjustments
   - Example: Quarterly rent (9,000 CNY) appears as 3,000 CNY/month

2. **Expense Pie Chart**
   - Visual breakdown of spending by category
   - Interactive tooltips showing exact amounts

3. **Monthly Bar Chart**
   - Income vs Expenses comparison across months
   - Shows both raw and adjusted values

4. **Transaction Ledger**
   - All transactions with AI categorization
   - Manual adjustment capability
   - Visual indicators for recurring and accrual-adjusted transactions

5. **AI Financial Advisor**
   - Interactive chat interface
   - Personalized recommendations based on your financial profile
   - Risk appetite analysis

## Sample Data

The app comes with mock transaction data including:
- Monthly salary payments
- Quarterly rent payments (automatically spread monthly)
- Recurring subscriptions (Netflix, Gym)
- Grocery shopping
- Entertainment expenses
- Investment transactions

## Key Features Demonstrated

### Accrual Engine
- Detects "Rent Payment - Q1 2024" (9,000 CNY)
- Automatically spreads it as 3,000 CNY/month for 3 months
- Shows accurate monthly cashflow

### AI Categorization
- Automatically categorizes transactions
- Identifies recurring payments
- Sentiment analysis (positive/neutral/negative)

### Financial Analysis
- Calculates 50/30/20 rule compliance
- Risk appetite: Months of expenses covered
- Personalized recommendations

## Next Steps

1. **Integrate Real AI**: Update `lib/ai-categorization.ts` and `app/api/advisor/route.ts` with Vercel AI SDK
2. **Connect Real Data**: Replace mock data with actual bank API integration
3. **Customize**: Adjust accrual patterns, categories, and rules to your needs

## Troubleshooting

- **Port 3000 in use?** Change it: `npm run dev -- -p 3001`
- **TypeScript errors?** Run `npx tsc --noEmit` to check
- **Styling issues?** Ensure Tailwind CSS is properly configured

Enjoy exploring NexusWealth AI! 🚀


