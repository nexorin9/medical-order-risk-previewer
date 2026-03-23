import * as fs from 'fs';
import * as path from 'path';

import { OrderAnalysisResult, AnalysisSummary, ReportFormat } from '../../types/order';

/**
 * JSON 报告生成器
 */
export interface JsonReport {
  summary: AnalysisSummary;
  orders: OrderAnalysisResult[];
  generatedAt: string;
  formatVersion: string;
}

/**
 * 生成 JSON 格式报告
 */
export class JsonReporter {
  /**
   * 生成报告
   * @param results 分析结果
   * @param summary 摘要
   * @returns JSON 报告对象
   */
  public generate(results: OrderAnalysisResult[], summary: AnalysisSummary): JsonReport {
    return {
      summary,
      orders: results,
      generatedAt: new Date().toISOString(),
      formatVersion: '1.0.0',
    };
  }

  /**
   * 将报告写入文件
   * @param report 报告对象
   * @param outputPath 输出文件路径
   */
  public writeToFile(report: JsonReport, outputPath: string): void {
    const outputPathWithExt = outputPath.endsWith('.json') ? outputPath : `${outputPath}.json`;
    fs.writeFileSync(outputPathWithExt, JSON.stringify(report, null, 2), 'utf-8');
  }

  /**
   * 返回 JSON 字符串
   */
  public toString(report: JsonReport): string {
    return JSON.stringify(report, null, 2);
  }
}

/**
 * 创建 JSON 报告生成器
 */
export function createJsonReporter(): JsonReporter {
  return new JsonReporter();
}
