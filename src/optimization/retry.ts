/**
 * 重试配置
 */
export interface RetryOptions {
  /** 最大重试次数 */
  maxRetries?: number;
  /** 初始重试延迟（毫秒） */
  initialDelay?: number;
  /** 最大重试延迟（毫秒） */
  maxDelay?: number;
  /** 延迟倍数 */
  multiplier?: number;
  /** 是否包含随机性 */
  randomize?: boolean;
  /** 重试条件检查函数 */
  retryOn?: (error: Error) => boolean;
}

/**
 * 默认配置
 */
const DEFAULT_OPTIONS: Required<RetryOptions> = {
  maxRetries: 3,
  initialDelay: 1000,
  maxDelay: 30000,
  multiplier: 2,
  randomize: true,
  retryOn: (error: Error) => {
    // 网络错误或服务器错误时重试
    const message = error.message.toLowerCase();
    return (
      message.includes('timeout') ||
      message.includes('network') ||
      message.includes('eCONN') ||
      message.includes('503') ||
      message.includes('502')
    );
  },
};

/**
 * 重试工具类
 * 实现指数退避重试策略
 */
export class RetryHelper {
  private options: Required<RetryOptions>;

  constructor(options: RetryOptions = {}) {
    this.options = { ...DEFAULT_OPTIONS, ...options };
  }

  /**
   * 计算延迟时间（指数退避 + 随机抖动）
   * @param attempt 当前尝试次数
   * @returns 延迟时间（毫秒）
   */
  private calculateDelay(attempt: number): number {
    // 指数退避：initialDelay * (multiplier ^ attempt)
    let delay = this.options.initialDelay * Math.pow(this.options.multiplier, attempt);

    // 限制最大延迟
    delay = Math.min(delay, this.options.maxDelay);

    // 添加随机抖动（防止并发请求雪崩）
    if (this.options.randomize) {
      delay = delay * (0.5 + Math.random());
    }

    return delay;
  }

  /**
   * 执行带重试的异步函数
   * @param fn 异步函数
   * @returns 函数返回值
   */
  public async withRetry<T>(fn: () => Promise<T>): Promise<T> {
    let lastError: Error | undefined;

    for (let attempt = 0; attempt <= this.options.maxRetries; attempt++) {
      try {
        return await fn();
      } catch (error) {
        const err = error as Error;
        lastError = err;

        // 检查是否应该重试
        if (!this.options.retryOn(err)) {
          throw err;
        }

        // 如果已经到达最大重试次数，抛出错误
        if (attempt >= this.options.maxRetries) {
          throw new Error(
            `操作失败：达到最大重试次数 (${this.options.maxRetries}) - ${err.message}`
          );
        }

        // 计算延迟并等待
        const delay = this.calculateDelay(attempt);
        console.warn(
          `操作失败 (${attempt + 1}/${this.options.maxRetries + 1})，${delay}ms 后重试: ${err.message}`
        );
        await this.sleep(delay);
      }
    }

    throw lastError || new Error('未知错误');
  }

  /**
   * 带超时的重试执行
   * @param fn 异步函数
   * @param timeout 超时时间（毫秒）
   * @returns 函数返回值
   */
  public async withRetryAndTimeout<T>(fn: () => Promise<T>, timeout: number): Promise<T> {
    const wrappedFn = () => this.withTimeout(fn, timeout);
    return this.withRetry(wrappedFn);
  }

  /**
   * 为函数添加超时控制
   * @param fn 异步函数
   * @param timeout 超时时间（毫秒）
   * @returns 带超时的函数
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

  /**
   * 睡眠函数
   * @param ms 毫秒数
   * @returns Promise
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

/**
 * 创建重试助手实例
 * @param options 配置
 * @returns RetryHelper实例
 */
export function createRetryHelper(options: RetryOptions = {}): RetryHelper {
  return new RetryHelper(options);
}
