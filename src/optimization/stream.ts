/**
 * 流式处理配置
 */
export interface StreamProcessorOptions {
  /** 批大小 */
  batchSize?: number;
  /** 并发数 */
  concurrency?: number;
  /** 进度回调 */
  onProgress?: (processed: number, total: number) => void;
  /** 错误处理函数 */
  onError?: (error: Error, item: any, index: number) => void;
}

/**
 * 默认配置
 */
const DEFAULT_OPTIONS: Required<StreamProcessorOptions> = {
  batchSize: 10,
  concurrency: 5,
  onProgress: () => {},
  onError: error => {
    console.error('处理错误:', error);
  },
};

/**
 * 流式处理器
 * 用于高效处理大批量数据
 */
export class StreamProcessor<T, R> {
  private options: Required<StreamProcessorOptions>;
  private source: T[];
  private processor: (item: T, index: number) => Promise<R>;

  constructor(
    source: T[],
    processor: (item: T, index: number) => Promise<R>,
    options: StreamProcessorOptions = {}
  ) {
    this.source = source;
    this.processor = processor;
    this.options = { ...DEFAULT_OPTIONS, ...options };
  }

  /**
   * 处理所有数据
   * @returns 处理结果数组
   */
  public async process(): Promise<R[]> {
    const results: R[] = [];
    const total = this.source.length;
    let processed = 0;

    // 按批次处理
    for (let i = 0; i < this.source.length; i += this.options.batchSize) {
      const batch = this.source.slice(i, i + this.options.batchSize);
      const batchIndex = i;

      // 并发处理批次内的数据
      const batchResults = await this.processBatch(batch, batchIndex);
      results.push(...batchResults);

      processed += batch.length;
      this.options.onProgress(processed, total);
    }

    return results;
  }

  /**
   * 处理单个批次
   * @param batch 数据批次
   * @param startIndex 起始索引
   * @returns 批次处理结果
   */
  private async processBatch(batch: T[], startIndex: number): Promise<R[]> {
    const results: R[] = [];
    const errors: Error[] = [];

    // 限制并发数
    for (let i = 0; i < batch.length; i += this.options.concurrency) {
      const concurrencyGroup = batch.slice(i, i + this.options.concurrency);
      const groupIndex = startIndex + i;

      // 并发执行
      const groupResults = await Promise.allSettled(
        concurrencyGroup.map((item, idx) =>
          this.processor(item, groupIndex + idx).catch(error => {
            this.options.onError(error, item, groupIndex + idx);
            errors.push(error);
            // 返回 undefined 作为失败标记
            return undefined as unknown as R;
          })
        )
      );

      // 收集成功的结果
      for (const result of groupResults) {
        if (result.status === 'fulfilled') {
          results.push(result.value);
        }
      }
    }

    return results;
  }

  /**
   * 获取处理统计信息
   * @param results 处理结果
   * @returns 统计信息
   */
  public getStats(results: R[]): {
    total: number;
    success: number;
    failed: number;
  } {
    let success = 0;
    for (const result of results) {
      if (result !== undefined) {
        success++;
      }
    }
    return {
      total: results.length,
      success,
      failed: results.length - success,
    };
  }
}

/**
 * 创建流式处理器
 * @param source 数据源
 * @param processor 处理函数
 * @param options 配置
 * @returns StreamProcessor实例
 */
export function createStreamProcessor<T, R>(
  source: T[],
  processor: (item: T, index: number) => Promise<R>,
  options: StreamProcessorOptions = {}
): StreamProcessor<T, R> {
  return new StreamProcessor(source, processor, options);
}

/**
 * 简化的流式处理函数
 * @param source 数据源
 * @param processor 处理函数
 * @param options 配置
 * @returns 处理结果数组
 */
export async function streamProcess<T, R>(
  source: T[],
  processor: (item: T, index: number) => Promise<R>,
  options: StreamProcessorOptions = {}
): Promise<R[]> {
  const processorInstance = new StreamProcessor<T, R>(source, processor, options);
  return processorInstance.process();
}
