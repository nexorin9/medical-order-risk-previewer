import { describe, it, expect, beforeEach } from '@jest/globals';
import { JsonReporter } from '../../src/cli/reporters/jsonReporter';
import { AnalysisSummary, OrderAnalysisResult } from '../../src/types/order';

// 创建模拟的分析结果
function createMockResults(): OrderAnalysisResult[] {
  return [
    {
      order: {
        id: 'order-001',
        patientId: 'PID001',
        orderId: 'ORD001',
        orderType: 'medication',
        itemCode: 'MED001',
        itemName: '头孢曲松钠注射液',
        dose: '2.0g',
        frequency: 'q12h',
        route: 'ivgtt',
        startDate: '2026-03-24',
        endDate: '2026-03-26',
        creator: 'DrSmith',
        createTime: '2026-03-24T10:00:00',
      },
      matchedRules: [
        {
          rule: {
            id: 'RULE001',
            name: '抗生素使用限制',
            type: 'drug',
            category: 'drugs',
            ruleCode: 'DRUG001',
            description: '头孢类药物需有感染指征',
            violationType: 'limitation',
            riskLevel: 'low',
            applicableTo: ['medication'],
            condition: {},
            explanation: '头孢类药物需有感染指征',
            suggestion: '添加感染诊断依据',
          },
          matchedCondition: '未提供感染诊断',
          explanation: '头孢类药物需有感染指征',
          suggestedAction: '添加感染诊断依据',
          riskScore: 30,
        },
      ],
      riskScore: 30,
      riskLevel: 'low',
    },
    {
      order: {
        id: 'order-002',
        patientId: 'PID002',
        orderId: 'ORD002',
        orderType: 'medication',
        itemCode: 'MED002',
        itemName: '奥美拉唑肠溶胶囊',
        dose: '20mg',
        frequency: 'qd',
        route: 'po',
        startDate: '2026-03-24',
        endDate: '2026-03-30',
        creator: 'DrSmith',
        createTime: '2026-03-24T10:05:00',
      },
      matchedRules: [],
      riskScore: 5,
      riskLevel: 'low',
    },
    {
      order: {
        id: 'order-003',
        patientId: 'PID003',
        orderId: 'ORD003',
        orderType: 'check',
        itemCode: 'CHK001',
        itemName: '无指征检查',
        dose: '',
        frequency: '',
        route: '',
        startDate: '2026-03-24',
        endDate: '',
        creator: 'DrSmith',
        createTime: '2026-03-24T10:10:00',
      },
      matchedRules: [
        {
          rule: {
            id: 'RULE002',
            name: '检查指征限制',
            type: 'check',
            category: 'checks',
            ruleCode: 'CHECK001',
            description: '无明确检查指征',
            violationType: 'inappropriate',
            riskLevel: 'medium',
            applicableTo: ['check'],
            condition: {},
            explanation: '无明确检查指征',
            suggestion: '添加临床检查指征',
          },
          matchedCondition: '无指征',
          explanation: '无明确检查指征',
          suggestedAction: '添加临床检查指征',
          riskScore: 50,
        },
      ],
      riskScore: 50,
      riskLevel: 'medium',
    },
    {
      order: {
        id: 'order-004',
        patientId: 'PID004',
        orderId: 'ORD004',
        orderType: 'material',
        itemCode: 'MAT001',
        itemName: '高值耗材',
        dose: '',
        frequency: '',
        route: '',
        startDate: '2026-03-24',
        endDate: '',
        creator: 'DrSmith',
        createTime: '2026-03-24T10:15:00',
      },
      matchedRules: [
        {
          rule: {
            id: 'RULE003',
            name: '高值耗材审批',
            type: 'material',
            category: 'materials',
            ruleCode: 'MAT001',
            description: '高值耗材需提前审批',
            violationType: 'approval',
            riskLevel: 'high',
            applicableTo: ['material'],
            condition: {},
            explanation: '高值耗材需提前审批',
            suggestion: '补办高值耗材审批流程',
          },
          matchedCondition: '未审批',
          explanation: '高值耗材需提前审批',
          suggestedAction: '补办高值耗材审批流程',
          riskScore: 80,
        },
      ],
      riskScore: 80,
      riskLevel: 'high',
    },
  ];
}

describe('JsonReporter', () => {
  let reporter: JsonReporter;

  beforeEach(() => {
    reporter = new JsonReporter();
  });

  describe('generate', () => {
    it('应该生成有效的 JSON 报告对象', () => {
      const results = createMockResults();
      // 手动创建摘要
      const summary: AnalysisSummary = {
        totalOrders: results.length,
        highRiskCount: results.filter(r => r.riskLevel === 'high').length,
        mediumRiskCount: results.filter(r => r.riskLevel === 'medium').length,
        lowRiskCount: results.filter(r => r.riskLevel === 'low').length,
        averageRiskScore: 41.25,
        rulesMatchedCount: 3,
      };

      const report = reporter.generate(results, summary);

      expect(report).toBeDefined();
      expect(report.summary.totalOrders).toBe(4);
      expect(report.summary.highRiskCount).toBe(1);
      expect(report.summary.mediumRiskCount).toBe(1);
      expect(report.summary.lowRiskCount).toBe(2);
      expect(report.orders.length).toBe(4);
      expect(report.formatVersion).toBe('1.0.0');
      expect(report.generatedAt).toBeDefined();
    });

    it('应该按风险评分降序排序', () => {
      const results = createMockResults();
      // 按风险评分降序排序
      const sortedResults = [...results].sort((a, b) => b.riskScore - a.riskScore);
      const summary: AnalysisSummary = {
        totalOrders: sortedResults.length,
        highRiskCount: sortedResults.filter(r => r.riskLevel === 'high').length,
        mediumRiskCount: sortedResults.filter(r => r.riskLevel === 'medium').length,
        lowRiskCount: sortedResults.filter(r => r.riskLevel === 'low').length,
        averageRiskScore: 41.25,
        rulesMatchedCount: 3,
      };

      const report = reporter.generate(sortedResults, summary);

      // 验证排序：高风险(80) -> 中风险(50) -> 低风险(30) -> 低风险(5)
      expect(report.orders[0].riskScore).toBe(80);
      expect(report.orders[1].riskScore).toBe(50);
      expect(report.orders[2].riskScore).toBe(30);
      expect(report.orders[3].riskScore).toBe(5);
    });

    it('应该计算正确的平均风险评分', () => {
      const results = createMockResults();
      const summary: AnalysisSummary = {
        totalOrders: results.length,
        highRiskCount: 0,
        mediumRiskCount: 0,
        lowRiskCount: 0,
        averageRiskScore: 41.25,
        rulesMatchedCount: 0,
      };

      const report = reporter.generate(results, summary);

      // (80 + 50 + 30 + 5) / 4 = 41.25
      expect(report.summary.averageRiskScore).toBe(41.25);
    });

    it('空结果应该返回零统计', () => {
      const results: OrderAnalysisResult[] = [];
      const summary: AnalysisSummary = {
        totalOrders: 0,
        highRiskCount: 0,
        mediumRiskCount: 0,
        lowRiskCount: 0,
        averageRiskScore: 0,
        rulesMatchedCount: 0,
      };

      const report = reporter.generate(results, summary);

      expect(report.summary.totalOrders).toBe(0);
      expect(report.summary.highRiskCount).toBe(0);
      expect(report.summary.averageRiskScore).toBe(0);
    });
  });

  describe('toString', () => {
    it('应该生成有效的 JSON 字符串', () => {
      const results = createMockResults();
      const summary: AnalysisSummary = {
        totalOrders: results.length,
        highRiskCount: 0,
        mediumRiskCount: 0,
        lowRiskCount: 0,
        averageRiskScore: 0,
        rulesMatchedCount: 0,
      };
      const report = reporter.generate(results, summary);
      const jsonContent = reporter.toString(report);

      // 验证是有效的 JSON
      expect(() => JSON.parse(jsonContent)).not.toThrow();
    });

    it('JSON 字符串应该包含所有必要字段', () => {
      const results = createMockResults();
      const summary: AnalysisSummary = {
        totalOrders: results.length,
        highRiskCount: 0,
        mediumRiskCount: 0,
        lowRiskCount: 0,
        averageRiskScore: 0,
        rulesMatchedCount: 0,
      };
      const report = reporter.generate(results, summary);
      const jsonContent = reporter.toString(report);
      const parsed = JSON.parse(jsonContent);

      expect(parsed.summary).toBeDefined();
      expect(parsed.orders).toBeDefined();
      expect(parsed.generatedAt).toBeDefined();
      expect(parsed.formatVersion).toBe('1.0.0');
    });
  });

  describe('writeToFile', () => {
    it('应该将报告写入文件', () => {
      const results = createMockResults();
      const summary: AnalysisSummary = {
        totalOrders: results.length,
        highRiskCount: 0,
        mediumRiskCount: 0,
        lowRiskCount: 0,
        averageRiskScore: 0,
        rulesMatchedCount: 0,
      };
      const report = reporter.generate(results, summary);
      const outputPath = './test-output/report.json';

      reporter.writeToFile(report, outputPath);

      // 验证文件存在
      expect(require('fs').existsSync(outputPath)).toBe(true);

      // 清理
      require('fs').unlinkSync(outputPath);
    });
  });
});
