'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Settings, Save, CheckCircle2 } from 'lucide-react';
import { LLMConfig } from '@/types';

const STORAGE_KEY = 'nexuswealth_llm_config';

interface LLMConfigProps {
  onConfigChange?: (config: LLMConfig | null) => void;
}

export function LLMConfigPanel({ onConfigChange }: LLMConfigProps) {
  const [config, setConfig] = useState<LLMConfig>({
    url: '',
    apiKey: '',
    model: '',
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    // 从localStorage加载配置
    const savedConfig = localStorage.getItem(STORAGE_KEY);
    if (savedConfig) {
      try {
        const parsed = JSON.parse(savedConfig);
        setConfig(parsed);
        onConfigChange?.(parsed);
      } catch (error) {
        console.error('Failed to load LLM config:', error);
      }
    }
  }, [onConfigChange]);

  const handleSave = () => {
    if (config.url && config.apiKey && config.model) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
      setSaved(true);
      onConfigChange?.(config);
      setTimeout(() => setSaved(false), 2000);
    }
  };

  const handleClear = () => {
    localStorage.removeItem(STORAGE_KEY);
    setConfig({ url: '', apiKey: '', model: '' });
    onConfigChange?.(null);
  };

  const isConfigured = config.url && config.apiKey && config.model;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="h-5 w-5" />
          LLM 配置
        </CardTitle>
        <CardDescription>配置 AI 顾问的 LLM 服务</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">API URL</label>
          <input
            type="text"
            value={config.url}
            onChange={(e) => setConfig({ ...config, url: e.target.value })}
            placeholder="https://api.deepseek.com/v1/chat/completions"
            className="w-full px-3 py-2 rounded-md border bg-background text-foreground"
          />
          <p className="text-xs text-muted-foreground">
            支持 OpenAI、DeepSeek、Anthropic 等。DeepSeek 示例：https://api.deepseek.com/v1/chat/completions
          </p>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">API Key</label>
          <input
            type="password"
            value={config.apiKey}
            onChange={(e) => setConfig({ ...config, apiKey: e.target.value })}
            placeholder="sk-..."
            className="w-full px-3 py-2 rounded-md border bg-background text-foreground"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Model</label>
          <input
            type="text"
            value={config.model}
            onChange={(e) => setConfig({ ...config, model: e.target.value })}
            placeholder="deepseek-chat / gpt-4o-mini / claude-3-haiku"
            className="w-full px-3 py-2 rounded-md border bg-background text-foreground"
          />
          <p className="text-xs text-muted-foreground">
            DeepSeek 使用：deepseek-chat 或 deepseek-reasoner
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button onClick={handleSave} disabled={!config.url || !config.apiKey || !config.model}>
            {saved ? (
              <>
                <CheckCircle2 className="h-4 w-4 mr-2" />
                已保存
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                保存配置
              </>
            )}
          </Button>
          {isConfigured && (
            <Button variant="outline" onClick={handleClear}>
              清除配置
            </Button>
          )}
        </div>

        {isConfigured && (
          <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20">
            <p className="text-sm text-green-400">
              ✓ LLM 已配置，AI 顾问功能可用
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

