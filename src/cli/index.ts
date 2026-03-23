import { Command } from 'commander';
import * as path from 'path';

import { createAnalyzer, type AnalysisOptions } from '../engine';
import { parseJsonOrders, parseCsvOrders, createHisReader } from '../data/index';
import { createJsonReporter, createCsvReporter, createTextReporter } from './reporters';
import { VERSION } from '../constants';

/**
 * CLI 入口
 */
export function createCli(): Command {
  const program = new Command();

  program
    .name('order-risk-preview')
    .description('医嘱医保风险预筛器 - Medical Order Risk Previewer')
    .version(VERSION);

  // 分析命令
  program
    .command('analyze')
    .description('分析医嘱数据')
    .argument('[input]', '输入文件路径或HIS API地址')
    .option('-o, --output <path>', '输出报告路径')
    .option('-f, --format <type>', '输出格式: json, csv, text', 'text')
    .option('-v, --verbose', '详细输出日志')
    .option('--include-controls', '包含LLM控制台输出')
    .option('--risk-only', '只显示高风险医嘱')
    .action(async (input, options) => {
      try {
        await runAnalyze(input, options);
      } catch (error) {
        console.error('错误:', error);
        process.exit(1);
      }
    });

  // 版本命令
  program
    .command('version')
    .description('显示版本号')
    .action(() => {
      console.log(VERSION);
      process.exit(0);
    });

  // 帮助命令
  program
    .command('help')
    .description('显示帮助信息')
    .action(() => {
      program.help();
    });

  return program;
}

/**
 * 运行分析命令
 */
async function runAnalyze(input: string | undefined, options: any): Promise<void> {
  const verbose = options.verbose || false;
  const format = options.format || 'text';
  const output = options.output || '';
  const riskOnly = options.riskOnly || false;

  if (verbose) {
    console.log('开始分析医嘱数据...');
    console.log(`输出格式: ${format}`);
    console.log(`输入源: ${input || 'stdin'}`);
  }

  // 读取医嘱数据
  const orders = await loadOrders(input, verbose);
  if (verbose) {
    console.log(`共读取 ${orders.length} 条医嘱`);
  }

  // 分析医嘱
  const analyzer = createAnalyzer();
  const results = analyzer.analyzeOrders(orders);

  // 过滤高风险（如果指定）
  let filteredResults = results;
  if (riskOnly) {
    filteredResults = analyzer.getHighRiskOrders(results);
    if (verbose) {
      console.log(`高风险医嘱: ${filteredResults.length} 条`);
    }
  }

  // 生成摘要
  const summary = analyzer.getSummary(filteredResults);

  // 生成报告
  let report = '';
  if (format === 'json') {
    const reporter = createJsonReporter();
    const jsonReport = reporter.generate(filteredResults, summary);
    report = reporter.toString(jsonReport);
  } else if (format === 'csv') {
    const reporter = createCsvReporter();
    report = reporter.toString(filteredResults, summary);
  } else {
    const reporter = createTextReporter();
    report = reporter.toString(filteredResults, summary);
  }

  // 输出报告
  if (output) {
    const fs = require('fs');
    fs.writeFileSync(output, report, 'utf-8');
    console.log(`报告已保存到: ${output}`);
  } else {
    console.log(report);
  }
}

/**
 * 加载医嘱数据
 */
async function loadOrders(input: string | undefined, verbose: boolean): Promise<any[]> {
  if (!input) {
    // 从 stdin 读取
    const fs = require('fs');
    const content = fs.readFileSync(0, 'utf-8'); // 读取 stdin
    const data = JSON.parse(content);
    return Array.isArray(data) ? data : data.orders || [];
  }

  // 检查是否是 URL
  if (input.startsWith('http://') || input.startsWith('https://')) {
    if (verbose) {
      console.log('从 HIS API 读取数据...');
    }
    const { createHisReader } = require('../data');
    const reader = createHisReader({ apiUrl: input });
    return reader.readOrders();
  }

  // 读取文件
  const fs = require('fs');
  const filePath = path.resolve(input);

  if (!fs.existsSync(filePath)) {
    throw new Error(`文件不存在: ${filePath}`);
  }

  const ext = path.extname(filePath).toLowerCase();

  if (ext === '.json') {
    return parseJsonOrders(filePath);
  } else if (ext === '.csv') {
    return parseCsvOrders(filePath);
  } else {
    throw new Error(`不支持的文件格式: ${ext}`);
  }
}

// 导出 CLI
export const cli = createCli();
