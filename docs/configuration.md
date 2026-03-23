# 配置指南

## 环境变量配置

### 必填项

| 变量名 | 说明 | 示例 |
|--------|------|------|
| `ANTHROPIC_API_KEY` | Anthropic API密钥 | `sk-ant-xxx` |

### 可选项

| 变量名 | 说明 | 默认值 |
|--------|------|--------|
| `API_PORT` | API服务端口 | `3000` |
| `API_HOST` | API服务主机 | `localhost` |
| `LLM_MODEL` | LLM模型名称 | `claude-3-5-sonnet-20240620` |
| `LLM_TEMPERATURE` | LLM温度参数 | `0.7` |
| `LLM_MAX_TOKENS` | LLM最大输出token | `4096` |
| `LOG_LEVEL` | 日志级别 | `info` |
| `LOG_MAX_FILES` | 日志文件保留数量 | `30` |

## 规则库配置

### 规则文件位置

```
data/rules/
├── drugs/           # 药品规则
│   └── common-rules.json
├── checks/          # 检查规则
│   └── common-rules.json
├── materials/       # 耗材规则
│   └── common-rules.json
└── general/         # 通用规则
    └── common-rules.json
```

### 规则格式

```json
{
  "id": "DRUG_ANTIBIOTIC_001",
  "category": "drugs",
  "name": "抗生素使用限制",
  "description": "无指征使用抗生素',
  "type": "prohibition",
  "condition": {
    "itemNames": ["头孢类抗生素", "青霉素类抗生素"],
    "diagnosisRequired": true
  },
  "violationType": "missing-indication",
  "riskScore": 80,
  "explanation": "该药品使用需要明确的感染指征，请确认是否有相关诊断",
  "suggestion": "请补充感染相关诊断码或临床描述"
}
```

### 规则类型

- `prohibition`：禁止性规则
- `requirement`：必须满足规则
- `recommendation`：建议性规则
- `limitation`：限制性规则

## LLM配置

### 模型选择

推荐使用Claude 3.5 Sonnet：

```
LLM_MODEL=claude-3-5-sonnet-20240620
```

### 温度参数说明

| 温度值 | 特点 | 适用场景 |
|--------|------|----------|
| 0.0 | 确定性强，重复性高 | 规则匹配、数据提取 |
| 0.5 | 平衡 | 一般对话分析 |
| 0.7 | 有创造性，保持相关 | 医保审核对话 |
| 1.0 | 高度创造 | 创意生成 |

## Web前端配置

### Vite配置

编辑 `src/web/vite.config.ts`：

```typescript
export default defineConfig({
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
});
```

## 日志配置

### 日志级别

| 级别 | 说明 |
|------|------|
| `error` | 仅错误 |
| `warn` | 警告及以上 |
| `info` | 信息及以上 |
| `debug` | 调试信息 |

### 日志输出

日志文件默认输出到 `logs/` 目录，按天轮转。

## 高级配置

### 缓存配置

规则数据 caching 5 分钟，可编辑 `src/api/controllers/rulesController.ts` 修改。

### 请求限制

API服务默认无限制，可通过中间件添加速率限制。
