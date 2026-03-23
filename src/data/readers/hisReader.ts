import * as fs from 'fs';
import axios from 'axios';

import { Order } from '../../types/order';

/**
 * HIS系统API读取器配置
 */
export interface HisReaderConfig {
  apiUrl?: string;
  username?: string;
  password?: string;
  token?: string;
  timeout?: number;
}

/**
 * HIS系统API读取器
 * 用于从HIS系统API读取医嘱数据
 */
export class HisReader {
  private config: HisReaderConfig;

  constructor(config: HisReaderConfig = {}) {
    this.config = {
      apiUrl: config.apiUrl || process.env.HIS_API_URL || 'http://localhost:8080/his/api',
      username: config.username || process.env.HIS_USERNAME,
      password: config.password || process.env.HIS_PASSWORD,
      token: config.token || process.env.HIS_TOKEN,
      timeout: config.timeout || 30000,
    };
  }

  /**
   * 设置API URL
   */
  public setApiUrl(url: string): void {
    this.config.apiUrl = url;
  }

  /**
   * 设置认证信息
   */
  public setAuth(username: string, password: string): void {
    this.config.username = username;
    this.config.password = password;
  }

  /**
   * 设置token
   */
  public setToken(token: string): void {
    this.config.token = token;
  }

  /**
   * 从HIS API读取医嘱数据
   * @param patientId 患者ID（可选）
   * @param startDate 开始日期（可选）
   * @param endDate 结束日期（可选）
   * @returns 医嘱数组
   */
  public async readOrders(
    patientId?: string,
    startDate?: string,
    endDate?: string
  ): Promise<Order[]> {
    const url = `${this.config.apiUrl}/orders`;
    const params: Record<string, string> = {};

    if (patientId) params.patientId = patientId;
    if (startDate) params.startDate = startDate;
    if (endDate) params.endDate = endDate;

    try {
      const response = await axios.get(url, {
        params,
        headers: this.buildHeaders(),
        timeout: this.config.timeout,
      });

      return this.mapToOrders(response.data);
    } catch (error) {
      if (axios.isCancel(error)) {
        throw new Error(`HIS API请求超时: ${this.config.timeout}ms`);
      }
      throw new Error(`HIS API请求失败: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * 从HIS API读取单个患者的完整医嘱列表
   * @param patientId 患者ID
   * @returns 医嘱数组
   */
  public async readPatientOrders(patientId: string): Promise<Order[]> {
    return this.readOrders(patientId);
  }

  /**
   * 构建请求头
   */
  private buildHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (this.config.token) {
      headers['Authorization'] = `Bearer ${this.config.token}`;
    } else if (this.config.username && this.config.password) {
      const auth = Buffer.from(`${this.config.username}:${this.config.password}`).toString(
        'base64'
      );
      headers['Authorization'] = `Basic ${auth}`;
    }

    return headers;
  }

  /**
   * 将API响应数据映射为Order对象
   */
  private mapToOrders(data: any): Order[] {
    if (!data || !Array.isArray(data)) {
      return [];
    }

    return data.map((item: any, index: number) => ({
      id: item.id || `order-${index}`,
      patientId: item.patientId || item.patient_id || item.patientId || 'unknown',
      orderId: item.orderId || item.order_id || item.orderNo || `ord-${index}`,
      orderType: this.mapOrderType(item.orderType || item.order_type || item.type),
      itemCode: item.itemCode || item.item_code || item.code || '',
      itemName: item.itemName || item.item_name || item.name || '',
      dose: item.dose || item.dose_amount || item.dosage || '',
      frequency: item.frequency || item.frequency_name || item.freq || '',
      route: item.route || item.administration_route || item.route_name || '',
      startDate: item.startDate || item.start_date || item.orderDate || '',
      endDate: item.endDate || item.end_date || '',
      creator: item.creator || item.created_by || item.operator || '',
      createTime: item.createTime || item.create_time || item.orderTime || '',
      price: item.price !== undefined ? parseFloat(item.price) : undefined,
      quantity: item.quantity !== undefined ? parseFloat(item.quantity) : undefined,
      unit: item.unit || item.unit_name || item.units || '',
      deptName: item.deptName || item.dept_name || item.department || '',
      doctorName: item.doctorName || item.doctor_name || item.physician || '',
    }));
  }

  /**
   * 映射医嘱类型
   */
  private mapOrderType(type: string): 'medication' | 'check' | 'material' | 'other' {
    const lower = type.toLowerCase();
    if (lower.includes('medication') || lower.includes('药') || lower.includes('药品')) {
      return 'medication';
    } else if (lower.includes('check') || lower.includes('检查') || lower.includes('检验')) {
      return 'check';
    } else if (lower.includes('material') || lower.includes('耗材') || lower.includes('材料')) {
      return 'material';
    } else {
      return 'other';
    }
  }

  /**
   * 测试HIS API连接
   */
  public async testConnection(): Promise<boolean> {
    try {
      const response = await axios.get(`${this.config.apiUrl}/health`, {
        headers: this.buildHeaders(),
        timeout: 5000,
      });
      return response.status === 200;
    } catch (error) {
      return false;
    }
  }
}

/**
 * 创建HIS读取器实例
 */
export function createHisReader(config: HisReaderConfig = {}): HisReader {
  return new HisReader(config);
}
