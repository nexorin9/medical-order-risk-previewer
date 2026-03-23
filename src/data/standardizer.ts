import { Order } from '../types/order';

/**
 * 标准化工嘱数据
 * 将不同来源的数据统一转换为标准化格式
 */
export interface StandardizedOrder extends Order {
  // 标准化后的字段
  normalizedItemName: string; // 规范化的项目名称
  normalizedDose?: string; // 规范化的剂量
  normalizedFrequency?: string; // 规范化的用法
}

/**
 * 标准化工嘱数据
 */
export class Standardizer {
  /**
   * 标准化单个医嘱
   * @param order 原始医嘱
   * @returns 标准化后的医嘱
   */
  public standardize(order: Order): StandardizedOrder {
    return {
      ...order,
      normalizedItemName: this.normalizeItemName(order.itemName),
      normalizedDose: this.normalizeDose(order.dose),
      normalizedFrequency: this.normalizeFrequency(order.frequency),
    };
  }

  /**
   * 标准化医嘱数组
   * @param orders 原始医嘱数组
   * @returns 标准化后的医嘱数组
   */
  public standardizeOrders(orders: Order[]): StandardizedOrder[] {
    return orders.map(order => this.standardize(order));
  }

  /**
   * 规范化项目名称
   * 去除多余空格、统一大小写等
   */
  private normalizeItemName(name: string): string {
    if (!name) return '';
    return name.trim().replace(/\s+/g, ' ').toLowerCase();
  }

  /**
   * 规范化剂量
   */
  private normalizeDose(dose: string): string | undefined {
    if (!dose) return undefined;
    return dose.trim();
  }

  /**
   * 规范化用法
   */
  private normalizeFrequency(freq: string): string | undefined {
    if (!freq) return undefined;
    return freq.trim();
  }

  /**
   * 清理医嘱数据中的空值
   */
  public cleanEmptyFields(order: Order): Order {
    const cleaned: Record<string, any> = {};

    for (const [key, value] of Object.entries(order)) {
      if (value !== null && value !== undefined && value !== '') {
        cleaned[key] = value;
      }
    }

    return cleaned as Order;
  }
}

/**
 * 创建标准化工作者
 */
export function createStandardizer(): Standardizer {
  return new Standardizer();
}
