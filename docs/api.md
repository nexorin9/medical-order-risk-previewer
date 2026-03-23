# API接口文档

## 基础信息

- **Base URL**: `http://localhost:3000/api/v1`
- **Content-Type**: `application/json`
- **认证**: 暂无（本地服务）

## 通用响应格式

### 成功响应

```json
{
  "success": true,
  "data": {...}
}
```

### 错误响应

```json
{
  "success": false,
  "error": {
    "code": "INVALID_REQUEST",
    "message": "请求参数错误"
  }
}
```

---

## 端点说明

### 1. 健康检查

**GET** `/health`

检查服务是否正常运行。

**响应**:

```json
{
  "success": true,
  "data": {
    "status": "healthy",
    "timestamp": "2024-03-24T12:00:00Z"
  }
}
```

---

### 2. 分析医嘱

**POST** `/analyze`

对医嘱数据进行医保拒付风险分析。

**请求体**:

```json
{
  "orders": [
    {
      "id": "ORD001",
      "patientId": "PAT001",
      "orderId": "ORDER-001",
      "orderType": "medicine",
      "itemCode": "J01DA01",
      "itemName": "头孢曲松",
      "dose": "2.0",
      "frequency": "bid",
      "route": "ivgtt",
      "startDate": "2024-03-01",
      "endDate": "2024-03-05",
      "creator": "dr_zhang",
      "createTime": "2024-03-01T10:00:00Z"
    }
  ],
  "includeControls": false,
  "riskOnly": false
}
```

**参数说明**:

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `orders` | array | 是 | 医嘱数组 |
| `includeControls` | boolean | 否 | 是否生成LLM对话，默认false |
| `riskOnly` | boolean | 否 | 只返回高风险医嘱，默认false |

**响应**:

```json
{
  "success": true,
  "data": {
    "summary": {
      "totalOrders": 1,
      "highRisk": 0,
      "mediumRisk": 1,
      "lowRisk": 0
    },
    "highRiskOrders": [],
    "mediumRiskOrders": [...],
    "lowRiskOrders": [],
    "allOrders": [...],
    "riskScores": {
      "ORD001": 45
    }
  }
}
```

---

### 3. 获取规则列表

**GET** `/rules`

获取医保拒付规则列表，支持分页和搜索。

**查询参数**:

| 参数 | 类型 | 说明 |
|------|------|------|
| `page` | integer | 页码，默认1 |
| `pageSize` | integer | 每页数量，默认20 |
| `category` | string | 规则分类：drugs、checks、materials、general |
| `keyword` | string | 搜索关键词 |

**响应**:

```json
{
  "success": true,
  "data": {
    "rules": [
      {
        "id": "DRUG_ANTIBIOTIC_001",
        "category": "drugs",
        "name": "抗生素使用限制",
        "description": "无指征使用抗生素",
        "type": "prohibition",
        "riskScore": 80
      }
    ],
    "total": 1,
    "page": 1,
    "pageSize": 20
  }
}
```

---

### 4. 获取规则详情

**GET** `/rules/:id`

**响应**:

```json
{
  "success": true,
  "data": {
    "id": "DRUG_ANTIBIOTIC_001",
    "category": "drugs",
    "name": "抗生素使用限制",
    "description": "无指征使用抗生素",
    "type": "prohibition",
    "condition": {
      "itemNames": ["头孢类抗生素", "青霉素类抗生素"],
      "diagnosisRequired": true
    },
    "violationType": "missing-indication",
    "riskScore": 80,
    "explanation": "该药品使用需要明确的感染指征",
    "suggestion": "请补充感染相关诊断码或临床描述"
  }
}
```

---

### 5. 获取规则分类

**GET** `/rules/categories`

**响应**:

```json
{
  "success": true,
  "data": {
    "categories": [
      {
        "id": "drugs",
        "name": "药品规则",
        "description": "药品使用相关规则"
      },
      {
        "id": "checks",
        "name": "检查规则",
        "description": "检查检验相关规则"
      },
      {
        "id": "materials",
        "name": "耗材规则",
        "description": "高值耗材使用规则"
      },
      {
        "id": "general",
        "name": "通用规则",
        "description": "通用医保规则"
      }
    ]
  }
}
```

---

### 6. 搜索规则

**GET** `/rules/search?q=keyword`

**响应**:

```json
{
  "success": true,
  "data": {
    "keyword": "抗生素",
    "results": [...]
  }
}
```

---

### 7. 预推断DIP分组

**POST** `/dip/predict`

基于诊疗数据预测DIP分组。

**请求体**:

```json
{
  "patientId": "PAT001",
  "diagnoses": [
    {"code": "I21.0", "name": "急性前壁心肌梗死"}
  ],
  "procedures": [
    {"code": "36.06", "name": "经皮冠状动脉介入治疗"}
  ],
  "age": 65,
  "sex": "male"
}
```

**响应**:

```json
{
  "success": true,
  "data": {
    "predictedDip": "ZZ12",  // 预测DIP编码
    "dipName": "急性心肌梗死伴介入治疗",
    "confidence": 0.85,
    "comparison": {
      "predicted": "ZZ12",
      "actual": "ZZ12",
      "match": true
    }
  }
}
```

---

### 8. 费用合理性分析

**POST** `/analysis/prices`

分析医嘱费用的合理性。

**请求体**:

```json
{
  "orders": [...],
  "priceListVersion": "2024-01"
}
```

**响应**:

```json
{
  "success": true,
  "data": {
    "summary": {
      "totalAmount": 5000,
      "drugAmount": 2000,
      "materialAmount": 3000,
      "normalCount": 15,
      "abnormalCount": 2
    },
    "abnormalItems": [
      {
        "orderId": "ORD001",
        "itemName": "某耗材",
        "price": 500,
        "marketAverage": 200,
        "reason": "价格显著高于市场平均"
      }
    ]
  }
}
```

---

### 9. 导出PDF报告

**POST** `/export/pdf`

导出分析报告为PDF。

**请求体**:

```json
{
  "resultId": "result_123",
  "includeCharts": true,
  "includeControls": true
}
```

**响应**:

```json
{
  "success": true,
  "data": {
    "fileUrl": "/downloads/report_123.pdf",
    "fileSize": "1.2MB",
    "expiresAt": "2024-03-25T12:00:00Z"
  }
}
```

---

### 10. 导出Markdown报告

**POST** `/export/md`

**请求体**:

```json
{
  "resultId": "result_123",
  "includeDetails": true
}
```

**响应**:

```json
{
  "success": true,
  "data": {
    "content": "# 分析报告..."
  }
}
```

---

### 11. 批量分析任务

**POST** `/jobs`

创建批量分析任务。

**请求体**:

```json
{
  "inputUrl": "http://his/api/orders",
  "format": "json",
  "includeControls": false,
  "notificationUrl": "http://callback/api/complete"
}
```

**响应**:

```json
{
  "success": true,
  "data": {
    "jobId": "job_123",
    "status": "queued",
    "createdAt": "2024-03-24T12:00:00Z"
  }
}
```

**GET** `/jobs/:id`

查询任务状态。

**响应**:

```json
{
  "success": true,
  "data": {
    "jobId": "job_123",
    "status": "completed",
    "resultUrl": "/api/v1/results/123",
    "createdAt": "2024-03-24T12:00:00Z",
    "completedAt": "2024-03-24T12:05:00Z"
  }
}
```

---

### 12. 获取监控信息

**GET** `/monitor`

获取服务性能监控信息。

**响应**:

```json
{
  "success": true,
  "data": {
    "uptime": "12:34:56",
    "memoryUsage": "256MB",
    "cpuUsage": "15%",
    "apiStats": {
      "totalRequests": 1000,
      "avgResponseTime": "120ms",
      "failedRequests": 5
    },
    "llmStats": {
      "totalCalls": 500,
      "avgCallTime": "2500ms",
      "cacheHitRate": "45%"
    }
  }
}
```

---

## 错误码

| 错误码 | 说明 |
|--------|------|
| `INVALID_REQUEST` | 请求参数错误 |
| `DATA_PARSE_ERROR` | 数据解析错误 |
| `API_UNAUTHORIZED` | 未授权 |
| `INTERNAL_ERROR` | 服务器内部错误 |
| `RULE_NOT_FOUND` | 规则不存在 |
| `JOB_NOT_FOUND` | 任务不存在 |

---

## 示例代码

### JavaScript (Axios)

```javascript
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000/api/v1',
});

// 分析医嘱
async function analyzeOrders(orders) {
  const response = await api.post('/analyze', { orders });
  return response.data;
}

// 获取规则
async function getRules(page = 1, category = null) {
  const params = { page };
  if (category) params.category = category;
  const response = await api.get('/rules', { params });
  return response.data;
}
```

### Python (Requests)

```python
import requests

BASE_URL = 'http://localhost:3000/api/v1'

def analyze_orders(orders):
    response = requests.post(f'{BASE_URL}/analyze', json={'orders': orders})
    return response.json()

def get_rules(page=1, category=None):
    params = {'page': page}
    if category:
        params['category'] = category
    response = requests.get(f'{BASE_URL}/rules', params=params)
    return response.json()
```

### Bash (cURL)

```bash
# 分析医嘱
curl -X POST http://localhost:3000/api/v1/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "orders": [
      {
        "id": "ORD001",
        "itemName": "头孢曲松",
        "patientId": "PAT001"
      }
    ],
    "includeControls": false
  }'
```
