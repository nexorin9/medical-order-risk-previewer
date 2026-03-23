import { Command } from 'commander';

/**
 * CLI 选项接口
 */
export interface CliOptions {
  input?: string;
  output?: string;
  format?: 'json' | 'csv' | 'text';
  verbose?: boolean;
  help?: boolean;
  version?: boolean;
  includeControls?: boolean;
  riskOnly?: boolean;
}

/**
 * 解析命令行参数
 * @returns 命令行选项
 */
export function parseCliArgs(): CliOptions {
  const program = new Command();

  program
    .name('order-risk-preview')
    .description('医嘱医保风险预筛器 - Medical Order Risk Previewer')
    .version('1.0.0');

  program
    .option('-i, --input <path>', '输入文件路径或HIS API地址')
    .option('-o, --output <path>', '输出报告路径')
    .option('-f, --format <type>', '输出格式: json, csv, text', 'text')
    .option('-v, --verbose', '详细输出日志')
    .option('--include-controls', '包含LLM控制台输出')
    .option('--risk-only', '只显示高风险医嘱');

  program
    .command('analyze')
    .description('分析医嘱数据')
    .argument('[input]', '输入文件路径')
    .option('-o, --output <path>', '输出报告路径')
    .option('-f, --format <type>', '输出格式: json, csv, text', 'text')
    .option('-v, --verbose', '详细输出日志')
    .action((input, options) => {
      console.log('analyze command');
      process.exit(0);
    });

  program
    .command('version')
    .description('显示版本号')
    .action(() => {
      console.log('1.0.0');
      process.exit(0);
    });

  program
    .command('help')
    .description('显示帮助信息')
    .action(() => {
      program.help();
    });

  try {
    program.parse();
    return program.opts();
  } catch (error) {
    console.error('参数解析错误:', error);
    program.help();
    process.exit(1);
  }
}
