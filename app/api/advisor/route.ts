import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { LLMConfig } from '@/types';

const advisorSchema = z.object({
  monthlyExpense: z.number(),
  totalSavings: z.number(),
  riskAppetite: z.number(),
  riskTolerance: z.string().optional(),
  savingsTemplate: z.object({
    needs: z.number(),
    wants: z.number(),
    savings: z.number(),
  }),
  recentTransactions: z.array(z.object({
    category: z.string(),
    amount: z.number(),
  })),
  messages: z.array(z.object({
    role: z.enum(['user', 'assistant', 'system']),
    content: z.string(),
  })).optional(),
  llmConfig: z.object({
    url: z.string(),
    apiKey: z.string(),
    model: z.string(),
  }).optional(),
});

/**
 * 生成系统提示词
 */
function generateSystemPrompt(profile: z.infer<typeof advisorSchema>): string {
  const { monthlyExpense, totalSavings, riskAppetite, riskTolerance, savingsTemplate, recentTransactions } = profile;
  
  return `你是一位资深的理财规划师，拥有20年以上的金融行业经验，擅长为个人和家庭提供专业的财务规划建议。

## 客户财务概况

**基础信息：**
- 月均支出：${monthlyExpense.toLocaleString('zh-CN', { style: 'currency', currency: 'CNY' })}
- 总储蓄：${totalSavings.toLocaleString('zh-CN', { style: 'currency', currency: 'CNY' })}
- 应急基金覆盖：${riskAppetite.toFixed(1)} 个月
- 风险承受能力：${riskTolerance || '未评估'}

**支出结构（50/30/20 规则）：**
- 必需支出：${savingsTemplate.needs.toFixed(1)}%（建议 50%）
- 想要支出：${savingsTemplate.wants.toFixed(1)}%（建议 30%）
- 储蓄率：${savingsTemplate.savings.toFixed(1)}%（建议 20%）

**近期交易类别：**
${recentTransactions.slice(0, 10).map(tx => `- ${tx.category}: ${tx.amount.toLocaleString('zh-CN', { style: 'currency', currency: 'CNY' })}`).join('\n')}

## 回答要求

- 使用专业但易懂的语言
- 提供具体、可执行的建议
- 考虑客户的实际情况和风险承受能力
- 给出量化的目标和时间表
- 如果涉及投资建议，请说明风险和收益预期
- 回答要结构化，使用清晰的段落和要点`;
}

/**
 * 调用 LLM API（支持对话历史）
 */
async function callLLM(
  messages: Array<{ role: 'user' | 'assistant' | 'system'; content: string }>,
  config: LLMConfig
): Promise<string> {
  try {
    // 判断 API 类型（OpenAI 兼容或 Anthropic）
    // DeepSeek、OpenAI 等都使用 OpenAI 兼容格式
    const isOpenAICompatible = 
      config.url.includes('openai.com') || 
      config.url.includes('deepseek.com') ||
      config.url.includes('deepseek') ||
      !config.url.includes('anthropic.com');
    const isAnthropic = config.url.includes('anthropic.com') || config.url.includes('claude');
    
    if (isOpenAICompatible) {
      // 确保 URL 格式正确（DeepSeek 需要完整的端点路径）
      let apiUrl = config.url;
      if (apiUrl.includes('deepseek') && !apiUrl.includes('/chat/completions')) {
        // 如果只提供了基础 URL，自动添加端点
        apiUrl = apiUrl.replace(/\/$/, '') + '/chat/completions';
      }
      
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${config.apiKey}`,
        },
        body: JSON.stringify({
          model: config.model,
          messages: messages,
          temperature: 0.7,
          max_tokens: 2000,
        }),
      });
      
      if (!response.ok) {
        let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
        try {
          const errorData = await response.json();
          if (errorData.error) {
            errorMessage = `${errorMessage}\n错误详情: ${errorData.error.message || JSON.stringify(errorData.error)}`;
          } else {
            errorMessage = `${errorMessage}\n响应: ${JSON.stringify(errorData)}`;
          }
        } catch (e) {
          const text = await response.text().catch(() => '');
          if (text) {
            errorMessage = `${errorMessage}\n响应内容: ${text.substring(0, 200)}`;
          }
        }
        throw new Error(`API 调用失败: ${errorMessage}\n请求 URL: ${apiUrl}`);
      }
      
      const data = await response.json();
      if (!data.choices || !data.choices[0]) {
        throw new Error(`API 响应格式异常: ${JSON.stringify(data)}`);
      }
      return data.choices[0]?.message?.content || '无法生成回复';
    } else if (isAnthropic) {
      // Anthropic API 需要转换消息格式
      const anthropicMessages = messages
        .filter(m => m.role !== 'system')
        .map(m => ({
          role: m.role === 'assistant' ? 'assistant' : 'user',
          content: m.content,
        }));
      
      const systemMessage = messages.find(m => m.role === 'system')?.content;
      
      const response = await fetch(config.url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': config.apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: config.model,
          messages: anthropicMessages,
          system: systemMessage,
          max_tokens: 2000,
        }),
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`Anthropic API error: ${response.statusText} - ${JSON.stringify(errorData)}`);
      }
      
      const data = await response.json();
      return data.content[0]?.text || '无法生成回复';
    } else {
      // 通用 API 格式（兼容其他服务）
      const response = await fetch(config.url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${config.apiKey}`,
        },
        body: JSON.stringify({
          model: config.model,
          messages: messages,
          max_tokens: 2000,
        }),
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`API error: ${response.statusText} - ${JSON.stringify(errorData)}`);
      }
      
      const data = await response.json();
      return data.text || data.content || data.response || '无法生成回复';
    }
  } catch (error) {
    console.error('LLM API call error:', error);
    throw error;
  }
}

// Mock AI advisor - 当没有 LLM 配置时使用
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

    // 如果有 LLM 配置，使用 LLM
    if (profile.llmConfig && profile.llmConfig.url && profile.llmConfig.apiKey && profile.llmConfig.model) {
      try {
        // 构建消息列表
        const systemPrompt = generateSystemPrompt(profile);
        const messages: Array<{ role: 'user' | 'assistant' | 'system'; content: string }> = [
          { role: 'system', content: systemPrompt },
        ];
        
        // 如果有历史消息，添加进去（跳过系统消息）
        if (profile.messages && profile.messages.length > 0) {
          profile.messages.forEach(msg => {
            if (msg.role !== 'system') {
              messages.push(msg);
            }
          });
        } else {
          // 首次对话，添加欢迎消息
          messages.push({
            role: 'user',
            content: '您好，我想了解我的财务状况，请给我一些建议。',
          });
        }
        
        const response = await callLLM(messages, profile.llmConfig);
        return NextResponse.json({ advice: response });
      } catch (llmError: any) {
        console.error('LLM call failed:', llmError);
        const errorMessage = llmError.message || '未知错误';
        return NextResponse.json({ 
          advice: `抱歉，LLM 调用失败。\n\n错误信息：${errorMessage}\n\n请检查：\n1. API URL 是否正确（DeepSeek 应为：https://api.deepseek.com/v1/chat/completions）\n2. API Key 是否有效\n3. Model 名称是否正确（如：deepseek-chat）`,
          error: true,
        });
      }
    }

    // 如果没有 LLM 配置，返回提示
    return NextResponse.json({
      advice: '请先配置 LLM 服务（API URL、API Key 和 Model）才能使用 AI 顾问功能。',
      error: true,
    });
  } catch (error: any) {
    console.error('Advisor API error:', error);
    return NextResponse.json({
      advice: `请求处理失败：${error.message || '未知错误'}`,
      error: true,
    }, { status: 500 });
  }
}

