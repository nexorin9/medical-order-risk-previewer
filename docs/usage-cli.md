# CLI使用指南

## 基本用法

```bash
# 查看版本
npm run cli -- --version

# 查看帮助
npm run cli -- --help

# 执行分析
npm run cli -- analyze <input-file> [options]
```

## 命令说明

### analyze - 分析医嘱

对医嘱数据进行医保拒付风险分析。

```bash
npm run cli -- analyze <input> [options]
```

#### 参数

| 参数 | 说明 | 类型 | 示例 |
|------|------|------|------|
| `<input>` | 输入文件路径或HIS API地址 | string | `data/sample-orders.json` |
| `--output` | 输出文件路径 | string | `result.json` |
| `--format` | 输出格式：json、csv、text | string | `json` |
| `--verbose` | 详细输出日志 | boolean |  |
| `--include-controls` | 是否生成LLM对话 | boolean |  |
| `--risk-only` | 只返回高风险医嘱 | boolean |  |

#### 输出格式

**JSON格式** (`--format json`)

```json
{
  "summary": {
    "totalOrders": 100,
    "highRisk": 5,
    "mediumRisk": 15,
    "lowRisk": 80
  },
  "highRiskOrders": [...],
  "allOrders": [...],
  "riskScores": {...}
}
```

**CSV格式** (`--format csv`)

```
订单ID,患者ID,项目名称,风险评分,风险等级,拒付原因
ORD001,PAT001,头孢曲松,85,高,无感染指征
```

**文本格式** (`--format text`)

Markdown格式的可读报告，包含汇总统计和详细列表。

## 示例

### 批量分析

```bash
# 分析JSON文件，输出JSON格式
npm run cli -- analyze data/sample-orders.json --format json --output result.json

# 分析CSV文件，输出文本格式到屏幕
npm run cli -- analyze data/orders.csv --format text

# 分析HIS API，包含LLM对话，只保存高风险
npm run cli -- analyze http://his-server/api/orders --include-controls --risk-only --format json --output high-risk-orders.json
```

### 配合grep使用

```bash
# 查找所有高风险医嘱
npm run cli -- analyze data/orders.json --format text | grep "高风险"

# 统计风险分布
npm run cli -- analyze data/orders.json --format json | jq '.summary'
```

## 输出说明

### 风险等级

| 等级 | 分数范围 | 说明 |
|------|----------|------|
| 低 | 0-30 | 基本无拒付风险 |
| 中 | 31-60 | 存在部分问题，可能拒付 |
| 高 | 61-100 | 很可能拒付，需重点关注 |

### 分析结果字段

| 字段 | 说明 |
|------|------|
| `orderId` | 医嘱ID |
| `patientId` | 患者ID |
| `itemName` | 项目名称 |
| `riskScore` | 风险评分 |
| `riskLevel` | 风险等级 |
| `violationTypes` | 违反的规则类型 |
| `explanation` | 拒付原因解释 |
| `suggestion` | 改进建议 |
| `llmConversation` | LLM审核对话（如启用） |

## 性能提示

- 大批量数据建议使用 `--format json`
- 使用 `--risk-only` 可减少输出量
- 启用 `--verbose` 可追踪进度

## 集成示例

### PowerShell

```powershell
# 批量处理多个文件
Get-ChildItem "data\*.json" | ForEach-Object {
    npm run cli -- analyze $_.FullName --format json --output "results\$($_.Name).json"
}
```

### Bash

```bash
# 批量处理
for file in data/*.json; do
    npm run cli -- analyze "$file" --format json --output "results/$(basename "$file").json"
done
```
