# Contributing to Medical Order Risk Previewer

感谢您对 Medical Order Risk Previewer 项目的支持和贡献！本文档提供了贡献指南。

## Code of Conduct

请尊重项目维护者和社区成员。我们欢迎来自所有背景的贡献者。

## How to Contribute

### Report Bugs

报告 bug 时，请包含：

- 详细描述问题
- 期望的行为
- 实际行为
- 操作步骤
- 环境信息（Node.js 版本、操作系统等）

### Suggest Enhancements

建议增强功能时，请包含：

- 功能描述
- 使用场景
- 可能的实现方案

### Pull Requests

1. Fork 项目
2. 创建特性分支 (`git checkout -b feature/amazing-feature`)
3. 提交更改 (`git commit -m 'Add some amazing feature'`)
4. 推送到分支 (`git push origin feature/amazing-feature`)
5. 打开 Pull Request

## Development Process

### Setting Up

```bash
cd medical-order-risk-previewer
npm install
```

### Running Tests

```bash
# 单元测试
npm run test:unit

# 集成测试
npm run test:integration

# E2E测试
npm run test:e2e

# 运行所有测试
npm test
```

### Code Quality

```bash
# ESLint 检查
npm run lint

# 代码格式化
npm run format

# TypeScript 编译检查
npx tsc --noEmit
```

### Building

```bash
# 构建项目
npm run build

# 开发模式运行
npm run dev
```

## Coding Standards

- 遵循项目现有的代码风格
- 使用单引号
- 使用 2 个空格缩进
- 语句末尾加分号
- 添加必要的 JSDoc 注释
- 编写测试覆盖新代码

## Git Commit Messages

使用以下格式：

```
<type>(<scope>): <subject>

<body>

<footer>
```

Types:
- `feat`: 新功能
- `fix`: Bug 修复
- `docs`: 文档更改
- `style`: 代码格式更改（不影响代码运行）
- `refactor`: 代码重构
- `perf`: 性能优化
- `test`: 测试相关
- `chore`: 构建过程或辅助工具的变动

Example:
```
feat(api): add DIP prediction endpoint

- Implements POST /api/v1/dip/predict
- Includes caching support
- Adds validation for input data
```

## Questions?

欢迎在 GitHub Issues 中提问。
