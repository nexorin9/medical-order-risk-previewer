# DIP分组预推断功能文档

## 目录

- [概述](#概述)
- [什么是DIP分组](#什么是dip分组)
- [功能特点](#功能特点)
- [API参考](#api参考)
- [使用示例](#使用示例)
- [数据结构](#数据结构)
- [配置说明](#配置说明)

---

## 概述

DIP分组预推断功能是医嘱医保风险预筛器的重要组成部分，用于在医嘱开具后、医保申报前，基于患者的诊断和治疗信息，自动预测最终的DIP（Diagnosis-Intervention Packet，疾病干预分组）分组。

该功能可以帮助医院：

- **提前预判分组**：在医保申报前预知可能的DIP分组，便于成本核算
- **识别分组偏差**：及时发现预测分组与实际分组的差异
- **辅助临床路径**：根据DIP分组的权重和费用标准，优化诊疗方案
- **降低医保拒付风险**：通过提前识别潜在问题，减少医保审核不通过的情况

---

## 什么是DIP分组

DIP（Diagnosis-Intervention Packet，疾病干预分组）是中国医保支付方式改革的核心概念，是基于大数据的病种分组付费方法。

### DIP分组的特点

1. **基于真实世界数据**：以历史医保结算数据为基础，按疾病诊断和治疗方式分组
2. **动态调整**：根据医保政策和临床实践变化定期更新
3. **区域差异**：不同地区的DIP分组可能有所不同
4. **权重（DRG Weight）**：每个分组有对应的权重，反映资源消耗程度
5. **费用标准**：每个分组有平均费用和费用范围

### 示例DIP分组

| 分组代码 | 分组名称 | 类别 | 权重 | 平均费用(元) |
|----------|----------|------|------|--------------|
| BK10 | 呼吸系统感染 | 内科 | 0.85 | 8,500 |
| BR10 | 肺炎 | 内科 | 1.25 | 12,000 |
| BB10 | 脑梗死 | 神经内科 | 1.80 | 22,000 |
| BC10 | 冠心病 | 心血管内科 | 1.65 | 20,000 |
| BG10 | 骨折 | 骨科 | 1.40 | 16,000 |

---

## 功能特点

### 1. 智能预测

基于患者的：
- **诊断信息**：主诊断、次要诊断、并发症
- **手术/操作**：手术名称、操作编码
- **基本信息**：年龄、性别

自动匹配最合适的DIP分组。

### 2. 评分机制

预测结果包含：
- **预测分组**：最可能的DIP分组
- **置信度**：预测准确性评分（0-100）
- **支持证据**：用于预测的关键诊断和操作
- **备选分组**：其他可能的分组选项

### 3. 潜在问题识别

自动检测：
- **诊断与分组不匹配**：诊断不在分组包含范围内
- **缺少主诊断**：主诊断缺失影响分组准确性
- **临床路径偏差**：诊断与手术不匹配

### 4. 对比分析

支持：
- **预测 vs 实际**：与实际DIP分组对比
- **差异分析**：识别分组差异程度
- **风险评级**：低/中/高风险提示
- **改进建议**：提供合规优化建议

---

## API参考

### 1. 预测DIP分组

**POST** `/api/v1/dip/predict`

#### 请求体

```json
{
  "patientId": "P001",
  "diagnoses": [
    {
      "code": "J18.0",
      "name": "细菌性肺炎",
      "type": "main",
      "date": "2026-03-20",
      "deptName": "呼吸内科",
      "doctorName": "张医生"
    }
  ],
  "procedures": [
    {
      "code": "38.94",
      "name": "静脉输液",
      "date": "2026-03-20",
      "deptName": "呼吸内科",
      "doctorName": "张医生"
    }
  ],
  "age": 65,
  "gender": "M"
}
```

#### 请求参数说明

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| patientId | string | 是 | 患者ID |
| diagnoses | Array | 是 | 诊断列表 |
| procedures | Array | 是 | 手术/操作列表 |
| age | number | 是 | 患者年龄 |
| gender | 'M'\|'F'\|'O' | 是 | 性别：M男，F女，O其他 |

#### Diagnoses对象

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| code | string | 是 | 诊断编码（ICD-10） |
| name | string | 是 | 诊断名称 |
| type | 'main'\|'secondary'\|'complication' | 否 | 诊断类型，默认secondary |
| date | string | 否 | 诊断日期 |
| deptName | string | 否 | 科室名称 |
| doctorName | string | 否 | 医生姓名 |

#### Procedures对象

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| code | string | 是 | 手术/操作编码（ICD-9-CM-3） |
| name | string | 是 | 手术/操作名称 |
| date | string | 否 | 手术/操作日期 |
| deptName | string | 否 | 科室名称 |
| doctorName | string | 否 | 医生姓名 |
| anesthesiaType | 'none'\|'local'\|'regional'\|'general' | 否 | 麻醉类型 |
| durationMinutes | number | 否 | 手术时长（分钟） |

#### 响应示例

```json
{
  "success": true,
  "data": {
    "patientId": "P001",
    "prediction": {
      "predictedGroup": {
        "code": "BR10",
        "name": "肺炎",
        "category": "内科",
        "description": "各种类型肺炎，包括社区获得性肺炎和医院获得性肺炎",
        "includedDiagnoses": ["J13", "J14", "J15.0", ...],
        "excludedDiagnoses": ["J81.0", "J96.0", "I21.9"],
        "drgWeight": 1.25,
        "averageCost": 12000,
        "maxCost": 18000
      },
      "confidence": 85,
      "supportingEvidence": [
        {
          "type": "diagnosis",
          "content": "J18.0 - 细菌性肺炎",
          "relevanceScore": 85
        }
      ],
      "potentialIssues": [],
      "alternativeGroups": [
        {
          "code": "BK10",
          "name": "呼吸系统感染",
          "category": "内科",
          ...
        }
      ]
    }
  },
  "timestamp": "2026-03-24T10:30:00.000Z"
}
```

#### 响应参数说明

| 字段 | 类型 | 说明 |
|------|------|------|
| predictedGroup | Object | 预测的DIP分组 |
| confidence | number | 置信度（0-100） |
| supportingEvidence | Array | 支持预测的证据 |
| potentialIssues | Array | 潜在问题列表 |
| alternativeGroups | Array | 备选分组列表（前3名） |

---

### 2. DIP分组对比

**POST** `/api/v1/dip/compare`

用于对比预测分组与实际分组的差异。

#### 请求体

```json
{
  "patientId": "P001",
  "predictedCode": "BR10",
  "actualCode": "BK10",
  "diagnoses": [...],
  "procedures": [...]
}
```

#### 请求参数说明

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| patientId | string | 是 | 患者ID |
| predictedCode | string | 是 | 预测的DIP分组编码 |
| actualCode | string | 否 | 实际的DIP分组编码（留空则仅显示预测结果） |
| diagnoses | Array | 是 | 诊断列表 |
| procedures | Array | 是 | 手术/操作列表 |

#### 响应示例

```json
{
  "success": true,
  "data": {
    "patientId": "P001",
    "comparison": {
      "predictedGroup": {
        "code": "BR10",
        "name": "肺炎",
        ...
      },
      "actualGroup": {
        "code": "BK10",
        "name": "呼吸系统感染",
        ...
      },
      "isMatch": false,
      "difference": "预测分组 (肺炎) 与实际分组 (呼吸系统感染) 不一致",
      "riskLevel": "medium",
      "recommendation": "分组存在一定差异，建议核对临床路径与分组匹配度"
    }
  },
  "timestamp": "2026-03-24T10:30:00.000Z"
}
```

#### 响应参数说明

| 字段 | 类型 | 说明 |
|------|------|------|
| predictedGroup | Object | 预测的DIP分组 |
| actualGroup | Object \| undefined | 实际的DIP分组（如果提供了actualCode） |
| isMatch | boolean | 是否匹配 |
| difference | string | 差异描述 |
| riskLevel | 'low'\|'medium'\|'high' | 风险等级 |
| recommendation | string | 改进建议 |

**风险等级说明：**
- `low`: 分组匹配度良好
- `medium`: 分组存在一定差异
- `high`: 分组差异较大（类别不同或权重差异超过0.5）

---

### 3. 获取DIP分组列表

**GET** `/api/v1/dip/groups`

#### 查询参数

| 参数 | 类型 | 说明 |
|------|------|------|
| category | string | 按类别筛选（如：内科、外科、神经内科） |
| search | string | 搜索关键词（分组名称、编码、描述） |

#### 响应示例

```json
{
  "success": true,
  "data": {
    "groups": [
      {
        "code": "BR10",
        "name": "肺炎",
        "category": "内科",
        "description": "...",
        "drgWeight": 1.25,
        "averageCost": 12000
      }
    ],
    "stats": {
      "total": 12,
      "byCategory": {
        "内科": 5,
        "外科": 2,
        "神经内科": 1
      },
      "byAverageCostRange": {
        "0-5000": 1,
        "5000-10000": 3,
        "10000-15000": 4
      }
    }
  },
  "timestamp": "2026-03-24T10:30:00.000Z"
}
```

---

### 4. 获取DIP分组详情

**GET** `/api/v1/dip/groups/:code`

#### 路径参数

| 参数 | 类型 | 说明 |
|------|------|------|
| code | string | DIP分组编码 |

#### 响应示例

```json
{
  "success": true,
  "data": {
    "group": {
      "code": "BR10",
      "name": "肺炎",
      "category": "内科",
      "description": "各种类型肺炎，包括社区获得性肺炎和医院获得性肺炎",
      "includedDiagnoses": ["J13", "J14", "J15.0", "J15.1", "J15.7", "J15.8", "J15.9", "J16.0"],
      "excludedDiagnoses": ["J81.0", "J96.0", "I21.9"],
      "drgWeight": 1.25,
      "averageCost": 12000,
      "maxCost": 18000
    }
  },
  "timestamp": "2026-03-24T10:30:00.000Z"
}
```

---

### 5. 获取DIP分组统计

**GET** `/api/v1/dip/stats`

#### 响应示例

```json
{
  "success": true,
  "data": {
    "total": 12,
    "byCategory": {
      "内科": 5,
      "外科": 2,
      "神经内科": 1,
      "心血管内科": 1,
      "骨科": 1,
      "眼科": 1,
      "神经外科": 1,
      "普通外科": 1
    },
    "byAverageCostRange": {
      "0-5000": 1,
      "5000-10000": 3,
      "10000-15000": 4,
      "15000-20000": 2,
      "20000-": 2
    }
  },
  "timestamp": "2026-03-24T10:30:00.000Z"
}
```

---

### 6. 批量预测DIP分组

**POST** `/api/v1/dip/batch-predict`

用于一次性预测多个患者的DIP分组。

#### 请求体

```json
{
  "patients": [
    {
      "patientId": "P001",
      "diagnoses": [...],
      "procedures": [...],
      "age": 65,
      "gender": "M"
    },
    {
      "patientId": "P002",
      "diagnoses": [...],
      "procedures": [...],
      "age": 45,
      "gender": "F"
    }
  ]
}
```

#### 响应示例

```json
{
  "success": true,
  "data": {
    "results": [
      {
        "patientId": "P001",
        "prediction": {
          "predictedGroup": {...},
          "confidence": 85,
          ...
        }
      },
      {
        "patientId": "P002",
        "prediction": {
          "predictedGroup": {...},
          "confidence": 72,
          ...
        }
      }
    ]
  },
  "timestamp": "2026-03-24T10:30:00.000Z"
}
```

---

## 使用示例

### 示例1：单患者DIP预测

```bash
curl -X POST http://localhost:3000/api/v1/dip/predict \
  -H "Content-Type: application/json" \
  -d '{
    "patientId": "P20260324001",
    "diagnoses": [
      {
        "code": "I63.1",
        "name": "脑梗死",
        "type": "main",
        "date": "2026-03-24"
      }
    ],
    "procedures": [
      {
        "code": "38.93",
        "name": "静脉溶栓治疗",
        "date": "2026-03-24"
      }
    ],
    "age": 72,
    "gender": "M"
  }'
```

### 示例2：临床路径优化

```bash
# 预测当前路径的DIP分组
curl -X POST http://localhost:3000/api/v1/dip/predict \
  -H "Content-Type: application/json" \
  -d '{
    "patientId": "P20260324002",
    "diagnoses": [
      {"code": "K25.0", "name": "急性胃溃疡", "type": "main", "date": "2026-03-24"}
    ],
    "procedures": [
      {"code": "45.13", "name": "胃镜下止血", "date": "2026-03-24"}
    ],
    "age": 58,
    "gender": "M"
  }'

# 对比预测与实际分组
curl -X POST http://localhost:3000/api/v1/dip/compare \
  -H "Content-Type: application/json" \
  -d '{
    "patientId": "P20260324002",
    "predictedCode": "BA10",
    "actualCode": "BA10"
  }'
```

### 示例3：批量预筛

```bash
curl -X POST http://localhost:3000/api/v1/dip/batch-predict \
  -H "Content-Type: application/json" \
  -d '{
    "patients": [
      {
        "patientId": "P001",
        "diagnoses": [{"code": "J18.0", "name": "肺炎", "type": "main"}],
        "procedures": [{"code": "38.94", "name": "静脉输液"}],
        "age": 65, "gender": "M"
      },
      {
        "patientId": "P002",
        "diagnoses": [{"code": "I21.0", "name": "急性前壁心肌梗死", "type": "main"}],
        "procedures": [{"code": "36.06", "name": "冠状动脉支架植入术"}],
        "age": 70, "gender": "M"
      }
    ]
  }'
```

---

## 数据结构

### DIP分组数据文件

DIP分组规则库位于 `data/dip-rules/` 目录：

```
data/dip-rules/
├── dip-groups.json    # DIP分组数据（JSON格式）
└── dip-rules.ts       # DIP分组数据（TypeScript格式）
```

#### dip-groups.json 结构

```json
{
  "version": "1.0.0",
  "lastUpdated": "2026-03-24",
  "description": "国家医保DIP分组规则库（示例数据）",
  "groups": [
    {
      "code": "BR10",
      "name": "肺炎",
      "category": "内科",
      "description": "各种类型肺炎",
      "includedDiagnoses": ["J13", "J14", "J15.0", ...],
      "excludedDiagnoses": ["J81.0", "J96.0"],
      "drgWeight": 1.25,
      "averageCost": 12000,
      "maxCost": 18000
    }
  ]
}
```

---

## 配置说明

### 环境变量

DIP功能本身不需要特殊配置，但可以通过以下环境变量影响整体系统：

| 变量 | 说明 | 默认值 |
|------|------|--------|
| `PORT` | API服务端口 | `3000` |
| `CORS_ORIGIN` | CORS允许的域名 | `*` |

### 自定义DIP分组

如需添加自定义DIP分组，编辑 `data/dip-rules/dip-groups.json`：

```json
{
  "code": "BX00",
  "name": "自定义分组",
  "category": "其他",
  "description": "自定义的DIP分组",
  "includedDiagnoses": ["X00.0", "X00.1"],
  "excludedDiagnoses": ["Y00.0"],
  "drgWeight": 1.0,
  "averageCost": 10000
}
```

### 规则映射配置

诊断和手术到DIP分组的映射在 `data/dip-rules/dip-rules.ts` 中配置：

```typescript
export const diagnosisToDIPMap: Record<string, string[]> = {
  "J18": ["BK10", "BR10"],
  "I63": ["BB10"],
  // 添加新的映射...
};

export const procedureToDIPMap: Record<string, string[]> = {
  "38": ["BB10"],
  "39": ["BC10"],
  // 添加新的映射...
};
```

---

## 风险预警说明

### 预警类型

| 类型 | 严重程度 | 说明 |
|------|----------|------|
| `diagnosis_mismatch` | 高 | 诊断不在分组包含范围内 |
| `procedure_missing` | 中 | 分组需要手术但未记录 |
| `clinical_inconsistency` | 中 | 临床路径与分组不匹配 |
| `cost_anomaly` | 低 | 费用与分组标准差异较大 |

### 预警处理建议

1. **高风险预警**：必须复核，考虑申请特例单议
2. **中风险预警**：建议复核，核对临床路径
3. **低风险预警**：可作为参考，无需特别处理

---

## 常见问题

### Q1: DIP分组预测不准确怎么办？

**A:** 预测不准确的可能原因：
- 诊断编码不完整或不准确
- 手术/操作记录缺失
- 患者病情特殊，不符合常规路径

**建议：**
1. 检查诊断编码是否符合ICD-10标准
2. 补充完整的手术和操作记录
3. 使用对比功能检查预测与实际分组的差异
4. 对于特殊病例，可申请特例单议

### Q2: 如何提高预测准确率？

**A:** 提高准确率的建议：
1. 填写完整的主诊断和次要诊断
2. 准确记录所有手术和操作
3. 填写正确的年龄和性别信息
4. 保持临床路径与编码的一致性

### Q3: DIP分组和DRG有什么区别？

**A:** 主要区别：

| 特征 | DIP | DRG |
|------|-----|-----|
| 基础 | 大数据病种分组 | 病案首页数据 |
| 分组维度 | 诊断 + 操作 | 诊断 + 手术 + 年龄等 |
| 更新频率 | 较快 | 较慢 |
| 地域差异 | 可能有 regional差异 | 通常全省统一 |

### Q4: 可以导出DIP预测结果吗？

**A:** 当前版本支持：
- 通过API获取预测结果
- 可以自行导出为JSON、Excel等格式

未来版本将支持：
- PDF报告导出
- Markdown格式导出

---

## 技术支持

如有问题，请联系系统管理员或查看项目文档：

- [项目README](../../README.md)
- [安装配置指南](./installation.md)
- [API文档](./api.md)

---

**最后更新**: 2026-03-24
