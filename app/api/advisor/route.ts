import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const advisorSchema = z.object({
  monthlyExpense: z.number(),
  totalSavings: z.number(),
  riskAppetite: z.number(),
  savingsTemplate: z.object({
    needs: z.number(),
    wants: z.number(),
    savings: z.number(),
  }),
  recentTransactions: z.array(z.object({
    category: z.string(),
    amount: z.number(),
  })),
});

// Mock AI advisor - In production, replace with actual Vercel AI SDK
function generateAdvice(profile: z.infer<typeof advisorSchema>): string {
  const advice: string[] = [];

  // Emergency fund analysis
  if (profile.riskAppetite < 3) {
    advice.push(
      `您的应急基金可覆盖 ${profile.riskAppetite.toFixed(1)} 个月的支出。` +
      `建议将其建立到至少 6 个月（${(profile.monthlyExpense * 6).toLocaleString('zh-CN', { style: 'currency', currency: 'CNY' })}）。` +
      `这为意外情况提供了安全网。`
    );
  } else if (profile.riskAppetite >= 6 && profile.riskAppetite < 12) {
    advice.push(
      `很好！您的应急基金可覆盖 ${profile.riskAppetite.toFixed(1)} 个月。` +
      `考虑将 20-30% 的多余储蓄（${(profile.totalSavings * 0.2).toLocaleString('zh-CN', { style: 'currency', currency: 'CNY' })}）` +
      `配置到多元化指数基金以实现长期增长。`
    );
  } else {
    advice.push(
      `优秀！您已储蓄了 ${profile.riskAppetite.toFixed(1)} 个月的支出。` +
      `考虑更积极的投资策略：将 40-50% 配置到股票，` +
      `20% 配置到债券，保持 30% 的流动性储蓄。`
    );
  }

  // Savings rate analysis
  if (profile.savingsTemplate.savings < 20) {
    advice.push(
      `您当前的储蓄率为 ${profile.savingsTemplate.savings.toFixed(1)}%。` +
      `目标是遵循 50/30/20 规则：50% 必需支出，30% 想要支出，20% 储蓄。` +
      `尝试通过减少可自由支配的支出来逐步提高储蓄率。`
    );
  } else {
    advice.push(
      `您的储蓄率 ${profile.savingsTemplate.savings.toFixed(1)}% 非常优秀！` +
      `您正在朝着建立长期财富的方向前进。考虑自动化您的投资。`
    );
  }

  // Needs vs Wants analysis
  if (profile.savingsTemplate.needs > 60) {
    advice.push(
      `您的必需支出类别为 ${profile.savingsTemplate.needs.toFixed(1)}%，高于建议的 50%。` +
      `审查您的基本支出，看看是否有降低成本的机会 ` +
      `（例如，协商租金，切换到更具成本效益的公用事业）。`
    );
  }

  return advice.join('\n\n');
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const profile = advisorSchema.parse(body);

    // In production, use Vercel AI SDK here:
    // const { text } = await generateText({
    //   model: openai('gpt-4o-mini'),
    //   prompt: `...`,
    // });

    const advice = generateAdvice(profile);

    return NextResponse.json({ advice });
  } catch (error) {
    console.error('Advisor API error:', error);
    return NextResponse.json({
      advice: '根据您的财务概况，建议建立覆盖 6 个月支出的应急基金，如果您有多余的储蓄，考虑投资于多元化指数基金。',
    });
  }
}

