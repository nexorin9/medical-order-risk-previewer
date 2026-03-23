import LRU from 'lru-cache';

/**
 * LLM调用缓存配置
 */
export interface LLMCacheOptions {
  /** 缓存最大条目数 */
  maxSize?: number;
  /** 缓存过期时间（毫秒） */
  maxAge?: number;
}

/**
 * 默认配置
 */
const DEFAULT_OPTIONS: Required<LLMCacheOptions> = {
  maxSize: 1000,
  maxAge: 30 * 60 * 1000, // 30分钟
};

/** LLM缓存值类型 */
export type LLMCacheValue = unknown;

/**
 * LLM调用缓存
 * 用于缓存相同医嘱的LLM分析结果，避免重复调用API
 */
export class LLMCache {
  private cache: LRU<string, LLMCacheValue>;

  constructor(options: LLMCacheOptions = {}) {
    const opts = { ...DEFAULT_OPTIONS, ...options };
    this.cache = new LRU<string, LLMCacheValue>(opts);
  }

  /**
   * 生成缓存键
   * @param order 医嘱对象
   * @param analysisType 分析类型
   * @returns 缓存键
   */
  public generateKey(order: any, analysisType: string = 'full'): string {
    // 使用医嘱的关键字段生成键
    const keyData = {
      id: order.id,
      itemName: order.itemName,
      dose: order.dose,
      frequency: order.frequency,
      orderType: order.orderType,
      analysisType,
    };
    return JSON.stringify(keyData);
  }

  /**
   * 检查缓存中是否存在指定键
   * @param key 缓存键
   * @returns 是否存在
   */
  public has(key: string): boolean {
    return this.cache.has(key);
  }

  /**
   * 获取缓存值
   * @param key 缓存键
   * @returns 缓存值或null
   */
  public get<T = LLMCacheValue>(key: string): T | null {
    if (!this.cache.has(key)) {
      return null;
    }
    return this.cache.get(key) as T;
  }

  /**
   * 设置缓存值
   * @param key 缓存键
   * @param value 缓存值
   */
  public set<T = LLMCacheValue>(key: string, value: T): void {
    this.cache.set(key, value);
  }

  /**
   * 删除缓存项
   * @param key 缓存键
   */
  public delete(key: string): void {
    this.cache.delete(key);
  }

  /**
   * 清空缓存
   */
  public clear(): void {
    this.cache.clear();
  }

  /**
   * 获取缓存统计信息
   * @returns 缓存统计
   */
  public getStats(): {
    size: number;
    maxSize: number;
  } {
    // 处理不同版本 lru-cache 的 maxSize 属性
    const cacheWithMaxSize = this.cache as any;
    return {
      size: this.cache.size,
      maxSize: cacheWithMaxSize.maxSize || 1000,
    };
  }

  /**
   * 分析医嘱并检查缓存
   * 如果缓存命中，直接返回缓存结果；否则调用分析函数并缓存结果
   * @param order 医嘱对象
   * @param analyzeFn 分析函数
   * @returns 分析结果
   */
  public async analyzeWithCache<T>(order: any, analyzeFn: (order: any) => Promise<T>): Promise<T> {
    const key = this.generateKey(order);

    // 检查缓存
    const cached: T | null = this.get(key);
    if (cached !== null) {
      return cached;
    }

    // 执行分析
    const result = await analyzeFn(order);

    // 缓存结果
    this.set(key, result);

    return result;
  }

  /**
   * 批量分析医嘱，自动使用缓存
   * @param orders 医嘱数组
   * @param analyzeFn 分析函数
   * @returns 分析结果数组
   */
  public async batchAnalyzeWithCache<T>(
    orders: any[],
    analyzeFn: (order: any) => Promise<T>
  ): Promise<T[]> {
    const results: T[] = [];

    for (const order of orders) {
      const result = await this.analyzeWithCache(order, analyzeFn);
      results.push(result);
    }

    return results;
  }
}

/**
 * 创建LLM缓存实例
 * @param options 配置
 * @returns LLMCache实例
 */
export function createLLMCache(options: LLMCacheOptions = {}): LLMCache {
  return new LLMCache(options);
}
