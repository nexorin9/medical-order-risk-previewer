/**
 * 性能基准测试脚本
 * 测试 1000 条医嘱的处理时间
 */

import { createAnalyzer } from '../src/engine';
import { type OrderType } from '../src/types/order';
import { parseJsonOrders } from '../src/data/readers/jsonReader';
import * as fs from 'fs';
import * as path from 'path';

/**
 * 生成样本医嘱数据
 */
function generateSampleOrders(count: number) {
  const orders: any[] = [];
  const orderTypes: OrderType[] = ['medication', 'check', 'material', 'other'];
  const itemNames = [
    '普通内科检查', '抗生素治疗', '心电图检查', '血常规', '尿常规',
    'X光检查', 'CT检查', 'B超检查', '磁共振', '手术治疗',
    '麻醉药品', '镇痛药物', '维生素补充', '营养补充', '注射液'
  ];
  const doses = ['10mg', '20mg', '50mg', '100mg', '200mg', '1片', '2片', '3片'];
  const frequencies = ['每日一次', '每日两次', '每日三次', '每8小时一次', '每4小时一次', '必要时'];
  const routes = ['口服', '静脉注射', '肌肉注射', '皮下注射', '外用'];

  for (let i = 0; i < count; i++) {
    orders.push({
      id: `order-${i + 1}`,
      patientId: `patient-${(i % 100) + 1}`,
      orderId: `ord-${i + 1}`,
      orderType: orderTypes[i % orderTypes.length],
      itemCode: `ITEM-${(1000 + i).toString()}`,
      itemName: itemNames[i % itemNames.length],
      dose: doses[i % doses.length],
      frequency: frequencies[i % frequencies.length],
      route: routes[i % routes.length],
      startDate: `2024-01-${String((i % 28) + 1).padStart(2, '0')}`,
      endDate: `2024-01-${String((i % 28) + 15).padStart(2, '0')}`,
      creator: `user-${(i % 50) + 1}`,
      createTime: new Date().toISOString(),
    });
  }

  return orders;
}

/**
 * 运行性能测试
 */
async function runBenchmark() {
  console.log('=== 性能基准测试 ===');
  console.log('');

  // 生成 1000 条医嘱
  console.log('生成 1000 条医嘱数据...');
  const orders = generateSampleOrders(1000);

  // 保存到文件（可选）
  const sampleFilePath = path.join(__dirname, '../data/sample-orders.json');
  fs.mkdirSync(path.dirname(sampleFilePath), { recursive: true });
  fs.writeFileSync(
    sampleFilePath,
    JSON.stringify({ orders }, null, 2)
  );
  console.log(`样本数据已保存到: ${sampleFilePath}`);
  console.log('');

  // 创建分析器
  console.log('创建分析器...');
  const analyzer = createAnalyzer();

  // 开始计时
  const startTime = process.hrtime.bigint();
  console.log('开始分析 1000 条医嘱...');
  console.log('');

  // 分析医嘱
  const results = analyzer.analyzeOrders(orders);

  // 结束计时
  const endTime = process.hrtime.bigint();
  const durationMs = Number(endTime - startTime) / 1000000;
  const durationSeconds = durationMs / 1000;

  // 输出结果
  console.log('');
  console.log('=== 测试结果 ===');
  console.log(`处理总时间: ${durationMs.toFixed(2)} ms`);
  console.log(`处理速度: ${durationSeconds.toFixed(3)} 秒`);
  console.log(`每条医嘱平均耗时: ${(durationMs / 1000).toFixed(2)} ms`);
  console.log('');

  // 检查是否达标（30秒）
  const targetMs = 30 * 1000; // 30秒
  const passed = durationMs < targetMs;
  console.log(`性能目标: < ${targetMs} ms`);
  console.log(`测试结果: ${passed ? '通过 ✅' : '未通过 ❌'}`);
  console.log('');

  // 摘要统计
  const summary = analyzer.getSummary(results);
  console.log('=== 摘要统计 ===');
  console.log(`总医嘱数: ${summary.totalOrders}`);
  console.log(`高风险数: ${summary.highRiskCount}`);
  console.log(`中风险数: ${summary.mediumRiskCount}`);
  console.log(`低风险数: ${summary.lowRiskCount}`);
  console.log(`平均风险评分: ${summary.averageRiskScore.toFixed(2)}`);
  console.log(`匹配规则总数: ${summary.rulesMatchedCount}`);
  console.log('');

  // 规则统计
  const ruleStats = analyzer.getRuleEngine().getRuleStats();
  console.log('=== 规则统计 ===');
  console.log(`总规则数: ${ruleStats.total}`);

  return passed;
}

// 运行测试
runBenchmark().then((passed) => {
  process.exit(passed ? 0 : 1);
}).catch((error) => {
  console.error('测试失败:', error);
  process.exit(1);
});
