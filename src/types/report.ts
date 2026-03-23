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
