import { LLMClient } from '../client';

/**
 * 改进建议生成器
 */
export class SuggestionGenerator {
  private llmClient: LLMClient;

  constructor(llmClient: LLMClient) {
    this.llmClient = llmClient;
  }

  /**
   * 生成改进建议
   * @param order 医嘱对象
   * @param violationType 违规类型
   * @param riskScore 风险评分
   * @returns 建议文本
   */
  public async generate(
    order: {
      itemName: string;
      dose: string;
      frequency: string;
    },
    violationType: string,
    riskScore: number
  ): Promise<string> {
    const prompt = `你是一名医保审核专家。请为以下存在拒付风险的医嘱提供改进建议：

医嘱内容：${order.itemName} - ${order.dose} ${order.frequency}
违规类型：${violationType}
风险评分：${riskScore}/100

请提供具体的、可操作的改进建议：
1. 如何修改医嘱可以符合医保规定
2. 需要补充哪些病历记录或检查
3. 是否有替代的合规方案

请用中文回复，格式清晰易读。`;

    const messages = [{ role: 'user' as const, content: prompt }];
    return this.llmClient.generateContent(messages, '你是一名专业的医保审核专家。');
  }

  /**
   * 批量生成建议
   */
  public async batchGenerate(
    orders: Array<{
      itemName: string;
      dose: string;
      frequency: string;
    }>,
    violationTypes: string[],
    riskScores: number[]
  ): Promise<string[]> {
    const suggestions: string[] = [];

    for (let i = 0; i < orders.length; i++) {
      const suggestion = await this.generate(orders[i], violationTypes[i], riskScores[i]);
      suggestions.push(suggestion);
    }

    return suggestions;
  }
}

/**
 * 创建改进建议生成器
 */
export function createSuggestionGenerator(llmClient: LLMClient): SuggestionGenerator {
  return new SuggestionGenerator(llmClient);
}
