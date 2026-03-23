import {
  RuleEngine,
  createRuleEngine,
  type Order,
  type OrderAnalysisResult,
  type Rule,
  type AnalysisSummary,
} from './rule-engine';

// 重新导出类型，方便其他模块导入
export type { OrderAnalysisResult };

// 分析器配置接口
export interface AnalysisOptions {
  includeControls?: boolean;
  riskOnly?: boolean;
}

// 分析器类
export class Analyzer {
  private ruleEngine: RuleEngine;

  constructor(ruleEngine?: RuleEngine) {
    this.ruleEngine = ruleEngine || createRuleEngine();
  }

  public getRuleEngine(): RuleEngine {
    return this.ruleEngine;
  }

  public analyzeOrder(order: Order, options: AnalysisOptions = {}): OrderAnalysisResult {
    const result = this.ruleEngine.analyzeOrder(order);
    return result as OrderAnalysisResult;
  }

  public analyzeOrders(orders: Order[], options: AnalysisOptions = {}): OrderAnalysisResult[] {
    return orders.map(order => this.analyzeOrder(order, options));
  }

  public getHighRiskOrders(results: OrderAnalysisResult[]): OrderAnalysisResult[] {
    return results.filter(r => r.riskLevel === 'high');
  }

  public getSummary(results: OrderAnalysisResult[]): AnalysisSummary {
    const total = results.length;
    const highRisk = results.filter(r => r.riskLevel === 'high').length;
    const mediumRisk = results.filter(r => r.riskLevel === 'medium').length;
    const lowRisk = total - highRisk - mediumRisk;
    const averageRiskScore =
      total > 0 ? results.reduce((sum, r) => sum + r.riskScore, 0) / total : 0;
    const rulesMatched = results.reduce((sum, r) => sum + r.matchedRules.length, 0);

    return {
      totalOrders: total,
      highRiskCount: highRisk,
      mediumRiskCount: mediumRisk,
      lowRiskCount: lowRisk,
      averageRiskScore: Number(averageRiskScore.toFixed(2)),
      rulesMatchedCount: rulesMatched,
    };
  }
}

// 创建分析器实例
export function createAnalyzer(ruleEngine?: RuleEngine): Analyzer {
  return new Analyzer(ruleEngine);
}
