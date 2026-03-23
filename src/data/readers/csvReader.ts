import * as fs from 'fs';
import * as csvParse from 'csv-parse/sync';

import { Order, OrderType } from '../../types/order';

/**
 * 解析CSV格式的医嘱数据
 * @param filePath CSV文件路径
 * @returns 医嘱数组
 */
export function parseCsvOrders(filePath: string): Order[] {
  if (!fs.existsSync(filePath)) {
    throw new Error(`文件不存在: ${filePath}`);
  }

  const content = fs.readFileSync(filePath, 'utf-8');

  try {
    // 使用csv-parse解析
    const records: any[] = csvParse.parse(content, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    });

    return records.map((record, index) => ({
      id: record.id || `order-${index}`,
      patientId: record.patientId || record.patient_id || 'unknown',
      orderId: record.orderId || record.order_id || `ord-${index}`,
      orderType: mapOrderType(record.orderType || record.order_type || record.type),
      itemCode: record.itemCode || record.item_code || record.code || '',
      itemName: record.itemName || record.item_name || record.name || '',
      dose: record.dose || record.dose_amount || '',
      frequency: record.frequency || record.frequency_name || '',
      route: record.route || record.administration_route || '',
      startDate: record.startDate || record.start_date || '',
      endDate: record.endDate || record.end_date || '',
      creator: record.creator || record.created_by || '',
      createTime: record.createTime || record.create_time || '',
      price: record.price ? parseFloat(record.price) : undefined,
      quantity: record.quantity ? parseFloat(record.quantity) : undefined,
      unit: record.unit || record.unit_name || '',
      deptName: record.deptName || record.dept_name || '',
      doctorName: record.doctorName || record.doctor_name || '',
    }));
  } catch (error) {
    throw new Error(`CSV解析失败: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * 映射医嘱类型
 */
function mapOrderType(type: string): OrderType {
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
