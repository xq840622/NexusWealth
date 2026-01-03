import httpx
from typing import Dict, List, Any, Optional
from services.product_service import ProductService

class LLMService:
    """LLM服务"""
    
    def __init__(self):
        self.product_service = ProductService()
    
    async def get_advice(self, request: Any) -> str:
        """获取AI顾问建议"""
        llm_config = request.get('llmConfig')
        if not llm_config:
            return "请先配置 LLM 服务。"
        
        url = llm_config.get('url', '')
        api_key = llm_config.get('apiKey', '')
        model = llm_config.get('model', '')
        
        # 构建系统提示词
        system_prompt = self._generate_system_prompt(request)
        
        # 构建消息列表
        messages = [{'role': 'system', 'content': system_prompt}]
        
        # 添加历史消息
        if request.get('messages'):
            for msg in request['messages']:
                if msg.get('role') != 'system':
                    messages.append(msg)
        else:
            messages.append({
                'role': 'user',
                'content': '您好，我想了解我的财务状况，请给我一些建议。'
            })
        
        # 验证配置
        if not url:
            raise ValueError("LLM API URL 未配置")
        if not api_key:
            raise ValueError("LLM API Key 未配置")
        if not model:
            raise ValueError("LLM Model 未配置")
        
        print(f"url: {url}")
        print(f"api_key: {api_key}")
        print(f"model: {model}")
        print(f"messages: {messages}")
        print(f"system_prompt: {system_prompt}")
        
        # 调用LLM API
        try:
            response = await self._call_llm_api(url, api_key, model, messages)
            return response
        except ValueError as e:
            # 配置错误直接抛出
            raise
        except Exception as e:
            # 其他错误直接抛出，不添加前缀（避免重复）
            raise
    
    def _generate_system_prompt(self, request: Dict) -> str:
        """生成系统提示词"""
        monthly_expense = request.get('monthlyExpense', 0)
        total_savings = request.get('totalSavings', 0)
        risk_appetite = request.get('riskAppetite', 0)
        risk_tolerance = request.get('riskTolerance', '未评估')
        savings_template = request.get('savingsTemplate', {})
        recent_transactions = request.get('recentTransactions', [])
        
        # 获取产品列表
        products = self.product_service.get_products()
        
        prompt = f"""你是一位资深的理财规划师，拥有20年以上的金融行业经验，擅长为个人和家庭提供专业的财务规划建议。

## 客户财务概况

**基础信息：**
- 月均支出：{monthly_expense:,.0f} 元
- 总储蓄：{total_savings:,.0f} 元
- 应急基金覆盖：{risk_appetite:.1f} 个月
- 风险承受能力：{risk_tolerance}

**支出结构（50/30/20 规则）：**
- 必需支出：{savings_template.get('needs', 0):.1f}%（建议 50%）
- 想要支出：{savings_template.get('wants', 0):.1f}%（建议 30%）
- 储蓄率：{savings_template.get('savings', 0):.1f}%（建议 20%）

**近期交易类别：**
"""
        for tx in recent_transactions[:10]:
            category = tx.get('category', '')
            amount = tx.get('amount', 0)
            prompt += f"- {category}: {amount:,.0f} 元\n"
        
        prompt += f"""
## 可选理财产品

以下是当前可推荐的理财产品列表，请根据客户的财务状况和风险承受能力，推荐合适的产品：

"""
        for product in products:
            prompt += f"""**{product.get('name', '未知产品')}**
- 风险级别：{product.get('riskLevel', '未知')}
- 预期收益率（年化）：{product.get('expectedReturn', 0):.2f}%
- 最低投资额：{product.get('minInvestment', 0):,.0f} 元
- 投资期限：{product.get('duration', 0)} 个月
- 产品类型：{product.get('productType', '未知')}
- 适合风险等级：{product.get('suitableRiskLevel', '未知')}
- 描述：{product.get('description', '无描述')}

"""
        
        prompt += """
## 回答要求

- 使用专业但易懂的语言
- 提供具体、可执行的建议
- 考虑客户的实际情况和风险承受能力
- 根据客户的财务状况，从上述产品列表中选择并推荐合适的产品
- 推荐产品时，要说明为什么该产品适合客户（考虑风险匹配、投资金额、投资期限等因素）
- 给出量化的目标和时间表
- 如果涉及投资建议，请说明风险和收益预期
- 回答要结构化，使用清晰的段落和要点"""
        
        return prompt
    
    async def _call_llm_api(self, url: str, api_key: str, model: str, messages: List[Dict]) -> str:
        """调用LLM API"""
        # 判断API类型
        is_anthropic = 'anthropic.com' in url or 'claude' in url
        is_openai_compatible = not is_anthropic  # 非 Anthropic 的都是 OpenAI 兼容格式
        
        # 确保URL格式正确：对于 OpenAI 兼容的 API，如果 URL 不包含完整路径，自动添加 /chat/completions
        if is_openai_compatible:
            # 如果 URL 不包含 /chat/completions 或 /v1/messages，则添加 /chat/completions
            if '/chat/completions' not in url and '/v1/messages' not in url:
                url = url.rstrip('/') + '/chat/completions'
        
        headers = {
            'Content-Type': 'application/json',
        }
        
        if is_openai_compatible:
            headers['Authorization'] = f'Bearer {api_key}'
            body = {
                'model': model,
                'messages': messages,
                'temperature': 0.7,
                'max_tokens': 400,
                "stream": False,
                "enable_thinking": False
            }
        elif is_anthropic:
            headers['x-api-key'] = api_key
            headers['anthropic-version'] = '2023-06-01'
            # 分离系统消息
            system_msg = next((m['content'] for m in messages if m['role'] == 'system'), '')
            user_messages = [m for m in messages if m['role'] != 'system']
            body = {
                'model': model,
                'messages': user_messages,
                'system': system_msg,
                'max_tokens': 600,
                "stream": True,
                "enable_thinking": False,
            }
        else:
            headers['Authorization'] = f'Bearer {api_key}'
            body = {
                'model': model,
                'messages': messages,
                'max_tokens': 600,
                "stream": True,
                "enable_thinking": False,
            }
        
        async with httpx.AsyncClient(timeout=180.0) as client:
            try:
                response = await client.post(url, json=body, headers=headers)
            except httpx.TimeoutException:
                raise Exception(f"请求超时：连接 LLM API 超时（3分钟），请检查网络连接或稍后重试")
            except httpx.ConnectError as e:
                raise Exception(f"连接失败：无法连接到 LLM API ({url})，请检查 URL 是否正确或网络是否正常")
            except httpx.RequestError as e:
                raise Exception(f"请求错误：{str(e)}")
            
            if not response.is_success:
                # 尝试解析错误详情
                error_detail = ""
                try:
                    error_json = response.json()
                    if error_json.get('error'):
                        error_detail = error_json['error'].get('message', '')
                        if not error_detail:
                            error_detail = str(error_json.get('error', ''))
                except:
                    # 如果无法解析JSON，使用原始文本
                    error_detail = response.text[:500]  # 限制长度
                
                # 根据状态码提供更友好的错误信息
                status_code = response.status_code
                if status_code == 401:
                    error_msg = f"认证失败 (HTTP 401)：API Key 无效或已过期"
                elif status_code == 403:
                    error_msg = f"权限不足 (HTTP 403)：API Key 没有访问权限"
                elif status_code == 404:
                    error_msg = f"接口不存在 (HTTP 404)：API URL 可能不正确。当前 URL: {url}"
                elif status_code == 429:
                    error_msg = f"请求过于频繁 (HTTP 429)：已达到 API 调用频率限制，请稍后重试"
                elif status_code == 500:
                    error_msg = f"服务器错误 (HTTP 500)：LLM 服务端出现问题"
                elif status_code == 502 or status_code == 503:
                    error_msg = f"服务不可用 (HTTP {status_code})：LLM 服务暂时不可用，请稍后重试"
                else:
                    error_msg = f"API 调用失败 (HTTP {status_code})"
                
                # 如果有错误详情，添加到消息中
                if error_detail:
                    error_msg += f"\n错误详情: {error_detail}"
                
                raise Exception(error_msg)
            
            data = response.json()
            
            # 解析响应数据
            try:
                if is_openai_compatible:
                    if not data.get('choices') or not data['choices'][0]:
                        raise Exception(f"API 响应格式异常：缺少 'choices' 字段。响应数据: {str(data)[:200]}")
                    content = data['choices'][0]['message'].get('content', '')
                    if not content:
                        raise Exception(f"API 响应格式异常：回复内容为空。响应数据: {str(data)[:200]}")
                    return content
                elif is_anthropic:
                    if not data.get('content') or not data['content'][0]:
                        raise Exception(f"API 响应格式异常：缺少 'content' 字段。响应数据: {str(data)[:200]}")
                    text = data['content'][0].get('text', '')
                    if not text:
                        raise Exception(f"API 响应格式异常：回复内容为空。响应数据: {str(data)[:200]}")
                    return text
                else:
                    # 通用格式
                    content = data.get('text') or data.get('content') or data.get('response') or ''
                    if not content:
                        raise Exception(f"API 响应格式异常：无法从响应中提取内容。响应数据: {str(data)[:200]}")
                    return content
            except KeyError as e:
                raise Exception(f"API 响应格式异常：缺少必要的字段 '{str(e)}'。响应数据: {str(data)[:200]}")
            except Exception as e:
                # 如果已经是我们自定义的异常，直接抛出
                if "API 响应格式异常" in str(e):
                    raise
                # 其他解析错误
                raise Exception(f"解析 API 响应时出错：{str(e)}")


