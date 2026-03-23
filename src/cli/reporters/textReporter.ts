import * as fs from 'fs';
import * as path from 'path';
import { OrderAnalysisResult, AnalysisSummary } from '../../types/order';

/**
 * 文本报告生成器（Markdown 格式）
 */
export class TextReporter {
  /**
   * 生成文本格式报告
   * @param results 分析结果
   * @param summary 摘要
   * @returns Markdown 字符串
   */
  public generate(results: OrderAnalysisResult[], summary: AnalysisSummary): string {
    const lines: string[] = [];

    // 标题
    lines.push('# 医嘱医保风险分析报告');
    lines.push('');
    lines.push(`生成时间: ${new Date().toLocaleString('zh-CN')}`);
    lines.push('');

    // 摘要
    lines.push('## 摘要');
    lines.push('');
    lines.push('| 指标 | 数值 |');
    lines.push('|------|------|');
    lines.push(`| 总医嘱数 | ${summary.totalOrders} |`);
    lines.push(`| 高风险数 | ${summary.highRiskCount} |`);
    lines.push(`| 中风险数 | ${summary.mediumRiskCount} |`);
    lines.push(`| 低风险数 | ${summary.lowRiskCount} |`);
    lines.push(`| 平均风险评分 | ${summary.averageRiskScore.toFixed(2)} |`);
    lines.push(`| 匹配规则总数 | ${summary.rulesMatchedCount} |`);
    lines.push('');

    // 风险分布
    lines.push('## 风险分布');
    lines.push('');
    const barWidth = 30;
    lines.push(
      `高风险: ${this.getBar(summary.highRiskCount, summary.totalOrders, barWidth)} ${this.getPercentage(summary.highRiskCount, summary.totalOrders)}`
    );
    lines.push(
      `中风险: ${this.getBar(summary.mediumRiskCount, summary.totalOrders, barWidth)} ${this.getPercentage(summary.mediumRiskCount, summary.totalOrders)}`
    );
    lines.push(
      `低风险: ${this.getBar(summary.lowRiskCount, summary.totalOrders, barWidth)} ${this.getPercentage(summary.lowRiskCount, summary.totalOrders)}`
    );
    lines.push('');

    // 详细列表
    lines.push('## 详细列表');
    lines.push('');

    let rank = 1;
    for (const result of results) {
      lines.push(`### ${rank}. ${result.order.itemName}`);
      lines.push('');
      lines.push(`- **医嘱ID**: ${result.order.id}`);
      lines.push(`- **患者ID**: ${result.order.patientId}`);
      lines.push(`- **项目类型**: ${this.formatOrderType(result.order.orderType)}`);
      lines.push(`- **风险评分**: ${result.riskScore}/100`);
      lines.push(`- **风险等级**: ${this.formatRiskLevel(result.riskLevel)}`);
      lines.push(`- **匹配规则数**: ${result.matchedRules.length}`);
      lines.push('');

      // 规则详情
      if (result.matchedRules.length > 0) {
        lines.push('#### 匹配规则');
        lines.push('');
        for (const rule of result.matchedRules) {
          lines.push(`- **${rule.rule.name}** (${rule.rule.violationType})`);
          lines.push(`  - ${rule.explanation}`);
          lines.push(`  - 建议: ${rule.suggestedAction}`);
        }
        lines.push('');
      }

      rank++;
    }

    // 高风险医嘱汇总
    const highRisk = results.filter(r => r.riskLevel === 'high');
    if (highRisk.length > 0) {
      lines.push('## 高风险医嘱汇总');
      lines.push('');
      for (const result of highRisk) {
        lines.push(`- ${result.order.itemName} (评分: ${result.riskScore})`);
      }
      lines.push('');
    }

    return lines.join('\n');
  }

  /**
   * 获取进度条
   */
  private getBar(count: number, total: number, width: number): string {
    if (total === 0) return '';
    const filled = Math.round((count / total) * width);
    const empty = width - filled;
    return '█'.repeat(filled) + '░'.repeat(empty);
  }

  /**
   * 获取百分比
   */
  private getPercentage(count: number, total: number): string {
    if (total === 0) return '0%';
    return `${((count / total) * 100).toFixed(1)}%`;
  }

  /**
   * 格式化医嘱类型
   */
  private formatOrderType(type: string): string {
    const map: Record<string, string> = {
      medication: '药品',
      check: '检查',
      material: '耗材',
      other: '其他',
    };
    return map[type] || type;
  }

  /**
   * 格式化风险等级
   */
  private formatRiskLevel(level: string): string {
    const map: Record<string, string> = {
      low: '🟢 低风险',
      medium: '🟡 中风险',
      high: '🔴 高风险',
    };
    return map[level] || level;
  }

  /**
   * 返回文本字符串
   */
  public toString(results: OrderAnalysisResult[], summary: AnalysisSummary): string {
    return this.generate(results, summary);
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
    const markdownContent = this.generate(results, summary);
    const outputPathWithExt = outputPath.endsWith('.md') || outputPath.endsWith('.markdown')
      ? outputPath
      : `${outputPath}.md`;
    // 确保目录存在
    const dir = path.dirname(outputPathWithExt);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(outputPathWithExt, markdownContent, 'utf-8');
  }
}

/**
 * 创建文本报告生成器
 */
export function createTextReporter(): TextReporter {
  return new TextReporter();
}
