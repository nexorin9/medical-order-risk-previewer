import { describe, it, expect, beforeEach } from '@jest/globals';
import { TextReporter } from '../../src/cli/reporters/textReporter';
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

describe('TextReporter', () => {
  let reporter: TextReporter;

  beforeEach(() => {
    reporter = new TextReporter();
  });

  describe('generate', () => {
    it('应该生成有效的 Markdown 字符串', () => {
      const results = createMockResults();
      const summary: AnalysisSummary = {
        totalOrders: results.length,
        highRiskCount: 1,
        mediumRiskCount: 1,
        lowRiskCount: 1,
        averageRiskScore: 53.33,
        rulesMatchedCount: 3,
      };

      const markdownContent = reporter.generate(results, summary);

      // 验证包含标题
      expect(markdownContent).toContain('# 医嘱医保风险分析报告');

      // 验证包含摘要
      expect(markdownContent).toContain('## 摘要');
      expect(markdownContent).toContain('| 指标 | 数值 |');
      expect(markdownContent).toContain('总医嘱数 | 3');

      // 验证包含风险分布
      expect(markdownContent).toContain('## 风险分布');

      // 验证包含详细列表
      expect(markdownContent).toContain('## 详细列表');
      expect(markdownContent).toContain('### 3. 高值耗材'); // 高风险医嘱是第3个（按输入顺序）

      // 验证包含高风险医嘱汇总
      expect(markdownContent).toContain('## 高风险医嘱汇总');
    });

    it('应该格式化风险等级为中文', () => {
      const results = createMockResults();
      const summary: AnalysisSummary = {
        totalOrders: results.length,
        highRiskCount: 0,
        mediumRiskCount: 0,
        lowRiskCount: 0,
        averageRiskScore: 0,
        rulesMatchedCount: 0,
      };

      const markdownContent = reporter.generate(results, summary);

      // 验证高风险标记
      expect(markdownContent).toContain('🔴 高风险');
      expect(markdownContent).toContain('🟡 中风险');
      expect(markdownContent).toContain('🟢 低风险');
      expect(markdownContent).toContain('头孢曲松钠注射液');
    });

    it('应该包含报告生成时间', () => {
      const results = createMockResults();
      const summary: AnalysisSummary = {
        totalOrders: results.length,
        highRiskCount: 0,
        mediumRiskCount: 0,
        lowRiskCount: 0,
        averageRiskScore: 0,
        rulesMatchedCount: 0,
      };

      const markdownContent = reporter.generate(results, summary);

      expect(markdownContent).toContain('生成时间:');
    });

    it('无高风险医嘱时不应该显示高风险汇总', () => {
      const results = createMockResults().map((r) => ({
        ...r,
        riskLevel: 'low' as const,
        riskScore: 10,
      }));
      const summary: AnalysisSummary = {
        totalOrders: results.length,
        highRiskCount: 0,
        mediumRiskCount: 0,
        lowRiskCount: 3,
        averageRiskScore: 10,
        rulesMatchedCount: 0,
      };

      const markdownContent = reporter.generate(results, summary);

      // 当没有高风险医嘱时，不应该包含高风险汇总
      expect(markdownContent).not.toContain('## 高风险医嘱汇总');
      // 但应该仍然包含摘要
      expect(markdownContent).toContain('## 摘要');
    });
  });

  describe('toString', () => {
    it('应该返回与 generate 相同的 Markdown 字符串', () => {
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
      const outputPath = './test-output/report.md';

      reporter.writeToFile(results, summary, outputPath);

      // 验证文件存在
      expect(require('fs').existsSync(outputPath)).toBe(true);

      // 清理
      require('fs').unlinkSync(outputPath);
    });
  });
});
