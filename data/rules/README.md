# 医保拒付规则库说明

## 概述

本规则库用于医嘱医保风险预筛，帮助提前识别可能被医保拒付的医嘱项目。规则库涵盖了药品、检查、耗材和通用四大类医保审核规则。

## 目录结构

```
data/rules/
├── drugs/          # 药品拒付规则
├── checks/         # 检查项目拒付规则
├── materials/      # 耗材使用规范规则
├── general/        # 通用医保规则
├── rule-schema.json  # 规则JSON Schema定义
└── README.md       # 本文件
```

## 规则结构

每条规则包含以下字段：

| 字段 | 类型 | 说明 |
|------|------|------|
| id | string | 规则唯一标识符 |
| name | string | 规则名称 |
| type | string | 规则类型（条件/流程/频率/限制等） |
| category | string | 规则子分类 |
| ruleCode | string | 规则代码 |
| description | string | 规则详细描述 |
| violationType | string | 违规类型 |
| riskLevel | string | 拒付风险等级（low/medium/high）|
| applicableTo | array | 适用医嘱类型列表 |
| condition | object | 规则条件定义 |
| explanation | string | 拒付原因解释 |
| suggestion | string | 改进建议 |
| references | array | 参考依据 |

## 风险等级

| 等级 | 评分范围 | 说明 |
|------|---------|------|
| low | 0-30 | 轻微风险，可能可以通过说明解决 |
| medium | 31-60 | 中等风险，需要重点关注 |
| high | 61-100 | 高风险，几乎必然被拒付 |

## 规则类型

### 药品类规则 (drugs)
- 抗生素使用限制
- 微生物检测前提
- 中药注射剂使用限制
- 营养补充剂使用限制
- 处方量限制
- 医保目录匹配

### 检查类规则 (checks)
- 检查指征不明确
- 重复检查限制
- 大型设备检查无障碍指征
- 检验项目重复
- 特检项目适应症
- 检查与诊断不符

### 耗材类规则 (materials)
- 高值耗材审批流程
- 一次性耗材重复使用
- 耗材与适应症不符
- 耗材记录不全
- 耗材与手术类型不符
- 进口耗材批准文号

### 通用规则 (general)
- 医保目录匹配
- 结算 multipart 匹配
- 自付比例异常
- 超限额结算
- 医保编码错误
- 诊断编码与医嘱不符
- 重复收费
- 无资质人员操作
- 病历缺失

## 规则使用

### 加载规则

```typescript
import * as fs from 'fs';
import { RuleDatabase } from '../engine/rule-engine';

// 读取规则文件
const drugRules = JSON.parse(
  fs.readFileSync('data/rules/drugs/common-rules.json', 'utf8')
);
```

### 匹配规则

规则引擎会自动将医嘱与规则库进行匹配，计算拒付风险评分。

```typescript
const analyzer = new RiskAnalyzer();
const results = analyzer.analyze(orders);
```

### 更新规则

规则库采用 JSON 格式存储，可手动编辑或通过管理界面更新。

## 规则维护

### 新增规则

1. 在对应分类目录下创建新规则 JSON
2. 确保规则符合 JSON Schema
3. 更新规则版本号
4. 测试规则匹配逻辑

### 版本管理

规则库遵循语义化版本：
- Major：规则结构变更
- Minor：新增规则
- Patch：规则修正

## 参考依据

本规则库参考以下文件制定：
- 国家医保药品目录
- 医保医疗服务项目目录
- 抗菌药物临床应用指导原则
- 医疗器械使用质量监督管理办法
- 医保结算管理规范
- 医疗机构医保管理办法

## 更新日志

### v1.0.0 (2026-03-24)
- 初始版本发布
- 包含药品、检查、耗材、通用四大类规则
- 共计28条核心规则