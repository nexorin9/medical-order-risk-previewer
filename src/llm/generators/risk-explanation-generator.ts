import { LLMClient } from '../client';

/**
 * 拒付原因解释生成器
 */
export class RiskExplanationGenerator {
  private llmClient: LLMClient;

  constructor(llmClient: LLMClient) {
    this.llmClient = llmClient;
  }

  /**
   * 生成拒付原因解释
   * @param order 医嘱对象
   * @param violationType 违规类型
   * @param ruleDescription 规则描述
   * @returns 解释文本
   */
  public async generate(
    order: {
      itemName: string;
      dose: string;
      frequency: string;
    },
    violationType: string,
    ruleDescription: string
  ): Promise<string> {
    const prompt = `你是一名医保审核专家。请解释以下医嘱为什么可能存在拒付风险：

医嘱内容：${order.itemName} - ${order.dose} ${order.frequency}
违规类型：${violationType}
规则说明：${ruleDescription}

请以专业但易懂的方式解释拒付原因，包括：
1. 具体违反了哪条规定
2. 为什么这个医嘱不符合规定
3. 如何修改才能符合规定

请用中文回复，格式清晰易读。`;

    const messages = [{ role: 'user' as const, content: prompt }];
    return this.llmClient.generateContent(messages, '你是一名专业的医保审核专家。');
  }

  /**
   * 批量生成解释
   */
  public async batchGenerate(
    orders: Array<{
      itemName: string;
      dose: string;
      frequency: string;
    }>,
    violationTypes: string[],
    ruleDescriptions: string[]
  ): Promise<string[]> {
    const explanations: string[] = [];

    for (let i = 0; i < orders.length; i++) {
      const explanation = await this.generate(orders[i], violationTypes[i], ruleDescriptions[i]);
      explanations.push(explanation);
    }

    return explanations;
  }
}

/**
 * 创建拒付原因解释生成器
 */
export function createRiskExplanationGenerator(llmClient: LLMClient): RiskExplanationGenerator {
  return new RiskExplanationGenerator(llmClient);
}
