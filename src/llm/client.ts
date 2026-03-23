import Anthropic from '@anthropic-ai/sdk';

import { LLMConfig, getLLMConfig, DEFAULT_LLM_CONFIG } from './config';

/**
 * LLM 客户端
 * 封装 Anthropic SDK 调用
 */
export class LLMClient {
  private client: Anthropic | null;
  private config: LLMConfig;

  constructor(config: LLMConfig = {}) {
    this.config = { ...DEFAULT_LLM_CONFIG, ...config };

    // 如果没有 API key，创建空客户端（用于 mock 测试）
    if (!this.config.apiKey) {
      this.client = null;
      console.warn('ANTHROPIC_API_KEY 未设置，LLM 调用将使用 mock 模式');
    } else {
      this.client = new Anthropic({
        apiKey: this.config.apiKey,
        baseURL: this.config.baseURL,
      });
    }
  }

  /**
   * 获取当前配置
   */
  public getConfig(): LLMConfig {
    return this.config;
  }

  /**
   * 检查是否已配置 API key
   */
  public isConfigured(): boolean {
    return this.client !== null && !!this.config.apiKey;
  }

  /**
   * 调用 LLM API
   */
  public async generateContent(
    messages: { role: 'user' | 'assistant'; content: string }[],
    systemPrompt?: string
  ): Promise<string> {
    // 如果未配置 API key，返回 mock 响应
    if (!this.client || !this.config.apiKey) {
      return this.mockGenerateContent(messages, systemPrompt);
    }

    try {
      const message = await this.client.messages.create({
        model: this.config.model!,
        temperature: this.config.temperature,
        max_tokens: this.config.maxTokens || 2048,
        messages: messages,
        system: systemPrompt || undefined,
      });

      // 提取响应内容
      let content = '';
      for (const block of message.content) {
        if (block.type === 'text') {
          content += block.text;
        }
      }

      return content.trim();
    } catch (error) {
      console.error('LLM API 调用失败:', error);
      throw new Error(
        `LLM API 调用失败: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }

  /**
   * Mock 模式下的生成（用于开发测试）
   */
  private mockGenerateContent(
    messages: { role: 'user' | 'assistant'; content: string }[],
    systemPrompt?: string
  ): string {
    const prompt = systemPrompt || '你是一名医保审核专家。';
    const lastUserMessage = messages.filter(m => m.role === 'user').pop()?.content || '';

    if (lastUserMessage.includes('拒付') || lastUserMessage.includes('风险')) {
      return `根据我的分析，这条医嘱存在一定拒付风险。

**风险原因**：
- 医嘱项目需要进一步说明其临床必要性

**建议**：
- 请提供详细的病历记录支持该医嘱的开具
- 如有相关检验检查结果，请补充到病历中

这只是一个模拟响应。实际审核结果需要根据真实的医保规定和患者病历确定。`;
    }

    return `这是一条模拟的医保审核响应。

**审核结论**：暂无明显拒付风险

**说明**：当前为 Mock 模式，未调用真实 LLM API。
请配置 ANTHROPIC_API_KEY 环境变量以启用完整功能。

**建议**：建议临床医生根据患者具体情况开具医嘱，并确保病历记录完整。`;
  }

  /**
   * 生成拒付原因解释
   */
  public async generateRiskExplanation(
    order: any,
    violationType: string,
    ruleDescription: string
  ): Promise<string> {
    const prompt = `你是一名医保审核专家。请解释以下医嘱为什么可能存在拒付风险：

医嘱内容：${order.itemName || '未知'} - ${order.dose || ''} ${order.frequency || ''}
违规类型：${violationType}
规则说明：${ruleDescription}

请以专业但易懂的方式解释拒付原因，包括：
1. 具体违反了哪条规定
2. 为什么这个医嘱不符合规定
3. 如何修改才能符合规定`;

    const messages = [{ role: 'user' as const, content: prompt }];
    return this.generateContent(messages, '你是一名专业的医保审核专家。');
  }

  /**
   * 生成改进建议
   */
  public async generateSuggestion(
    order: any,
    violationType: string,
    riskScore: number
  ): Promise<string> {
    const prompt = `你是一名医保审核专家。请为以下存在拒付风险的医嘱提供改进建议：

医嘱内容：${order.itemName || '未知'} - ${order.dose || ''} ${order.frequency || ''}
违规类型：${violationType}
风险评分：${riskScore}/100

请提供具体的、可操作的改进建议：
1. 如何修改医嘱可以符合医保规定
2. 需要补充哪些病历记录或检查
3. 是否有替代的合规方案`;

    const messages = [{ role: 'user' as const, content: prompt }];
    return this.generateContent(messages, '你是一名专业的医保审核专家。');
  }

  /**
   * 进行完整的拒付预测对话
   */
  public async conductRiskReview(
    order: any,
    analysisResult: any
  ): Promise<{
    reviewerQuestion: string;
    aiResponse: string;
    suggestion: string;
  }> {
    // 第一步：审核员提问
    const questionPrompt = `你是一名医保审核员，正在审查一条医嘱。请根据医嘱内容和初步风险分析，提出一个关键问题以进一步判断是否拒付。

医嘱：${order.itemName} - ${order.dose} ${order.frequency}
风险评分：${analysisResult.riskScore}
匹配规则：${analysisResult.matchedRules?.map((r: any) => r.rule?.name).join(', ') || '无'}

请提出一个专业的问题，帮助确定拒付可能性。`;

    const messages1 = [{ role: 'user' as const, content: questionPrompt }];
    const reviewerQuestion = await this.generateContent(messages1, '你是一名专业的医保审核员。');

    // 第二步：AI 回答
    const answerPrompt = `审核员问题：${reviewerQuestion}

医嘱详细信息：
- 项目：${order.itemName}
- 类型：${order.orderType}
- 用法：${order.dose} ${order.frequency} ${order.route}
- 患者：${order.patientId}

请作为 AI 助手回答审核员的问题，并基于医保规定给出拒付可能性评估。`;

    const messages2 = [{ role: 'user' as const, content: answerPrompt }];
    const aiResponse = await this.generateContent(messages2, '你是一名医保审核专家。');

    // 第三步：生成建议
    const suggestionPrompt = `基于以上对话分析，这条医嘱的拒付风险评估是：
- 风险评分：${analysisResult.riskScore}
- 风险等级：${analysisResult.riskLevel}

请生成具体的合规改进建议。`;

    const messages3 = [{ role: 'user' as const, content: suggestionPrompt }];
    const suggestion = await this.generateContent(messages3, '你是一名医保审核专家。');

    return { reviewerQuestion, aiResponse, suggestion };
  }

  /**
   * 批量分析医嘱
   */
  public async batchAnalyzeOrders(
    orders: any[],
    includeLLMDetails: boolean = false
  ): Promise<any[]> {
    const results: any[] = [];

    for (const order of orders) {
      try {
        if (includeLLMDetails && this.isConfigured()) {
          const analysis = await this.conductRiskReview(order, {
            riskScore: order.riskScore || 0,
            riskLevel: order.riskLevel || 'low',
            matchedRules: order.matchedRules || [],
          });
          results.push({ ...order, llmAnalysis: analysis });
        } else {
          results.push(order);
        }
      } catch (error) {
        console.error(`分析医嘱 ${order.id || '未知'} 失败:`, error);
        results.push({ ...order, error: String(error) });
      }
    }

    return results;
  }
}

/**
 * 创建 LLM 客户端实例
 */
export function createLLMClient(config: LLMConfig = {}): LLMClient {
  return new LLMClient(config);
}
