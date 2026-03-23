/**
 * 医嘱类型
 */
export type OrderType = 'medication' | 'check' | 'material' | 'other';

/**
 * 风险等级
 */
export type RiskLevel = 'low' | 'medium' | 'high';

/**
 * 医嘱对象
 */
export interface Order {
  id: string;
  patientId: string;
  orderId: string;
  orderType: OrderType;
  itemCode: string;
  itemName: string;
  dose: string;
  frequency: string;
  route: string;
  startDate: string;
  endDate: string;
  creator: string;
  createTime: string;
  price?: number;
  quantity?: number;
  unit?: string;
  deptName?: string;
  doctorName?: string;
}

/**
 * 规则条件定义
 */
export interface RuleCondition {
  requires?: {
    labTests?: string[];
    documentation?: string[];
    labValues?: Record<string, { min: number; max: number }>;
    [key: string]: any;
  };
  notAllowedIf?: {
    diagnosis?: string[];
    setting?: string[];
    severity?: string[];
    [key: string]: any;
  };
  allowedProcedures?: string[];
  maxDays?: {
    outpatient?: number;
    chronic_disease?: number;
    emergency?: number;
    [key: string]: any;
  };
  timing?: {
    start?: string;
    duration?: string;
    [key: string]: any;
  };
  maxCount?: {
    common?: number;
    severe_infection?: number;
    [key: string]: any;
  };
  minDays?: number;
  annualLimit?: {
    amount?: number;
    [key: string]: any;
  };
  requiredFields?: string[];
  levelRestriction?: string[];
  indication?: string[];
  [key: string]: any;
}

/**
 * 医保拒付规则
 */
export interface Rule {
  id: string;
  name: string;
  type: string;
  category: string;
  ruleCode: string;
  description: string;
  violationType: string;
  riskLevel: RiskLevel;
  applicableTo: string[];
  condition: RuleCondition;
  explanation: string;
  suggestion: string;
  references?: string[];
}

/**
 * 规则库元数据
 */
export interface RuleMetadata {
  version: string;
  lastUpdated: string;
  category: string;
  description: string;
}

/**
 * 规则库
 */
export interface RuleLibrary {
  version: string;
  lastUpdated: string;
  category: string;
  description: string;
  rules: Rule[];
}

/**
 * 规则匹配结果
 */
export interface RuleMatchResult {
  rule: Rule;
  matchedCondition: string;
  explanation: string;
  suggestedAction: string;
  riskScore: number;
}

/**
 * 医嘱分析结果
 */
export interface OrderAnalysisResult {
  order: Order;
  matchedRules: RuleMatchResult[];
  riskScore: number;
  riskLevel: RiskLevel;
}

/**
 * 规则引擎配置
 */
export interface RuleEngineConfig {
  rulesDirectory?: string;
  riskThresholdMedium?: number;
  riskThresholdHigh?: number;
}

/**
 * 汇总统计
 */
export interface AnalysisSummary {
  totalOrders: number;
  highRiskCount: number;
  mediumRiskCount: number;
  lowRiskCount: number;
  averageRiskScore: number;
  rulesMatchedCount: number;
}

/**
 * 报告格式
 */
export type ReportFormat = 'json' | 'csv' | 'text';
