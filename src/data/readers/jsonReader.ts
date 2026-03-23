import * as fs from 'fs';

import { Order } from '../../types/order';

/**
 * 解析JSON格式的医嘱数据
 * @param filePath JSON文件路径
 * @returns 医嘱数组
 */
export function parseJsonOrders(filePath: string): Order[] {
  if (!fs.existsSync(filePath)) {
    throw new Error(`文件不存在: ${filePath}`);
  }

  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const data = JSON.parse(content);

    // 支持两种格式
    // 格式1: 直接是数组
    if (Array.isArray(data)) {
      return (data).map((item: any, index: number) => ({
        id: item.id || `order-${index}`,
        patientId: item.patientId || item.patient_id || 'unknown',
        orderId: item.orderId || item.order_id || `ord-${index}`,
        orderType: item.orderType || item.order_type || item.type || 'other',
        itemCode: item.itemCode || item.item_code || item.code || '',
        itemName: item.itemName || item.item_name || item.name || '',
        dose: item.dose || item.dose_amount || '',
        frequency: item.frequency || item.frequency_name || '',
        route: item.route || item.administration_route || '',
        startDate: item.startDate || item.start_date || '',
        endDate: item.endDate || item.end_date || '',
        creator: item.creator || item.created_by || '',
        createTime: item.createTime || item.create_time || '',
        price: item.price !== undefined ? parseFloat(item.price) : undefined,
        quantity: item.quantity !== undefined ? parseFloat(item.quantity) : undefined,
        unit: item.unit || item.unit_name || '',
        deptName: item.deptName || item.dept_name || '',
        doctorName: item.doctorName || item.doctor_name || '',
      }));
    }

    // 格式2: 包含orders属性的对象
    if (data.orders && Array.isArray(data.orders)) {
      return (data.orders as any[]).map((item: any, index: number) => ({
        id: item.id || `order-${index}`,
        patientId: item.patientId || item.patient_id || 'unknown',
        orderId: item.orderId || item.order_id || `ord-${index}`,
        orderType: item.orderType || item.order_type || item.type || 'other',
        itemCode: item.itemCode || item.item_code || item.code || '',
        itemName: item.itemName || item.item_name || item.name || '',
        dose: item.dose || item.dose_amount || '',
        frequency: item.frequency || item.frequency_name || '',
        route: item.route || item.administration_route || '',
        startDate: item.startDate || item.start_date || '',
        endDate: item.endDate || item.end_date || '',
        creator: item.creator || item.created_by || '',
        createTime: item.createTime || item.create_time || '',
        price: item.price !== undefined ? parseFloat(item.price) : undefined,
        quantity: item.quantity !== undefined ? parseFloat(item.quantity) : undefined,
        unit: item.unit || item.unit_name || '',
        deptName: item.deptName || item.dept_name || '',
        doctorName: item.doctorName || item.doctor_name || '',
      }));
    }

    throw new Error('JSON格式不正确: 应该是数组或包含orders属性的对象');
  } catch (error) {
    throw new Error(`JSON解析失败: ${error instanceof Error ? error.message : String(error)}`);
  }
}
