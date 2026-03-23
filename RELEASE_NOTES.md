# Medical Order Risk Previewer - 发布说明

## v1.0.0 (2026-03-24)

### 项目概述

Medical Order Risk Previewer (医嘱医保风险预筛器) 是一个帮助医院信息系统(HIS)识别医保拒付风险的工具。它通过分析医嘱数据，结合医保拒付规则库，使用 AI 模拟医保审核员进行预审，提前识别可能拒付的医嘱项目。

### 主要功能

#### CLI 命令行工具
- 批量分析医嘱数据（支持 JSON、CSV 格式）
- 支持从 HIS 系统 API 直接读取数据
- 多种输出格式：JSON、CSV、Markdown
- 风险等级分类：低风险（0-30）、中风险（31-60）、高风险（61-100）
- 支持 LLM 对话生成拒付原因解释和改进建议

#### Web 界面
- 现代化的 React + Vite + Tailwind CSS 前端
- 拖拽上传医嘱数据
- 可视化的风险分析结果展示
- 汇总统计卡片和风险分布图表
- LLM 对话展示组件（聊天界面形式）
- 规则浏览和搜索功能

#### 后端 API 服务
- RESTful API 设计
- `/api/v1/orders` - 医嘱管理
- `/api/v1/analyze` - 分析接口
- `/api/v1/rules` - 规则管理
- `/api/v1/export/pdf` - PDF 导出
- `/api/v1/export/md` - Markdown 导出
- `/api/v1/monitor` - 性能监控

### 核心模块

1. **数据读取模块**
   - CSV 文件解析
   - JSON 文件解析
   - HIS 系统 API 对接

2. **规则引擎**
   - 药品限制规则（抗生素、微生物检测等）
   - 检查指征规则（检查频次、适应症等）
   - 耗材使用规范（高值耗材审批等）
   - 通用规则（医保目录匹配、自付比例等）

3. **LLM 对话生成**
   - 基于 Anthropic API
   - 医保审核员角色模拟
   - 拒付原因解释生成
   - 改进建议生成

4. **优化功能**
   - LLM 调用缓存（避免重复请求）
   - 规则索引优化（加速匹配）
   - 流式处理（支持大批量数据）
   - 超时控制和重试机制
   - 性能监控

### 技术栈

- **后端**: TypeScript + Node.js + Express
- **前端**: React + Vite + Tailwind CSS
- **AI**: Anthropic SDK
- **构建工具**: TypeScript Compiler、Vite
- **测试**: Jest + Supertest + Playwright
- **日志**: Winston + winston-daily-rotate-file

### 安装和使用

#### CLI 使用

```bash
# 安装
npm install

# 分析医嘱数据
npm run cli analyze data/sample-orders.json --format json --output report.json

# 查看帮助
npm run cli -- --help
```

#### Web 使用

```bash
# 启动后端 API
npm run dev

# 启动前端（新终端）
npm run web:dev

# 构建前端
npm run web:build
```

#### Docker（可选）

```bash
# 构建镜像
docker build -t order-risk-preview .

# 运行容器
docker run -p 3000:3000 order-risk-preview
```

### 文件结构

```
medical-order-risk-previewer/
├── bin/                    # CLI 入口
├── src/                    # 源代码
│   ├── api/               # API 服务
│   │   ├── controllers/   # 控制器
│   │   ├── middleware/    # 中间件
│   │   └── types.ts       # 类型定义
│   ├── cli/               # CLI 工具
│   │   ├── reporters/     # 报告生成器
│   │   └── index.ts
│   ├── data/              # 数据处理
│   │   └── readers/       # 数据读取器
│   ├── engine/            # 规则引擎
│   ├── llm/               # LLM 对话模块
│   ├── optimization/      # 性能优化
│   ├── types/             # 全局类型
│   └── utils/             # 工具函数
├── src/web/               # Web 前端
│   ├── components/        # React 组件
│   ├── pages/             # 页面路由
│   └── hooks/             # 自定义 Hooks
├── data/                  # 数据文件
│   └── rules/             # 医保规则库
├── docs/                  # 文档
│   ├── installation.md
│   ├── configuration.md
│   ├── usage-cli.md
│   ├── usage-web.md
│   └── api.md
├── tests/                 # 测试文件
├── logs/                  # 日志文件
├── package.json
├── tsconfig.json
└── README.md
```

### 配置文件

- `.env.example` - 环境变量示例
- `tsconfig.json` - TypeScript 配置
- `tailwind.config.js` - Tailwind CSS 配置
- `vite.config.ts` - Vite 配置

### 开发命令

```bash
# 构建 TypeScript
npm run build

# 启动开发服务器
npm run dev

# 运行测试
npm test

# 运行 ESLint
npm run lint

# 格式化代码
npm run format
```

### 已知限制

- LLM 功能需要配置 Anthropic API Key
- HIS 系统 API 对接需要具体的接口文档
- 部分高级功能（如 DIP 预推断、费用分析）需要额外配置

### 未来计划

- [ ] 支持更多数据源（Excel、数据库）
- [ ] 增强 DIP 分组预推断
- [ ] 费用合理性分析
- [ ] 批量任务队列处理
- [ ] WebSocket 实时通知
- [ ] 更多导出格式（Word、Excel）
- [ ] 规则可视化编辑器

### 贡献

欢迎提交 Issue 和 Pull Request！

### 许可证

MIT License

### 支持作者

如果您觉得这个项目对您有帮助，欢迎打赏支持！
Wechat:gdgdmp
![Buy Me a Coffee](buymeacoffee.png)

**Buy me a coffee (crypto)**

| 币种 | 地址 |
|------|------|
| BTC | `bc1qc0f5tv577z7yt59tw8sqaq3tey98xehy32frzd` |
| ETH / USDT | `0x3b7b6c47491e4778157f0756102f134d05070704` |
| SOL | `6Xuk373zc6x6XWcAAuqvbWW92zabJdCmN3CSwpsVM6sd` |
