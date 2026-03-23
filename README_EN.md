# Medical Order Risk Previewer - 医嘱医保风险预筛器

Extract medical order data from HIS systems, build a medical insurance rejection rule library, use LLM to simulate medical insurance reviewers for pre-screening, identify potentially rejected medical order items in advance, and support CLI batch analysis and Web single-item detail viewing.

![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5+-blue.svg)
![License](https://img.shields.io/badge/License-MIT-blue.svg)

## Features

- **Medical Order Data Reading**: Supports three data sources - CSV, JSON, and HIS API
- **Medical Insurance Rejection Rule Library**: Contains rules for medication restrictions, examination indicators, and consumable usage standards
- **Rule Engine Analysis**: Automatically matches rules and calculates rejection risk scores (0-100)
- **LLM Simulated Review**: Calls Anthropic API to generate medical insurance reviewer conversations, providing rejection reasons and improvement suggestions
- **CLI Batch Analysis**: Supports command-line batch processing of medical order data
- **Web Interface Viewing**: Modern web interface for real-time viewing of analysis results and LLM conversations

## Project Structure

```
medical-order-risk-previewer/
├── src/
│   ├── cli/           # CLI entry point and report generator
│   ├── api/           # Express API server
│   ├── engine/        # Rule engine core logic
│   ├── llm/           # LLM configuration and conversation generation
│   ├── utils/         # Utility functions
│   └── data/          # Data reading modules
├── data/
│   ├── rules/         # Medical insurance rejection rule library
│   └── dip/           # DIP grouping rule library
├── test/              # Test files
└── docs/              # Documentation
```

## Installation

```bash
cd medical-order-risk-previewer
npm install
```

## Configuration

Copy `.env.example` to `.env` and fill in the necessary configuration:

```bash
cp .env.example .env
```

Configure in `.env`:

```env
# Anthropic API Key
ANTHROPIC_API_KEY=your_api_key_here

# API server port
PORT=3000
```

## Usage

### CLI Mode

```bash
# View help
npm run cli -- --help

# Analyze medical order data
npm run cli -- analyze --input data/sample-orders.json --format json --output report.json

# Verbose mode
npm run cli -- analyze --input data/sample-orders.json --format text --output report.md --verbose
```

### Web Mode

```bash
# Start development server
npm run dev

# Build production version
npm run build

# Start production server
npm start
```

## API Documentation

Detailed API documentation is available in `docs/api-docs.md`.

---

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
