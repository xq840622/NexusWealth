#!/bin/bash
# 安装依赖脚本

echo "检查 Python 版本..."
python3 --version

echo "创建虚拟环境（如果不存在）..."
if [ ! -d "venv" ]; then
    python3 -m venv venv
    echo "虚拟环境已创建"
fi

echo "激活虚拟环境..."
source venv/bin/activate

echo "升级 pip..."
pip install --upgrade pip

echo "安装依赖包..."
pip install -r requirements.txt

echo "安装完成！"
echo ""
echo "启动服务："
echo "  source venv/bin/activate"
echo "  python start.py"
echo "或"
echo "  uvicorn main:app --reload --port 8000"


