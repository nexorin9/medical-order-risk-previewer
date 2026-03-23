import { Router, Request, Response } from 'express';
import { asyncHandler } from '../middleware/error-handler';

import { createAnalyzer, type Rule } from '../../engine';
import { RulesResponse, RuleDetailResponse, PaginationOptions } from '../types';

const router = Router();

/**
 * 获取规则列表（带分页和搜索）
 */
router.get(
  '/',
  asyncHandler(async (req: Request, res: Response<RulesResponse>) => {
    // 简化查询参数处理
    const query = req.query as Record<string, string | number | string[] | undefined>;
    const page = parseInt(String(query.page || '1'));
    const pageSize = parseInt(String(query.pageSize || '20'));
    const search = query.search;
    const category = query.category;

    const analyzer = createAnalyzer();
    const ruleEngine = analyzer.getRuleEngine();
    let rules = ruleEngine.getAllRules();

    // 按分类过滤
    if (category) {
      rules = ruleEngine.getRulesByCategory(category as string);
    }

    // 搜索
    if (search) {
      rules = ruleEngine.searchRules(search as string);
    }

    // 分页
    const pageNum = page || 1;
    const ps = pageSize || 20;
    const total = rules.length;
    const startIndex = (pageNum - 1) * ps;
    const paginatedRules = rules.slice(startIndex, startIndex + ps);

    // 获取分类列表
    const categories = [...new Set((ruleEngine.getAllRules()).map(r => r.category))];

    res.json({
      success: true,
      data: {
        rules: paginatedRules,
        categories,
        total,
      },
    });
  })
);

/**
 * 获取规则详情
 */
router.get(
  '/:id',
  asyncHandler(async (req: Request, res: Response<RuleDetailResponse>) => {
    const { id } = req.params;

    const analyzer = createAnalyzer();
    const ruleEngine = analyzer.getRuleEngine();
    const rules = ruleEngine.getAllRules();
    // 获取 Rule 类型信息
    type RuleType = typeof rule;

    const rule = rules.find((r: any) => r.id === id);

    if (!rule) {
      return res.status(404).json({
        success: false,
        data: null as unknown as Rule,
      });
    }

    res.json({
      success: true,
      data: rule,
    });
  })
);

/**
 * 获取规则分类列表
 */
router.get('/categories', (req: Request, res: Response<RulesResponse>) => {
  const analyzer = createAnalyzer();
  const ruleEngine = analyzer.getRuleEngine();
  const rules = ruleEngine.getAllRules();
  const categories = [...new Set((rules).map((r: Rule) => r.category))].sort();

  res.json({
    success: true,
    data: {
      rules: [],
      categories,
      total: 0,
    },
  });
});

export default router;
