// Type imports
import type {
  Order,
  Rule,
  RuleCondition,
  RiskLevel,
  RuleMatchResult,
  RuleLibrary,
  RuleMetadata,
  OrderAnalysisResult,
  RuleEngineConfig,
  AnalysisSummary,
  ReportFormat,
} from '../types/order';

/**
 * 默认配置
 */
const DEFAULT_CONFIG: RuleEngineConfig = {
  rulesDirectory: 'data/rules',
  riskThresholdMedium: 31,
  riskThresholdHigh: 61,
};

/**
 * 规则引擎主类
 * 实现医嘱与医保拒付规则的匹配逻辑
 */
export class RuleEngine {
  private config: RuleEngineConfig;
  private rules: Rule[] = [];
  private rulesByCategory: Record<string, Rule[]> = {};
  private rulesByApplicableTo: Record<string, Rule[]> = {};
  private rulesByViolationType: Record<string, Rule[]> = {};

  constructor(config: RuleEngineConfig = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.loadRules();
    this.indexRules();
  }

  /**
   * 从 rules.json 文件加载规则
   */
  private loadRules(): void {
    const rulesDirectory = this.config.rulesDirectory;
    if (!rulesDirectory) {
      return;
    }
    const rulesFile = `${rulesDirectory}/rules.json`;
    if (rulesFile && this.fileExists(rulesFile)) {
      try {
        const content = this.readFileSync(rulesFile);
        const ruleLib: any = JSON.parse(content);
        this.rules = ruleLib.rules || [];
      } catch (error) {
        console.error(`加载 rules.json 失败: ${error}`);
        this.rules = [];
      }
    }
  }

  /**
   * 检查文件是否存在
   */
  private fileExists(filePath: string): boolean {
    try {
      return require('fs').existsSync(filePath);
    } catch {
      return false;
    }
  }

  /**
   * 读取文件内容
   */
  private readFileSync(filePath: string): string {
    return require('fs').readFileSync(filePath, 'utf-8');
  }

  /**
   * 从目录加载所有规则文件
   */
  public loadRulesFromDirectory(directory?: string): void {
    const rulesDir = directory ?? this.config.rulesDirectory;
    if (!rulesDir) {
      console.warn('规则目录未配置');
      return;
    }

    try {
      const fs = require('fs');
      const path = require('path');

      if (!fs.existsSync(rulesDir)) {
        console.warn(`规则目录不存在: ${rulesDir}`);
        return;
      }

      const loadRecursive = (dir: string) => {
        const entries = fs.readdirSync(dir, { withFileTypes: true });

        for (const entry of entries) {
          const fullPath = path.join(dir, entry.name);

          if (entry.isDirectory()) {
            loadRecursive(fullPath);
          } else if (entry.isFile() && entry.name.endsWith('.json')) {
            if (entry.name.includes('schema') || entry.name.includes('Schema')) {
              continue;
            }

            try {
              const content = fs.readFileSync(fullPath, 'utf-8');
              const ruleLib: any = JSON.parse(content);

              if (!ruleLib.rules || !Array.isArray(ruleLib.rules)) {
                console.warn(`跳过文件 ${entry.name}: 缺少 rules 数组`);
                continue;
              }

              for (const rule of ruleLib.rules) {
                if (rule && rule.id && !this.rules.some(r => r.id === rule.id)) {
                  this.rules.push(rule);
                }
              }
            } catch (error) {
              console.error(`加载规则文件失败 ${fullPath}: ${error}`);
            }
          }
        }
      };

      loadRecursive(rulesDir);
      this.indexRules();
    } catch (error) {
      console.error(`加载规则目录失败: ${error}`);
    }
  }

  /**
   * 从单个 JSON 文件加载规则
   */
  public loadRulesFromFile(filePath: string): void {
    try {
      const fs = require('fs');

      if (!fs.existsSync(filePath)) {
        throw new Error(`规则文件不存在: ${filePath}`);
      }

      const content = fs.readFileSync(filePath, 'utf-8');
      const ruleLib: any = JSON.parse(content);

      for (const rule of ruleLib.rules) {
        if (!this.rules.some(r => r.id === rule.id)) {
          this.rules.push(rule);
        }
      }

      this.indexRules();
    } catch (error) {
      throw new Error(`加载规则文件失败 ${filePath}: ${error}`);
    }
  }

  /**
   * 为规则建立索引
   */
  private indexRules(): void {
    this.rulesByCategory = {};
    this.rulesByApplicableTo = {};
    this.rulesByViolationType = {};

    for (const rule of this.rules) {
      if (!this.rulesByCategory[rule.category]) {
        this.rulesByCategory[rule.category] = [];
      }
      this.rulesByCategory[rule.category].push(rule);

      for (const applicableType of rule.applicableTo) {
        if (!this.rulesByApplicableTo[applicableType]) {
          this.rulesByApplicableTo[applicableType] = [];
        }
        this.rulesByApplicableTo[applicableType].push(rule);
      }

      if (!this.rulesByViolationType[rule.violationType]) {
        this.rulesByViolationType[rule.violationType] = [];
      }
      this.rulesByViolationType[rule.violationType].push(rule);
    }
  }

  /**
   * 获取所有规则
   */
  public getAllRules(): Rule[] {
    return this.rules;
  }

  /**
   * 按类别获取规则
   */
  public getRulesByCategory(category: string): Rule[] {
    return this.rulesByCategory[category] || [];
  }

  /**
   * 按适用类型获取规则
   */
  public getRulesByApplicableTo(applicableTo: string): Rule[] {
    return this.rulesByApplicableTo[applicableTo] || [];
  }

  /**
   * 按违规类型获取规则
   */
  public getRulesByViolationType(violationType: string): Rule[] {
    return this.rulesByViolationType[violationType] || [];
  }

  /**
   * 获取规则数量
   */
  public getRuleCount(): number {
    return this.rules.length;
  }

  /**
   * 匹配单个规则
   */
  public matchRule(
    order: Order,
    rule: Rule
  ): { matched: boolean; reason: string; scoreOffset: number } {
    // 检查规则是否适用于该医嘱类型
    const applicable = rule.applicableTo;
    if (
      !applicable.includes('all') &&
      !applicable.includes(order.orderType) &&
      !applicable.includes(order.itemName)
    ) {
      return { matched: false, reason: '不适用于该医嘱类型', scoreOffset: 0 };
    }

    let scoreOffset = 0;
    const reasons: string[] = [];

    // 检查不_allowed_if 条件
    if (rule.condition.notAllowedIf) {
      const notAllowed = rule.condition.notAllowedIf;

      if (notAllowed.diagnosis) {
        for (const diagnosis of notAllowed.diagnosis) {
          if (order.itemName.toLowerCase().includes(diagnosis.toLowerCase())) {
            reasons.push(`医嘱项目与禁止诊断相关: ${diagnosis}`);
            scoreOffset += 30;
          }
        }
      }

      if (
        notAllowed.setting &&
        notAllowed.setting.includes('outpatient') &&
        order.orderType === 'medication'
      ) {
        reasons.push('门诊患者使用受限项目');
        scoreOffset += 15;
      }
    }

    const matched = reasons.length > 0;

    return {
      matched,
      reason: reasons.join('; '),
      scoreOffset,
    };
  }

  /**
   * 计算拒付风险评分
   */
  public calculateRiskScore(matches: RuleMatchResult[]): number {
    if (matches.length === 0) {
      return 0;
    }

    const baseScore = Math.min(matches.length * 15, 50);

    let levelWeight = 0;
    for (const match of matches) {
      switch (match.rule.riskLevel) {
        case 'high':
          levelWeight += 30;
          break;
        case 'medium':
          levelWeight += 15;
          break;
        case 'low':
          levelWeight += 5;
          break;
      }
    }

    const totalScore = baseScore + levelWeight;
    return Math.min(totalScore, 100);
  }

  /**
   * 确定风险等级
   */
  public determineRiskLevel(riskScore: number): RiskLevel {
    const thresholdMedium = this.config.riskThresholdMedium ?? 31;
    const thresholdHigh = this.config.riskThresholdHigh ?? 61;
    if (riskScore < thresholdMedium) {
      return 'low';
    } else if (riskScore < thresholdHigh) {
      return 'medium';
    } else {
      return 'high';
    }
  }

  /**
   * 分析单个医嘱
   */
  public analyzeOrder(order: Order): any {
    const matchedRules: RuleMatchResult[] = [];

    for (const rule of this.rules) {
      const matchResult = this.matchRule(order, rule);
      if (matchResult.matched) {
        matchedRules.push({
          rule,
          matchedCondition: matchResult.reason,
          explanation: rule.explanation,
          suggestedAction: rule.suggestion,
          riskScore: matchResult.scoreOffset,
        });
      }
    }

    const riskScore = this.calculateRiskScore(matchedRules);
    const riskLevel = this.determineRiskLevel(riskScore);

    return {
      order,
      matchedRules,
      riskScore,
      riskLevel,
    };
  }

  /**
   * 批量分析医嘱
   */
  public analyzeOrders(orders: Order[]): any[] {
    return orders.map(order => this.analyzeOrder(order));
  }

  /**
   * 搜索规则
   */
  public searchRules(keyword: string): Rule[] {
    const keywordLower = keyword.toLowerCase();
    return this.rules.filter(
      rule =>
        rule.name.toLowerCase().includes(keywordLower) ||
        rule.ruleCode.toLowerCase().includes(keywordLower) ||
        rule.description.toLowerCase().includes(keywordLower) ||
        rule.violationType.toLowerCase().includes(keywordLower)
    );
  }

  /**
   * 获取规则统计信息
   */
  public getRuleStats(): {
    total: number;
    byCategory: Record<string, number>;
    byRiskLevel: Record<string, number>;
    byViolationType: Record<string, number>;
  } {
    const byCategory: Record<string, number> = {};
    const byRiskLevel: Record<string, number> = {};
    const byViolationType: Record<string, number> = {};

    for (const rule of this.rules) {
      byCategory[rule.category] = (byCategory[rule.category] || 0) + 1;
      byRiskLevel[rule.riskLevel] = (byRiskLevel[rule.riskLevel] || 0) + 1;
      byViolationType[rule.violationType] = (byViolationType[rule.violationType] || 0) + 1;
    }

    return {
      total: this.rules.length,
      byCategory,
      byRiskLevel,
      byViolationType,
    };
  }
}

/**
 * 创建规则引擎实例
 */
export function createRuleEngine(config: RuleEngineConfig = {}): RuleEngine {
  return new RuleEngine(config);
}

// Re-export types for convenience - needs to be type only since we used import type
export type {
  Order,
  Rule,
  RuleCondition,
  RiskLevel,
  RuleMatchResult,
  RuleLibrary,
  RuleMetadata,
  OrderAnalysisResult,
  RuleEngineConfig,
  AnalysisSummary,
  ReportFormat,
} from '../types/order';
