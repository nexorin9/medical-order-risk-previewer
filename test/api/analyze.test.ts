/**
 * API 分析控制器单元测试
 */

import { describe, it, expect, beforeEach } from '@jest/globals';
import { createAnalyzer, type Analyzer } from '../../src/engine';
import type { Order } from '../../src/types';

// 模拟医嘱数据
function createMockOrders(): Order[] {
  return [
    {
      id: 'order1',
      patientId: 'patient1',
      orderId: 'ord-001',
      orderType: 'medication',
      itemCode: 'AB001',
      itemName: '抗生素输液',
      dose: '1g',
      frequency: '每日两次',
      route: '静脉注射',
      startDate: '2024-01-01',
      endDate: '2024-01-05',
      creator: 'doctor1',
      createTime: '2024-01-01',
    },
    {
      id: 'order2',
      patientId: 'patient2',
      orderId: 'ord-002',
      orderType: 'check',
      itemCode: 'CK001',
      itemName: '血常规检查',
      dose: '',
      frequency: '',
      route: '',
      startDate: '2024-01-01',
      endDate: '',
      creator: 'doctor2',
      createTime: '2024-01-01',
    },
  ];
}

describe('Analyze Controller', () => {
  describe('createAnalyzer', () => {
    it('应该创建分析器实例', () => {
      const analyzer = createAnalyzer();
      expect(analyzer).toBeDefined();
    });

    it('应该分析医嘱并返回结果', () => {
      const analyzer = createAnalyzer();
      const orders = createMockOrders();
      const results = analyzer.analyzeOrders(orders);

      expect(Array.isArray(results)).toBe(true);
      expect(results.length).toBe(2);
      expect(results[0]).toHaveProperty('order');
      expect(results[0]).toHaveProperty('matchedRules');
      expect(results[0]).toHaveProperty('riskScore');
      expect(results[0]).toHaveProperty('riskLevel');
    });

    it('应该返回分析器摘要', () => {
      const analyzer = createAnalyzer();
      const orders = createMockOrders();
      const results = analyzer.analyzeOrders(orders);
      const summary = analyzer.getSummary(results);

      expect(summary).toBeDefined();
      expect(summary.totalOrders).toBe(2);
      expect(typeof summary.averageRiskScore).toBe('number');
    });
  });

  describe('Analyzer methods', () => {
    let analyzer: Analyzer;

    beforeEach(() => {
      analyzer = createAnalyzer();
    });

    it('应该过滤高风险医嘱', () => {
      const orders = createMockOrders();
      const results = analyzer.analyzeOrders(orders);
      const highRisk = analyzer.getHighRiskOrders(results);

      expect(Array.isArray(highRisk)).toBe(true);
    });

    it('应该返回规则引擎实例', () => {
      const ruleEngine = analyzer.getRuleEngine();
      expect(ruleEngine).toBeDefined();
      expect(ruleEngine.getRuleCount()).toBeGreaterThan(0);
    });

    it('应该分析单个医嘱', () => {
      const orders = createMockOrders();
      const result = analyzer.analyzeOrder(orders[0]);

      expect(result).toBeDefined();
      expect(result.order.itemName).toBe('抗生素输液');
    });
  });
});
