# Change Log

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-03-24

### Added
- Initial project structure and configuration
- CLI tool for analyzing medical orders
- Web API service with Express
- React+Vite web frontend
- LLM-based risk analysis using Anthropic API
- Rule engine for医保拒付 detection
- Multiple output formats (JSON, CSV, Markdown)
- LLM call caching for performance
- Batch analysis with job queue
- DIP group prediction
- Price合理性 analysis
- Config management interface
- Comprehensive documentation

### Features
- 农医嘱数据读取（CSV, JSON, HIS API）
- 医保拒付规则库
- LLM对话模拟医保审核员
- CLI批量分析和Web单条查看
- 风险等级分类（低/中/高）
- PDF和Markdown导出
- 性能优化（缓存、流式处理、超时控制）

## [Unreleased] - Planned Features

### Planned
- WebSocket for real-time batch processing updates
- Advanced rule visual editor
- Comparison with actual DIP groups
- Historical trend analysis
- Export to multiple formats (Excel, Word)
