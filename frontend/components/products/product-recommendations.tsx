'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FinancialProduct, RiskTolerance } from '@/types';
import { TrendingUp, Shield, DollarSign, Clock } from 'lucide-react';

interface ProductRecommendationsProps {
  products: FinancialProduct[];
  riskTolerance: RiskTolerance;
  availableCapital: number;
}

const riskLevelColors: Record<string, string> = {
  '低': 'text-green-400',
  '中低': 'text-blue-400',
  '中': 'text-yellow-400',
  '中高': 'text-orange-400',
  '高': 'text-red-400',
};

export function ProductRecommendations({ products, riskTolerance, availableCapital }: ProductRecommendationsProps) {
  if (products.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>理财产品推荐</CardTitle>
          <CardDescription>暂无推荐产品</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5" />
          理财产品推荐
        </CardTitle>
        <CardDescription>
          根据您的风险承受能力（{riskTolerance}）和可用资金推荐
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {products.map((product) => (
            <div
              key={product.id}
              className="p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <h4 className="font-semibold text-lg">{product.name}</h4>
                  <p className="text-sm text-muted-foreground mt-1">{product.description}</p>
                </div>
                <div className={`text-sm font-medium ${riskLevelColors[product.riskLevel] || 'text-gray-400'}`}>
                  {product.riskLevel}
                </div>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-green-400" />
                  <div>
                    <p className="text-xs text-muted-foreground">预期收益率</p>
                    <p className="text-sm font-semibold text-green-400">
                      {product.expectedReturn}%
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-blue-400" />
                  <div>
                    <p className="text-xs text-muted-foreground">最低投资</p>
                    <p className="text-sm font-semibold">
                      {product.minInvestment.toLocaleString('zh-CN', {
                        style: 'currency',
                        currency: 'CNY',
                      })}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-purple-400" />
                  <div>
                    <p className="text-xs text-muted-foreground">投资期限</p>
                    <p className="text-sm font-semibold">{product.duration} 个月</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-orange-400" />
                  <div>
                    <p className="text-xs text-muted-foreground">产品类型</p>
                    <p className="text-sm font-semibold">{product.productType}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}


