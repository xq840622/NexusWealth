# NexusWealth Frontend

NexusWealth 前端应用，基于 Next.js 14 构建的智能财务管理界面。

## 🚀 快速开始

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

应用将在 [http://localhost:3000](http://localhost:3000) 启动

### 构建生产版本

```bash
npm run build
npm run start
```

## 📁 项目结构

```
frontend/
├── app/                    # Next.js App Router
│   ├── api/               # API 路由（已废弃，使用后端 API）
│   ├── layout.tsx         # 根布局组件
│   ├── page.tsx           # 主页面
│   └── globals.css        # 全局样式
├── components/            # React 组件
│   ├── advisor/          # AI 顾问相关组件
│   │   └── ai-advisor.tsx
│   ├── dashboard/        # 仪表板组件
│   │   ├── expense-pie-chart.tsx    # 支出饼图
│   │   ├── ledger-view.tsx          # 交易账本视图
│   │   ├── month-selector.tsx       # 月份选择器
│   │   ├── monthly-bar-chart.tsx    # 月度柱状图
│   │   └── overview-card.tsx         # 概览卡片
│   ├── products/         # 产品推荐组件
│   │   └── product-recommendations.tsx
│   ├── settings/         # 设置组件
│   │   └── llm-config.tsx           # LLM 配置面板
│   └── ui/               # 基础 UI 组件
│       ├── button.tsx
│       └── card.tsx
├── lib/                  # 工具函数和业务逻辑
│   ├── api-config.ts            # API 配置
│   ├── accrual-engine.ts       # 权责发生制引擎
│   ├── ai-categorization.ts    # AI 分类逻辑
│   ├── csv-parser.ts           # CSV 解析
│   ├── financial-analysis.ts   # 财务分析
│   ├── financial-insights.ts   # 财务洞察
│   ├── product-recommender.ts  # 产品推荐
│   ├── risk-assessment.ts      # 风险评估
│   └── utils.ts                # 工具函数
├── types/                # TypeScript 类型定义
│   └── index.ts
├── package.json
├── tsconfig.json         # TypeScript 配置
├── tailwind.config.ts    # Tailwind CSS 配置
└── next.config.js        # Next.js 配置
```

## 🛠️ 技术栈

- **Next.js 14** - React 框架，使用 App Router
- **TypeScript** - 类型安全
- **React 18** - UI 库
- **Tailwind CSS** - 样式框架
- **Recharts** - 数据可视化图表库
- **Lucide React** - 图标库
- **Zod** - 数据验证

## 📦 主要依赖

```json
{
  "next": "^14.2.0",
  "react": "^18.3.0",
  "typescript": "^5.5.0",
  "tailwindcss": "^3.4.0",
  "recharts": "^2.12.0",
  "lucide-react": "^0.400.0"
}
```

完整依赖列表见 `package.json`

## 🎨 组件说明

### Dashboard 组件

- **OverviewCard** - 显示月度现金流概览（原始 vs 调整后）
- **ExpensePieChart** - 支出分类饼图
- **MonthlyBarChart** - 月度收入/支出对比柱状图
- **LedgerView** - 交易账本列表视图
- **MonthSelector** - 月份选择器

### Advisor 组件

- **AIAdvisor** - AI 理财顾问聊天界面

### Products 组件

- **ProductRecommendations** - 理财产品推荐列表

### Settings 组件

- **LLMConfigPanel** - LLM 服务配置面板（URL、API Key、Model）

## 🔌 API 集成

前端通过 HTTP 请求与后端 API 通信。API 配置在 `lib/api-config.ts` 中：

```typescript
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
```

### 主要 API 调用

- `GET /api/transactions` - 获取交易数据
- `GET /api/products` - 获取理财产品
- `GET /api/financial-analysis` - 获取财务分析
- `POST /api/advisor` - 获取 AI 建议

## 🎯 核心功能

### 1. 交易管理

- 从后端获取交易数据
- 显示原始和调整后的交易
- 支持按月份筛选

### 2. 财务分析

- 50/30/20 规则分析
- 现金流分析
- 风险评估
- 可视化图表展示

### 3. AI 理财顾问

- 基于 LLM 的对话式建议
- 支持多种 LLM 服务（OpenAI、DeepSeek、Claude、DashScope 等）
- 个性化财务建议

### 4. 产品推荐

- 根据风险偏好推荐理财产品
- 显示产品详情和匹配度

## 🔧 开发指南

### 环境变量

创建 `.env.local` 文件（可选）：

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### 代码规范

- 使用 TypeScript 进行类型检查
- 遵循 React Hooks 最佳实践
- 使用 Tailwind CSS 进行样式设计
- 组件使用函数式组件和 Hooks

### 运行脚本

```bash
npm run dev      # 开发模式（热重载）
npm run build    # 构建生产版本
npm run start    # 启动生产服务器
npm run lint     # 运行 ESLint
```

### TypeScript 类型检查

```bash
npx tsc --noEmit
```

## 🎨 样式系统

项目使用 Tailwind CSS 进行样式管理：

- 配置文件：`tailwind.config.ts`
- 全局样式：`app/globals.css`
- 使用 CSS 变量定义主题颜色

### 主题颜色

- `background` - 背景色
- `foreground` - 前景色
- `primary` - 主色调
- `secondary` - 次要色
- `muted` - 静音色

## 📊 数据流

1. **数据获取**：从后端 API 获取交易和财务数据
2. **数据处理**：使用 `lib/` 中的工具函数处理数据
3. **状态管理**：使用 React Hooks (useState, useEffect) 管理状态
4. **UI 渲染**：组件渲染数据和交互界面

## 🐛 常见问题

### 端口被占用

```bash
# 使用其他端口
npm run dev -- -p 3001
```

### TypeScript 错误

```bash
# 检查类型错误
npx tsc --noEmit
```

### 样式不生效

1. 确保 Tailwind CSS 配置正确
2. 检查 `globals.css` 是否被导入
3. 重启开发服务器

### API 连接失败

1. 确保后端服务正在运行（http://localhost:8000）
2. 检查 `NEXT_PUBLIC_API_URL` 环境变量
3. 查看浏览器控制台的网络请求

## 📝 开发注意事项

1. **API 路由**：`app/api/` 目录下的路由已废弃，所有 API 调用都指向后端服务
2. **数据获取**：使用 `useEffect` 在组件挂载时获取数据
3. **状态管理**：使用 React Hooks 进行状态管理，未使用 Redux 等状态管理库
4. **类型安全**：所有组件和函数都使用 TypeScript 类型定义

## 🚀 部署

### Vercel 部署（推荐）

1. 将代码推送到 GitHub
2. 在 Vercel 中导入项目
3. 配置环境变量
4. 部署

### 其他平台

```bash
# 构建
npm run build

# 启动生产服务器
npm run start
```

## 📚 相关文档

- [Next.js 文档](https://nextjs.org/docs)
- [React 文档](https://react.dev)
- [Tailwind CSS 文档](https://tailwindcss.com/docs)
- [Recharts 文档](https://recharts.org)

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

