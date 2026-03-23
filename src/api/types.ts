import { Order, Rule, OrderAnalysisResult } from '../types/order';

/**
 * API 请求/响应类型定义
 */

/**
 * 健康检查响应
 */
export interface HealthResponse {
  status: 'ok';
  timestamp: string;
  version: string;
}

/**
 * 分析请求
 */
export interface AnalyzeRequest {
  orders: Order[];
  includeControls?: boolean;
  riskOnly?: boolean;
}

/**
 * 分析响应
 */
export interface AnalyzeResponse {
  success: boolean;
  data: {
    summary: AnalysisSummary;
    highRiskOrders: OrderAnalysisResult[];
    allOrders: OrderAnalysisResult[];
    riskScores: number[];
  };
}

/**
 * 分析摘要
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
 * 规则列表响应
 */
export interface RulesResponse {
  success: boolean;
  data: {
    rules: Rule[];
    categories: string[];
    total: number;
  };
}

/**
 * 规则详情响应
 */
export interface RuleDetailResponse {
  success: boolean;
  data: Rule;
}

/**
 * 分页参数
 */
export interface PaginationOptions {
  page: number;
  pageSize: number;
  search?: string;
  category?: string;
}

/**
 * 任务状态
 */
export interface JobStatus {
  id: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  result?: any;
  error?: string;
  createdAt: string;
  updatedAt: string;
}
