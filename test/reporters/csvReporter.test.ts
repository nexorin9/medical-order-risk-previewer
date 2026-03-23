import { describe, it, expect, beforeEach } from '@jest/globals';
import { CsvReporter } from '../../src/cli/reporters/csvReporter';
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
        orderType: 'check',
        itemCode: 'CHK001',
        itemName: '无指征检查',
        dose: '',
        frequency: '',
        route: '',
        startDate: '2026-03-24',
        endDate: '',
        creator: 'DrSmith',
        createTime: '2026-03-24T10:05:00',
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
        id: 'order-003',
        patientId: 'PID003',
        orderId: 'ORD003',
        orderType: 'material',
        itemCode: 'MAT001',
        itemName: '高值耗材',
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

describe('CsvReporter', () => {
  let reporter: CsvReporter;

  beforeEach(() => {
    reporter = new CsvReporter();
  });

  describe('generate', () => {
    it('应该生成有效的 CSV 字符串', () => {
      const results = createMockResults();
      const summary: AnalysisSummary = {
        totalOrders: results.length,
        highRiskCount: 1,
        mediumRiskCount: 1,
        lowRiskCount: 1,
        averageRiskScore: 53.33,
        rulesMatchedCount: 3,
      };

      const csvContent = reporter.generate(results, summary);

      // 验证包含表头
      expect(csvContent).toContain('医嘱ID,患者ID,项目名称,项目类型,风险评分,风险等级,匹配规则数,违规类型');
      expect(csvContent).toContain('order-003'); // 高风险医嘱
      expect(csvContent).toContain('order-002'); // 中风险医嘱
      expect(csvContent).toContain('order-001'); // 低风险医嘱
    });

    it('应该包含汇总统计部分', () => {
      const results = createMockResults();
      const summary: AnalysisSummary = {
        totalOrders: results.length,
        highRiskCount: 1,
        mediumRiskCount: 1,
        lowRiskCount: 1,
        averageRiskScore: 53.33,
        rulesMatchedCount: 3,
      };

      const csvContent = reporter.generate(results, summary);

      expect(csvContent).toContain('摘要信息');
      expect(csvContent).toContain('总医嘱数,3');
      expect(csvContent).toContain('高风险数,1');
      expect(csvContent).toContain('中风险数,1');
      expect(csvContent).toContain('低风险数,1');
    });

    it('应该正确包含所有医嘱数据', () => {
      const results = createMockResults();
      const summary: AnalysisSummary = {
        totalOrders: results.length,
        highRiskCount: 0,
        mediumRiskCount: 0,
        lowRiskCount: 0,
        averageRiskScore: 0,
        rulesMatchedCount: 0,
      };

      const csvContent = reporter.generate(results, summary);

      expect(csvContent).toContain('高值耗材');
      expect(csvContent).toContain('无指征检查');
      expect(csvContent).toContain('头孢曲松钠注射液');
    });
  });

  describe('toString', () => {
    it('应该返回与 generate 相同的 CSV 字符串', () => {
      const results = createMockResults();
      const summary: AnalysisSummary = {
        totalOrders: results.length,
        highRiskCount: 0,
        mediumRiskCount: 0,
        lowRiskCount: 0,
        averageRiskScore: 0,
        rulesMatchedCount: 0,
      };

      const generated = reporter.generate(results, summary);
      const toStringResult = reporter.toString(results, summary);

      expect(toStringResult).toBe(generated);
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
      const outputPath = './test-output/report.csv';

      reporter.writeToFile(results, summary, outputPath);

      // 验证文件存在
      expect(require('fs').existsSync(outputPath)).toBe(true);

      // 清理
      require('fs').unlinkSync(outputPath);
    });
  });
});
