# Python 后端设置指南

## 架构说明

项目采用前后端分离架构：
- **前端**: Next.js (运行在 http://localhost:3000)
- **后端**: Python FastAPI (运行在 http://localhost:8000)

## 后端安装和运行

### 1. 安装 Python 依赖

```bash
cd backend
pip install -r requirements.txt
```

或使用虚拟环境：

```bash
cd backend
python3 -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 2. 启动后端服务

```bash
# 方式1: 使用启动脚本
./run.sh

# 方式2: 直接运行
python start.py

# 方式3: 使用 uvicorn
uvicorn main:app --reload --port 8000
```

### 3. 验证后端运行

访问 http://localhost:8000/docs 查看 API 文档

## API 端点

- `GET /api/transactions` - 获取交易数据（从CSV读取）
- `GET /api/products` - 获取理财产品列表
- `GET /api/financial-analysis` - 获取完整财务分析数据
- `POST /api/advisor` - 获取AI顾问建议（需要LLM配置）

## 前端配置

在项目根目录创建 `.env.local` 文件：

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## 数据文件位置

- 账单数据: `public/data/bills.csv`
- 理财产品: `public/data/products.csv`

## 开发流程

1. 启动后端: `cd backend && python start.py`
2. 启动前端: `npm run dev`
3. 前端会自动调用后端 API

## 注意事项

- 确保后端在端口 8000 运行
- CORS 已配置允许 localhost:3000
- 所有 CSV 读取和计算都在后端完成
- LLM 调用也在后端完成，前端只传递配置


