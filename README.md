# 医嘱医保风险预筛器 - Medical Order Risk Previewer

从HIS系统获取医嘱数据，构建医保拒付规则库，用LLM对话模拟医保审核员进行预审，提前识别可能拒付的医嘱项目，支持CLI批量分析和Web单条详情查看。

![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5+-blue.svg)
![License](https://img.shields.io/badge/License-MIT-blue.svg)

## 特性

- **医嘱数据读取**：支持CSV、JSON、HIS API三种数据源
- **医保拒付规则库**：包含药品限制、检查指征、耗材使用规范等规则
- **规则引擎分析**：自动匹配规则，计算拒付风险评分（0-100）
- **LLM模拟审核**：调用Anthropic API生成医保审核员对话，提供拒付原因和改进建议
- **CLI批量分析**：支持命令行批量处理医嘱数据
- **Web界面查看**：现代化Web界面，实时查看分析结果和LLM对话

## 项目结构

```
medical-order-risk-previewer/
├── src/
│   ├── cli/           # CLI入口和报告生成器
│   ├── api/           # Express API服务
│   ├── engine/        # 规则引擎核心逻辑
│   ├── llm/           # LLM配置和对话生成
│   ├── utils/         # 工具函数
│   └── data/          # 数据读取模块
├── data/
│   ├── rules/         # 医保拒付规则库
│   └── dip/           # DIP分组规则库
├── test/              # 测试文件
└── docs/              # 文档
```

## 安装

```bash
cd medical-order-risk-previewer
npm install
```

## 配置

复制 `.env.example` 到 `.env` 并填写必要的配置：

```bash
cp .env.example .env
```

在 `.env` 中配置：

```env
# Anthropic API Key
ANTHROPIC_API_KEY=your_api_key_here

# API服务器端口
PORT=3000
```

## 使用

### CLI模式

```bash
# 查看帮助
npm run cli -- --help

# 分析医嘱数据
npm run cli -- analyze --input data/sample-orders.json --format json --output report.json

# 详细模式
npm run cli -- analyze --input data/sample-orders.json --format text --output report.md --verbose
```

### Web模式

```bash
# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 启动生产服务器
npm start
```

## API文档

详细API文档请参考 `docs/api-docs.md`

## 支持作者

如果您觉得这个项目对您有帮助，欢迎打赏支持！
Wechat:gdgdmp
![Buy Me a Coffee](buymeacoffee.png)

**Buy me a coffee (crypto)**

| 币种 | 地址 |
|------|------|
| BTC | `bc1qc0f5tv577z7yt59tw8sqaq3tey98xehy32frzd` |
| ETH / USDT | `0x3b7b6c47491e4778157f0756102f134d05070704` |
| SOL | `6Xuk373zc6x6XWcAAuqvbWW92zabJdCmN3CSwpsVM6sd` |