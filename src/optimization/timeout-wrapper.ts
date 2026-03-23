import { LLMClient } from '../llm/client';

/**
 * 带超时控制的 LLM 客户端包装器
 */
export class TimeoutLLMClient {
  private client: LLMClient;
  private defaultTimeout: number;

  constructor(client: LLMClient, defaultTimeout: number = 30000) {
    this.client = client;
    this.defaultTimeout = defaultTimeout;
  }

  /**
   * 获取配置
   */
  public getConfig() {
    return this.client.getConfig();
  }

  /**
   * 检查是否已配置
   */
  public isConfigured() {
    return this.client.isConfigured();
  }

  /**
   * 带超时的 generateContent 调用
   */
  public async generateContentWithTimeout(
    messages: { role: 'user' | 'assistant'; content: string }[],
    systemPrompt?: string,
    timeout?: number
  ): Promise<string> {
    const timeoutMs = timeout ?? this.defaultTimeout;
    return this.withTimeout(() => this.client.generateContent(messages, systemPrompt), timeoutMs);
  }

  /**
   * 带超时的 generateRiskExplanation 调用
   */
  public async generateRiskExplanationWithTimeout(
    order: any,
    violationType: string,
    ruleDescription: string,
    timeout?: number
  ): Promise<string> {
    const timeoutMs = timeout ?? this.defaultTimeout;
    return this.withTimeout(
      () => this.client.generateRiskExplanation(order, violationType, ruleDescription),
      timeoutMs
    );
  }

  /**
   * 带超时的 generateSuggestion 调用
   */
  public async generateSuggestionWithTimeout(
    order: any,
    violationType: string,
    riskScore: number,
    timeout?: number
  ): Promise<string> {
    const timeoutMs = timeout ?? this.defaultTimeout;
    return this.withTimeout(
      () => this.client.generateSuggestion(order, violationType, riskScore),
      timeoutMs
    );
  }

  /**
   * 带超时的 conductRiskReview 调用
   */
  public async conductRiskReviewWithTimeout(
    order: any,
    analysisResult: any,
    timeout?: number
  ): Promise<{
    reviewerQuestion: string;
    aiResponse: string;
    suggestion: string;
  }> {
    const timeoutMs = timeout ?? this.defaultTimeout;
    return this.withTimeout(() => this.client.conductRiskReview(order, analysisResult), timeoutMs);
  }

  /**
   * 带超时的 batchAnalyzeOrders 调用
   */
  public async batchAnalyzeOrdersWithTimeout(
    orders: any[],
    includeLLMDetails: boolean = false,
    timeoutPerOrder?: number
  ): Promise<any[]> {
    const results: any[] = [];
    const total = orders.length;
    let completed = 0;

    for (const order of orders) {
      const timeoutMs = timeoutPerOrder ?? this.defaultTimeout;
      try {
        const result = await this.withTimeout(async () => {
          if (includeLLMDetails && this.isConfigured()) {
            const analysis = await this.conductRiskReviewWithTimeout(
              order,
              {
                riskScore: order.riskScore || 0,
                riskLevel: order.riskLevel || 'low',
                matchedRules: order.matchedRules || [],
              },
              timeoutMs
            );
            return { ...order, llmAnalysis: analysis };
          }
          return order;
        }, timeoutMs);

        results.push(result);
      } catch (error) {
        console.error(`分析医嘱 ${order.id || '未知'} 超时:`, error);
        results.push({
          ...order,
          error: `LLM 分析超时: ${error instanceof Error ? error.message : String(error)}`,
        });
      }

      completed++;
      if (completed % 10 === 0) {
        console.log(`进度: ${completed}/${total} (${Math.round((completed / total) * 100)}%)`);
      }
    }

    return results;
  }

  /**
   * 通用超时包装器
   */
  private withTimeout<T>(fn: () => Promise<T>, timeout: number): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      let timeoutId: NodeJS.Timeout | undefined;

      const timer = () => {
        timeoutId = setTimeout(() => {
          reject(new Error(`操作超时：超过 ${timeout}ms`));
        }, timeout);
      };

      const clearTimer = () => {
        if (timeoutId) {
          clearTimeout(timeoutId);
          timeoutId = undefined;
        }
      };

      timer();
      fn()
        .then(result => {
          clearTimer();
          resolve(result);
        })
        .catch(error => {
          clearTimer();
          reject(error);
        });
    });
  }
}
