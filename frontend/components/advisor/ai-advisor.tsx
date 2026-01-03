'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Send, Bot, User } from 'lucide-react';
import { FinancialProfile, LLMConfig, RiskTolerance } from '@/types';
import { API_ENDPOINTS } from '@/lib/api-config';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface AIAdvisorProps {
  profile: FinancialProfile;
  riskTolerance?: RiskTolerance;
  llmConfig?: LLMConfig | null;
}

export function AIAdvisor({ profile, riskTolerance, llmConfig }: AIAdvisorProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: '您好！我是您的 AI 财务顾问。我可以帮助您分析财务状况并提供个性化建议。今天我能为您做些什么？',
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim() || isLoading || !llmConfig) return;

    const userMessage: Message = { role: 'user', content: input };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    // 创建 AbortController 用于超时控制（3分钟 = 180秒）
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 180000); // 180000毫秒 = 3分钟

    try {
      const response = await fetch(API_ENDPOINTS.advisor, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          monthlyExpense: profile.monthlyExpense,
          totalSavings: profile.totalSavings,
          riskAppetite: profile.riskAppetite,
          riskTolerance: riskTolerance,
          savingsTemplate: profile.savingsTemplate,
          recentTransactions: [],
          messages: newMessages.map(m => ({ role: m.role, content: m.content })),
          llmConfig: llmConfig,
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      const data = await response.json();
      const assistantMessage: Message = {
        role: 'assistant',
        content: data.advice || '抱歉，目前无法生成建议，请稍后再试。',
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error: any) {
      clearTimeout(timeoutId);
      let errorContent = '抱歉，遇到了错误。请稍后再试。';
      if (error.name === 'AbortError') {
        errorContent = '请求超时（超过3分钟），请稍后再试或检查网络连接。';
      } else if (error.message) {
        errorContent = `错误：${error.message}`;
      }
      const errorMessage: Message = {
        role: 'assistant',
        content: errorContent,
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bot className="h-5 w-5" />
          AI 财务顾问
        </CardTitle>
        <CardDescription>
          {llmConfig ? '已连接 LLM，获取专业财务建议' : '配置 LLM 后可使用 AI 顾问功能'}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col">
        <div className="space-y-4 mb-4 min-h-[200px] max-h-[600px] overflow-y-auto">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex gap-3 ${
                msg.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {msg.role === 'assistant' && (
                <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center">
                  <Bot className="h-4 w-4 text-primary" />
                </div>
              )}
              <div
                className={`rounded-lg p-3 max-w-[80%] ${
                  msg.role === 'user'
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground'
                }`}
              >
                <p className="text-sm">{msg.content}</p>
              </div>
              {msg.role === 'user' && (
                <div className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center">
                  <User className="h-4 w-4" />
                </div>
              )}
            </div>
          ))}
          {isLoading && (
            <div className="flex gap-3 justify-start">
              <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center">
                <Bot className="h-4 w-4 text-primary" />
              </div>
              <div className="rounded-lg p-3 bg-muted">
                <p className="text-sm text-muted-foreground">思考中...</p>
              </div>
            </div>
          )}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="询问您的财务状况..."
            className="flex-1 px-3 py-2 rounded-md border bg-background text-foreground"
          />
          <Button onClick={handleSend} disabled={isLoading || !input.trim() || !llmConfig}>
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

