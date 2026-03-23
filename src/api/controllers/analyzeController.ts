import { Router, Request, Response } from 'express';
import { asyncHandler } from '../middleware/error-handler';

import { createAnalyzer, type Rule } from '../../engine';
import { AnalyzeRequest, AnalyzeResponse, HealthResponse } from '../types';

const router = Router();

/**
 * 健康检查
 */
router.get('/health', (req: Request, res: Response<HealthResponse>) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
  });
});

/**
 * 分析医嘱
 */
router.post(
  '/analyze',
  asyncHandler(async (req: Request, res: Response<AnalyzeResponse>) => {
    const { orders, includeControls, riskOnly } = req.body as AnalyzeRequest;

    if (!orders || !Array.isArray(orders)) {
      return res.status(400).json({
        success: false,
        data: {
          summary: {
            totalOrders: 0,
            highRiskCount: 0,
            mediumRiskCount: 0,
            lowRiskCount: 0,
            averageRiskScore: 0,
            rulesMatchedCount: 0,
          },
          highRiskOrders: [],
          allOrders: [],
          riskScores: [],
        },
      });
    }

    // 创建分析器
    const analyzer = createAnalyzer();

    // 分析医嘱
    const results = analyzer.analyzeOrders(orders);

    // 过滤结果
    let filteredResults = results;
    if (riskOnly) {
      filteredResults = analyzer.getHighRiskOrders(results);
    }

    // 生成摘要
    const summary = analyzer.getSummary(results);

    res.json({
      success: true,
      data: {
        summary,
        highRiskOrders: analyzer.getHighRiskOrders(filteredResults),
        allOrders: filteredResults,
        riskScores: results.map((r: any) => r.riskScore),
      },
    });
  })
);

/**
 * 获取规则列表
 */
router.get('/rules', (req: Request, res: Response) => {
  const { category, search } = req.query as { category?: string; search?: string };

  const analyzer = createAnalyzer();
  const ruleEngine = analyzer.getRuleEngine();
  const rules = ruleEngine.getAllRules();

  // 过滤规则
  let filteredRules = rules;
  if (category) {
    filteredRules = ruleEngine.getRulesByCategory(category);
  }
  if (search) {
    const keyword = search;
    filteredRules = ruleEngine.searchRules(keyword);
  }

  // 获取分类列表
  const categories = [...new Set((rules).map(r => r.category))];

  res.json({
    success: true,
    data: {
      rules: filteredRules,
      categories,
      total: rules.length,
    },
  });
});

/**
 * 获取规则详情
 */
router.get('/rules/:id', (req: Request, res: Response) => {
  const { id } = req.params;

  const analyzer = createAnalyzer();
  const ruleEngine = analyzer.getRuleEngine();
  const rules = ruleEngine.getAllRules();
  const rule = (rules).find(r => r.id === id);

  if (!rule) {
    return res.status(404).json({
      success: false,
      data: null,
    });
  }

  res.json({
    success: true,
    data: rule,
  });
});

export default router;
