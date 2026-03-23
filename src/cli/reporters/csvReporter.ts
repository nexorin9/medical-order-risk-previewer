import * as fs from 'fs';

import { OrderAnalysisResult, AnalysisSummary } from '../../types/order';

/**
 * CSV 报告生成器
 */
export class CsvReporter {
  /**
   * 生成 CSV 格式报告
   * @param results 分析结果
   * @param summary 摘要
   * @returns CSV 字符串
   */
  public generate(results: OrderAnalysisResult[], summary: AnalysisSummary): string {
    const lines: string[] = [];

    // 添加摘要信息
    lines.push('摘要信息,,');
    lines.push(`总医嘱数,${summary.totalOrders},`);
    lines.push(`高风险数,${summary.highRiskCount},`);
    lines.push(`中风险数,${summary.mediumRiskCount},`);
    lines.push(`低风险数,${summary.lowRiskCount},`);
    lines.push(`平均风险评分,${summary.averageRiskScore.toFixed(2)},`);
    lines.push(`匹配规则总数,${summary.rulesMatchedCount},`);
    lines.push('');

    // 添加表头
    lines.push('医嘱ID,患者ID,项目名称,项目类型,风险评分,风险等级,匹配规则数,违规类型');

    // 添加数据行
    for (const result of results) {
      const ruleTypes = result.matchedRules.map(r => r.rule.violationType).join(';');
      lines.push(
        `${result.order.id},${result.order.patientId},${result.order.itemName},${result.order.orderType},${result.riskScore},${result.riskLevel},${result.matchedRules.length},${ruleTypes}`
      );
    }

    return lines.join('\n');
  }

  /**
   * 将报告写入文件
   * @param results 分析结果
   * @param summary 摘要
   * @param outputPath 输出文件路径
   */
  public writeToFile(
    results: OrderAnalysisResult[],
    summary: AnalysisSummary,
    outputPath: string
  ): void {
    const csvContent = this.generate(results, summary);
    const outputPathWithExt = outputPath.endsWith('.csv') ? outputPath : `${outputPath}.csv`;
    fs.writeFileSync(outputPathWithExt, csvContent, 'utf-8');
  }

  /**
   * 返回 CSV 字符串
   */
  public toString(results: OrderAnalysisResult[], summary: AnalysisSummary): string {
    return this.generate(results, summary);
  }
}

/**
 * 创建 CSV 报告生成器
 */
export function createCsvReporter(): CsvReporter {
  return new CsvReporter();
}
