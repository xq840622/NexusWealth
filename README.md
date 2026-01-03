# NexusWealth AI - 智能财务管理系统

NexusWealth AI 是一个基于 AI 的智能财务管理系统，提供交易分析、财务规划、风险评估和个性化理财建议等功能。

## 🌟 主要特性

- **智能交易分类**：自动识别和分类交易记录
- **权责发生制调整**：自动将季度/年度支出分摊到月度
- **财务分析**：50/30/20 规则分析、现金流分析、风险评估
- **AI 理财顾问**：基于 LLM 的个性化财务建议
- **产品推荐**：根据风险偏好推荐合适的理财产品
- **可视化仪表板**：直观的图表展示财务状况

## 🏗️ 项目架构

项目采用前后端分离架构：

```
NexusWealth/
├── frontend/          # Next.js 前端应用
│   ├── app/          # Next.js App Router
│   ├── components/   # React 组件
│   ├── lib/          # 工具函数和业务逻辑
│   └── types/        # TypeScript 类型定义
├── backend/          # Python FastAPI 后端
│   ├── services/     # 业务服务层
│   └── main.py       # FastAPI 应用入口
└── public/           # 静态资源
    └── data/         # CSV 数据文件
```

## 🚀 快速开始

### 前置要求

- **Node.js** >= 18.0.0
- **Python** >= 3.8
- **npm** 或 **yarn**

### 1. 克隆项目

```bash
git clone <repository-url>
cd NexusWealth
```

### 2. 启动后端服务

```bash
cd backend

# 创建虚拟环境（推荐）
python3 -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# 安装依赖
pip install -r requirements.txt

# 启动服务
python start.py
```

后端服务将在 http://localhost:8000 启动

### 3. 启动前端应用

```bash
cd frontend

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

前端应用将在 http://localhost:3000 启动

### 4. 访问应用

打开浏览器访问 [http://localhost:3000](http://localhost:3000)

## 📖 详细文档

- [前端文档](./frontend/README.md) - 前端开发指南
- [后端文档](./backend/README.md) - 后端 API 文档
- [快速开始指南](./QUICKSTART.md) - 快速上手指南

## 🔧 技术栈

### 前端
- **Next.js 14** - React 框架
- **TypeScript** - 类型安全
- **Tailwind CSS** - 样式框架
- **Recharts** - 数据可视化
- **Lucide React** - 图标库

### 后端
- **FastAPI** - Python Web 框架
- **Pandas** - 数据处理
- **httpx** - HTTP 客户端（LLM 调用）
- **Pydantic** - 数据验证

## 📁 项目结构

```
NexusWealth/
├── frontend/                 # 前端应用
│   ├── app/                  # Next.js 页面和路由
│   │   ├── api/              # API 路由（已废弃，使用后端）
│   │   ├── layout.tsx        # 根布局
│   │   └── page.tsx          # 主页面
│   ├── components/           # React 组件
│   │   ├── advisor/          # AI 顾问组件
│   │   ├── dashboard/        # 仪表板组件
│   │   ├── products/         # 产品推荐组件
│   │   ├── settings/         # 设置组件
│   │   └── ui/               # UI 基础组件
│   ├── lib/                  # 工具函数
│   │   ├── api-config.ts     # API 配置
│   │   ├── financial-analysis.ts  # 财务分析
│   │   └── ...
│   └── types/                # TypeScript 类型
├── backend/                   # 后端服务
│   ├── services/             # 业务服务
│   │   ├── csv_service.py    # CSV 数据处理
│   │   ├── financial_service.py  # 财务分析
│   │   ├── llm_service.py    # LLM 集成
│   │   └── ...
│   ├── main.py               # FastAPI 应用
│   └── requirements.txt      # Python 依赖
└── public/                   # 静态资源
    └── data/                 # 数据文件
        ├── bills.csv         # 交易数据
        └── products.csv      # 理财产品数据
```

## 🔌 API 端点

后端提供以下 RESTful API：

- `GET /api/transactions` - 获取交易数据
- `GET /api/products` - 获取理财产品列表
- `GET /api/financial-analysis` - 获取财务分析数据
- `POST /api/advisor` - 获取 AI 顾问建议

详细 API 文档：访问 http://localhost:8000/docs

## 🤖 LLM 配置

系统支持多种 LLM 服务：

- **OpenAI** (GPT-3.5, GPT-4)
- **DeepSeek**
- **Anthropic Claude**
- **阿里云 DashScope** (兼容 OpenAI 格式)
- 其他兼容 OpenAI API 格式的服务

在前端设置页面配置 LLM 服务：
1. 打开应用
2. 进入设置面板
3. 填写 API URL、API Key 和 Model 名称

## 📊 数据格式

### 交易数据 (bills.csv)

CSV 文件应包含以下字段：
- `date` - 日期
- `description` - 描述
- `amount` - 金额
- `type` - 类型 (income/expense)

### 理财产品 (products.csv)

CSV 文件应包含以下字段：
- `name` - 产品名称
- `type` - 产品类型
- `risk_level` - 风险等级
- `expected_return` - 预期收益率
- `min_investment` - 最低投资额

## 🛠️ 开发

### 前端开发

```bash
cd frontend
npm run dev        # 开发模式
npm run build      # 构建生产版本
npm run start      # 启动生产服务器
npm run lint       # 代码检查
```

### 后端开发

```bash
cd backend
source venv/bin/activate
uvicorn main:app --reload  # 开发模式（自动重载）
```

## 🐛 故障排除

### 后端无法启动

1. 检查 Python 版本：`python3 --version` (需要 >= 3.8)
2. 确保已安装所有依赖：`pip install -r requirements.txt`
3. 检查端口 8000 是否被占用

### 前端无法连接后端

1. 确保后端服务正在运行（http://localhost:8000）
2. 检查 CORS 配置
3. 查看浏览器控制台的错误信息

### LLM 调用失败

1. 检查 API URL 是否正确（需要包含完整路径或会自动添加 `/chat/completions`）
2. 验证 API Key 是否有效
3. 检查网络连接和代理设置
4. 查看后端日志获取详细错误信息

## 📝 许可证

[添加许可证信息]

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📧 联系方式

[添加联系方式]
