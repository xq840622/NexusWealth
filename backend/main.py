from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import os
from dotenv import load_dotenv

from services.csv_service import CSVService
from services.financial_service import FinancialService
from services.llm_service import LLMService
from services.product_service import ProductService

load_dotenv()

app = FastAPI(title="NexusWealth API", version="1.0.0")

# CORS配置
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 初始化服务
csv_service = CSVService()
financial_service = FinancialService()
llm_service = LLMService()
product_service = ProductService()

# ==================== 数据模型 ====================

class Transaction(BaseModel):
    id: str
    date: str
    description: str
    amount: float
    type: str  # 'income' | 'expense'
    category: Optional[str] = None
    subCategory: Optional[str] = None
    sentiment: Optional[str] = None
    isRecurring: Optional[bool] = None
    isAdjusted: Optional[bool] = None
    originalAmount: Optional[float] = None
    accrualPeriod: Optional[int] = None
    payee: Optional[str] = None
    account: Optional[str] = None

class LLMConfig(BaseModel):
    url: str
    apiKey: str
    model: str

class AdvisorRequest(BaseModel):
    monthlyExpense: float
    totalSavings: float
    riskAppetite: float
    riskTolerance: Optional[str] = None
    savingsTemplate: Dict[str, float]
    recentTransactions: List[Dict[str, Any]]
    messages: Optional[List[Dict[str, str]]] = None
    llmConfig: Optional[LLMConfig] = None

# ==================== API 路由 ====================

@app.get("/")
async def root():
    return {"message": "NexusWealth API", "version": "1.0.0"}

@app.get("/api/transactions")
async def get_transactions():
    """获取交易数据（从CSV读取并处理）"""
    try:
        transactions = csv_service.get_transactions()
        return {
            "raw": transactions["raw"],
            "adjusted": transactions["adjusted"]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取交易数据失败: {str(e)}")

@app.get("/api/products")
async def get_products():
    """获取理财产品列表"""
    try:
        products = product_service.get_products()
        return {"products": products}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取理财产品失败: {str(e)}")

@app.get("/api/financial-analysis")
async def get_financial_analysis():
    """获取财务分析数据"""
    try:
        analysis = financial_service.get_financial_analysis()
        return analysis
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"财务分析计算失败: {str(e)}")

@app.post("/api/advisor")
async def get_advisor_advice(request: AdvisorRequest):
    """获取AI顾问建议"""
    try:
        if not request.llmConfig:
            return {
                "advice": "请先配置 LLM 服务（API URL、API Key 和 Model）才能使用 AI 顾问功能。",
                "error": True
            }
        
        # 转换为字典格式
        request_dict = {
            "monthlyExpense": request.monthlyExpense,
            "totalSavings": request.totalSavings,
            "riskAppetite": request.riskAppetite,
            "riskTolerance": request.riskTolerance,
            "savingsTemplate": request.savingsTemplate,
            "recentTransactions": request.recentTransactions,
            "messages": request.messages or [],
            "llmConfig": {
                "url": request.llmConfig.url,
                "apiKey": request.llmConfig.apiKey,
                "model": request.llmConfig.model,
            } if request.llmConfig else None,
        }
        
        advice = await llm_service.get_advice(request_dict)
        return {"advice": advice}
    except ValueError as e:
        # 配置错误
        return {
            "advice": f"配置错误：{str(e)}",
            "error": True
        }
    except Exception as e:
        # 其他错误，直接返回异常信息（不再添加前缀，因为服务层已经提供了清晰的错误信息）
        return {
            "advice": str(e),
            "error": True
        }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

