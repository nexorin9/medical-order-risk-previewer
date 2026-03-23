/**
 * 规则引擎单元测试
 */

import { createRuleEngine, RuleEngine, Rule, RiskLevel } from '../../src/engine/rule-engine';
import { Order } from '../../src/types/order';

describe('RuleEngine', () => {
  let ruleEngine: RuleEngine;

  beforeEach(() => {
    ruleEngine = createRuleEngine();
  });

  describe('createRuleEngine', () => {
    it('应该创建 RuleEngine 实例', () => {
      expect(ruleEngine).toBeInstanceOf(RuleEngine);
    });
  });

  describe('getRuleCount', () => {
    it('应该至少有一些规则', () => {
      const count = ruleEngine.getRuleCount();
      expect(count).toBeGreaterThan(0);
    });
  });

  describe('getRuleStats', () => {
    it('应该返回规则统计信息', () => {
      const stats = ruleEngine.getRuleStats();

      expect(stats).toHaveProperty('total');
      expect(stats).toHaveProperty('byCategory');
      expect(stats).toHaveProperty('byRiskLevel');
      expect(stats).toHaveProperty('byViolationType');
      expect(stats.total).toBeGreaterThan(0);
    });
  });

  describe('searchRules', () => {
    it('应该搜索规则名称', () => {
      const results = ruleEngine.searchRules('抗生素');

      expect(Array.isArray(results)).toBe(true);
      expect(results.length).toBeGreaterThanOrEqual(0);
    });

    it('应该不区分大小写搜索', () => {
      const results1 = ruleEngine.searchRules('antibiotic');
      const results2 = ruleEngine.searchRules('ANTIBIOTIC');

      expect(results1.length).toBe(results2.length);
    });

    it('应该搜索规则代码', () => {
      const results = ruleEngine.searchRules('DRG');
      expect(Array.isArray(results)).toBe(true);
    });
  });

  describe('getRulesByCategory', () => {
    it('应该按类别获取规则', () => {
      const rules = ruleEngine.getRulesByCategory('drugs');

      expect(Array.isArray(rules)).toBe(true);
    });

    it('应该返回空数组当类别不存在时', () => {
      const rules = ruleEngine.getRulesByCategory('nonexistent');

      expect(rules).toEqual([]);
    });
  });

  describe('getRulesByViolationType', () => {
    it('应该按违规类型获取规则', () => {
      const rules = ruleEngine.getRulesByViolationType('inappropriate_drug');

      expect(Array.isArray(rules)).toBe(true);
    });
  });

  describe('analyzeOrder', () => {
    const sampleOrder: Order = {
      id: 'order-001',
      patientId: 'patient-001',
      orderId: 'Rx001',
      orderType: 'medication' as const,
      itemCode: 'AB001',
      itemName: '抗生素输液',
      dose: '1g',
      frequency: '每日两次',
      route: '静脉滴注',
      startDate: '2026-03-24',
      endDate: '2026-03-27',
      creator: 'doctor-001',
      createTime: '2026-03-24T10:00:00',
    };

    it('应该返回分析结果', () => {
      const result = ruleEngine.analyzeOrder(sampleOrder);

      expect(result).toHaveProperty('order');
      expect(result).toHaveProperty('matchedRules');
      expect(result).toHaveProperty('riskScore');
      expect(result).toHaveProperty('riskLevel');

      expect(result.order).toEqual(sampleOrder);
      expect(typeof result.riskScore).toBe('number');
      expect(['low', 'medium', 'high'] as RiskLevel[]).toContain(result.riskLevel);
    });

    it('应该匹配适用的规则', () => {
      const result = ruleEngine.analyzeOrder(sampleOrder);

      expect(Array.isArray(result.matchedRules)).toBe(true);
    });

    it('风险评分应该在 0-100 范围内', () => {
      const result = ruleEngine.analyzeOrder(sampleOrder);

      expect(result.riskScore).toBeGreaterThanOrEqual(0);
      expect(result.riskScore).toBeLessThanOrEqual(100);
    });
  });

  describe('analyzeOrders', () => {
    const orders: Order[] = [
      {
        id: 'order-001',
        patientId: 'patient-001',
        orderId: 'Rx001',
        orderType: 'medication' as const,
        itemCode: 'AB001',
        itemName: '抗生素输液',
        dose: '1g',
        frequency: '每日两次',
        route: '静脉滴注',
        startDate: '2026-03-24',
        endDate: '2026-03-27',
        creator: 'doctor-001',
        createTime: '2026-03-24T10:00:00',
      },
      {
        id: 'order-002',
        patientId: 'patient-001',
        orderId: 'Rx002',
        orderType: 'check' as const,
        itemCode: 'C001',
        itemName: '血常规检查',
        dose: '',
        frequency: '',
        route: '',
        startDate: '2026-03-24',
        endDate: '2026-03-24',
        creator: 'doctor-001',
        createTime: '2026-03-24T10:05:00',
      },
    ];

    it('应该批量分析医嘱', () => {
      const results = ruleEngine.analyzeOrders(orders);

      expect(results).toHaveLength(2);
      expect(results[0]).toHaveProperty('order');
      expect(results[1]).toHaveProperty('order');
    });

    it('应该为每个医嘱生成分析结果', () => {
      const results = ruleEngine.analyzeOrders(orders);

      results.forEach((result, index) => {
        expect(result.order).toEqual(orders[index]);
        expect(typeof result.riskScore).toBe('number');
        expect(['low', 'medium', 'high'] as RiskLevel[]).toContain(result.riskLevel);
      });
    });
  });

  describe('determineRiskLevel', () => {
    it('应该根据评分确定风险等级', () => {
      expect(ruleEngine.determineRiskLevel(0)).toBe('low');
      expect(ruleEngine.determineRiskLevel(30)).toBe('low');
      expect(ruleEngine.determineRiskLevel(31)).toBe('medium');
      expect(ruleEngine.determineRiskLevel(60)).toBe('medium');
      expect(ruleEngine.determineRiskLevel(61)).toBe('high');
      expect(ruleEngine.determineRiskLevel(100)).toBe('high');
    });
  });
});
