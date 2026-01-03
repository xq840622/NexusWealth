# NexusWealth Backend API

Python 后端服务，提供 RESTful API 接口。

## 功能

- CSV 数据读取和处理
- 交易分类和权责调整
- 财务分析计算
- 风险评估和产品推荐
- LLM 集成（支持 OpenAI、DeepSeek、Anthropic）

## 快速开始

### 1. 安装依赖

**方式1: 使用安装脚本（推荐）**
```bash
cd backend
chmod +x install.sh
./install.sh
```

**方式2: 手动安装**
```bash
cd backend

# 创建虚拟环境（推荐）
python3 -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# 安装依赖
pip install -r requirements.txt
```

### 2. 启动服务

```bash
# 确保已激活虚拟环境（如果使用）
source venv/bin/activate  # Windows: venv\Scripts\activate

# 启动服务
python start.py
```

服务将在 http://localhost:8000 启动

### 3. 验证

访问 http://localhost:8000/docs 查看 API 文档

## API 端点

- `GET /` - API 信息
- `GET /api/transactions` - 获取交易数据（从CSV读取）
- `GET /api/products` - 获取理财产品列表
- `GET /api/financial-analysis` - 获取完整财务分析数据
- `POST /api/advisor` - 获取AI顾问建议（需要LLM配置）

## 环境变量

创建 `.env` 文件（可选）：

```env
# 如果需要默认LLM配置
DEFAULT_LLM_URL=
DEFAULT_LLM_API_KEY=
DEFAULT_LLM_MODEL=
```

## 依赖说明

主要依赖：
- `fastapi` - Web 框架
- `uvicorn` - ASGI 服务器
- `httpx` - HTTP 客户端（用于 LLM 调用）
- `python-dateutil` - 日期处理
- `pydantic` - 数据验证

完整列表见 `requirements.txt`

## 故障排除

### 问题1: ModuleNotFoundError: No module named 'uvicorn'

**解决**: 安装依赖
```bash
pip install -r requirements.txt
```

### 问题2: 找不到 CSV 文件

**解决**: 确保 `public/data/bills.csv` 和 `public/data/products.csv` 文件存在

### 问题3: 端口被占用

**解决**: 修改 `start.py` 中的端口号，或使用：
```bash
uvicorn main:app --reload --port 8001
```

## 开发

```bash
# 开发模式（自动重载）
uvicorn main:app --reload --port 8000

# 生产模式
uvicorn main:app --host 0.0.0.0 --port 8000
```
