/**
 * 性能监控器
 * 用于跟踪和分析系统性能指标
 */
export interface PerformanceMetric {
  name: string;
  duration: number;
  timestamp: Date;
  details?: Record<string, any>;
}

export interface PerformanceSummary {
  totalOperations: number;
  totalDuration: number;
  averageDuration: number;
  minDuration: number;
  maxDuration: number;
  p50Duration: number;
  p95Duration: number;
  p99Duration: number;
  metrics: PerformanceMetric[];
}

/**
 * 性能监控器
 */
export class PerformanceMonitor {
  private metrics: PerformanceMetric[] = [];
  private enabled: boolean;

  constructor(enabled: boolean = true) {
    this.enabled = enabled;
  }

  /**
   * 记录操作耗时
   * @param name 操作名称
   * @param duration 耗时（毫秒）
   * @param details 详细信息
   */
  public record(name: string, duration: number, details?: Record<string, any>): void {
    if (!this.enabled) return;

    this.metrics.push({
      name,
      duration,
      timestamp: new Date(),
      details,
    });
  }

  /**
   * 计时装饰器
   * @param name 操作名称
   * @param fn 需要计时的函数
   * @returns 函数返回值和耗时
   */
  public async measure<T>(
    name: string,
    fn: () => Promise<T>
  ): Promise<{ result: T; duration: number }> {
    const start = Date.now();
    try {
      const result = await fn();
      const duration = Date.now() - start;
      this.record(name, duration);
      return { result, duration };
    } catch (error) {
      const duration = Date.now() - start;
      this.record(name, duration, { error: String(error) });
      throw error;
    }
  }

  /**
   * 同步版本的 measure
   */
  public measureSync<T>(name: string, fn: () => T): { result: T; duration: number } {
    const start = Date.now();
    try {
      const result = fn();
      const duration = Date.now() - start;
      this.record(name, duration);
      return { result, duration };
    } catch (error) {
      const duration = Date.now() - start;
      this.record(name, duration, { error: String(error) });
      throw error;
    }
  }

  /**
   * 获取性能摘要
   * @returns 性能摘要
   */
  public getSummary(): PerformanceSummary {
    if (this.metrics.length === 0) {
      return {
        totalOperations: 0,
        totalDuration: 0,
        averageDuration: 0,
        minDuration: 0,
        maxDuration: 0,
        p50Duration: 0,
        p95Duration: 0,
        p99Duration: 0,
        metrics: [],
      };
    }

    const durations = this.metrics.map(m => m.duration).sort((a, b) => a - b);
    const totalDuration = durations.reduce((sum, d) => sum + d, 0);

    return {
      totalOperations: this.metrics.length,
      totalDuration,
      averageDuration: totalDuration / this.metrics.length,
      minDuration: durations[0],
      maxDuration: durations[durations.length - 1],
      p50Duration: this.percentile(durations, 50),
      p95Duration: this.percentile(durations, 95),
      p99Duration: this.percentile(durations, 99),
      metrics: this.metrics,
    };
  }

  /**
   * 获取按名称分类的性能摘要
   */
  public getSummaryByName(): Record<
    string,
    { count: number; total: number; avg: number; min: number; max: number }
  > {
    const grouped: Record<string, number[]> = {};

    for (const metric of this.metrics) {
      if (!grouped[metric.name]) {
        grouped[metric.name] = [];
      }
      grouped[metric.name].push(metric.duration);
    }

    const result: Record<
      string,
      { count: number; total: number; avg: number; min: number; max: number }
    > = {};

    for (const [name, durations] of Object.entries(grouped)) {
      const total = durations.reduce((sum, d) => sum + d, 0);
      result[name] = {
        count: durations.length,
        total,
        avg: total / durations.length,
        min: Math.min(...durations),
        max: Math.max(...durations),
      };
    }

    return result;
  }

  /**
   * 计算百分位数
   */
  private percentile(values: number[], p: number): number {
    if (values.length === 0) return 0;
    const index = Math.ceil((p / 100) * values.length) - 1;
    return values[Math.max(0, index)];
  }

  /**
   * 清空所有记录
   */
  public clear(): void {
    this.metrics = [];
  }

  /**
   * 导出为 JSON
   */
  public toJson(): PerformanceSummary {
    return this.getSummary();
  }

  /**
   * 打印性能报告
   */
  public printReport(): void {
    const summary = this.getSummary();

    console.log('\n========== 性能报告 ==========');
    console.log(`总操作数: ${summary.totalOperations}`);
    console.log(`总耗时: ${summary.totalDuration.toFixed(2)}ms`);
    console.log(`平均耗时: ${summary.averageDuration.toFixed(2)}ms`);
    console.log(`最短耗时: ${summary.minDuration.toFixed(2)}ms`);
    console.log(`最长耗时: ${summary.maxDuration.toFixed(2)}ms`);
    console.log(`P50 耗时: ${summary.p50Duration.toFixed(2)}ms`);
    console.log(`P95 耗时: ${summary.p95Duration.toFixed(2)}ms`);
    console.log(`P99 耗时: ${summary.p99Duration.toFixed(2)}ms`);

    console.log('\n---------- 按操作分类 ----------');
    const grouped = this.getSummaryByName();
    for (const [name, stats] of Object.entries(grouped)) {
      console.log(
        `${name}: ${stats.count} 次, 平均 ${stats.avg.toFixed(2)}ms (最小 ${stats.min.toFixed(2)}ms, 最大 ${stats.max.toFixed(2)}ms)`
      );
    }
    console.log('==============================\n');
  }
}

/**
 * 全局性能监控器实例
 */
export const globalMonitor = new PerformanceMonitor(process.env.DEBUG === 'performance');

/**
 * 创建性能监控器
 * @param enabled 是否启用
 * @returns PerformanceMonitor实例
 */
export function createPerformanceMonitor(enabled: boolean = true): PerformanceMonitor {
  return new PerformanceMonitor(enabled);
}
