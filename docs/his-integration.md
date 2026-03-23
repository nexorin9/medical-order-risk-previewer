# HIS 系统集成文档

## 概述

本文档说明如何接入 HIS（Hospital Information System）系统，以及如何使用模拟器进行开发测试。

## HIS API 客户端

项目提供了 `HisApiClient` 类用于连接真实的 HIS 系统 API。

### 配置选项

```typescript
interface HisApiConfig {
  baseUrl: string;              // HIS API 基础 URL
  paths: {
    orders: string;             // 医嘱列表端点
    patients: string;           // 患者信息端点
    orderDetail: (orderId) => string;  // 医嘱详情端点
  };
  timeout?: number;             // 请求超时时间（毫秒）
  auth?: {
    type: 'token' | 'basic' | 'custom';
    token?: string;             // Token 认证
    username?: string;          // Basic 认证用户名
    password?: string;          // Basic 认证密码
    customHeaders?: Record<string, string>;  // 自定义请求头
  };
  params?: {
    pageParam?: string;         // 分页参数名：当前页
    sizeParam?: string;         // 分页参数名：每页大小
    patientIdParam?: string;    // 患者ID参数名
  };
}
```

### 使用示例

```typescript
import { createHisApiClient } from '../src/data/readers/hisReader';

// 创建 API 客户端
const client = createHisApiClient({
  baseUrl: 'https://his.example.com/api',
  paths: {
    orders: '/orders',
    patients: '/patients',
    orderDetail: (orderId) => `/orders/${orderId}`,
  },
  timeout: 30000,
});

// 获取医嘱列表
const orders = await client.getOrders({
  page: 1,
  size: 100,
  patientId: 'PAT-1001',
});

// 获取单个医嘱详情
const order = await client.getOrderDetail('ORD-001');

// 获取患者信息
const patient = await client.getPatientInfo('PAT-1001');

// 测试连接
const isConnected = await client.testConnection();
```

## HIS 模拟器

HisMocker 是一个 HIS 系统的模拟器，用于开发和测试阶段。

### 特性

- 模拟医嘱和患者数据
- 支持分页和筛选
- 支持 RESTful CRUD 操作
- 可配置的数据量和端口

### 启动模拟器

```bash
# 使用默认配置启动
npx ts-node src/his/mocks/api-mocker.ts

# 自定义端口和数据量
HIS_MOCK_PORT=8081 HIS_MOCK_ORDERS=100 npx ts-node src/his/mocks/api-mocker.ts
```

### API 端点

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /mock/health | 健康检查 |
| GET | /mock/orders | 获取医嘱列表（支持分页和筛选） |
| POST | /mock/orders | 创建新医嘱 |
| GET | /mock/orders/:orderId | 获取医嘱详情 |
| PUT | /mock/orders/:orderId | 更新医嘱 |
| DELETE | /mock/orders/:orderId | 删除医嘱 |
| GET | /mock/patients | 获取患者列表 |
| GET | /mock/patients/:patientId | 获取患者详情 |
| GET | /mock/stats | 获取统计信息 |

### 请求示例

#### 获取医嘱列表（分页）

```bash
curl "http://localhost:8081/mock/orders?page=1&size=10"
```

#### 筛选医嘱

```bash
# 按患者ID筛选
curl "http://localhost:8081/mock/orders?patientId=PAT-1001"

# 按日期范围筛选
curl "http://localhost:8081/mock/orders?startDate=2025-01-01&endDate=2025-01-31"

# 按状态筛选
curl "http://localhost:8081/mock/orders?status=active"
```

#### 创建医嘱

```bash
curl -X POST http://localhost:8081/mock/orders \
  -H "Content-Type: application/json" \
  -d '{
    "patientId": "PAT-1001",
    "orderType": "medication",
    "itemCode": "R0001",
    "itemName": "阿莫西林胶囊",
    "dose": "0.5g",
    "frequency": "bid",
    "route": "oral",
    "startDate": "2025-01-15",
    "endDate": "2025-01-20",
    "price": 23.5,
    "quantity": 3,
    "unit": "盒"
  }'
```

### 统计信息示例

```json
{
  "success": true,
  "data": {
    "totalOrders": 50,
    "byType": {
      "medication": 30,
      "check": 15,
      "material": 5
    },
    "totalValue": 12500.50,
    "uniquePatients": 45
  }
}
```

## 集成到主应用

### 在 CLI 中使用 HIS API

```typescript
import { HisApiClient } from '../src/data/readers/hisReader';

async function analyzeFromHis() {
  const client = new HisApiClient({
    baseUrl: process.env.HIS_API_URL || 'http://localhost:8080/his-api',
  });

  // 从 HIS 获取医嘱
  const orders = await client.getAllOrders(100);

  // 进行分析
  const results = await analyzer.analyzeOrders(orders);

  return results;
}
```

### 在 API 服务中使用 HIS API

```typescript
import { HisApiClient } from '../../src/data/readers/hisReader';

export async function getOrdersFromHIS(req: Request, res: Response) {
  const client = new HisApiClient({
    baseUrl: process.env.HIS_API_URL,
  });

  try {
    const orders = await client.getOrders({
      page: parseInt(req.query.page as string) || 1,
      size: parseInt(req.query.size as string) || 20,
    });
    res.json({ success: true, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
}
```

### 在 Web 前端中调用 HIS 模拟器

```typescript
// 配置 Vite 代理（vite.config.ts）
export default defineConfig({
  server: {
    proxy: {
      '/mock': {
        target: 'http://localhost:8081',
        changeOrigin: true,
      },
    },
  },
});

// 在组件中使用
const fetchOrders = async () => {
  const response = await fetch('/mock/orders?page=1&size=20');
  const data = await response.json();
  setOrders(data.data.content);
};
```

## 数据生成规则

模拟器生成的测试数据遵循以下规则：

### 医嘱数据

- **药品**：10 种常见药品（抗生素、感冒药、降压药等）
- **检查**：10 种常见检查项目（血常规、尿常规、影像学等）
- **耗材**：6 种常用耗材（注射器、输液器、高值耗材等）

### 患者数据

- 患者 ID：PAT-1000 ~ PAT-1999
- 性别：M/F/O（男/女/其他）
- 年龄：1-80 岁随机
- 医疗记录号：MR20240000 ~ MR20240099

## 生产环境注意事项

1. **启用 HTTPS**：生产环境应使用 HTTPS 连接 HIS 系统
2. **请求限流**：添加请求速率限制，避免对 HIS 系统造成压力
3. **错误重试**：实现失败重试机制
4. **日志记录**：记录所有 API 调用日志
5. **认证安全**：使用安全的认证方式，避免硬编码密钥

## 故障排查

### 常见问题

**Q: 无法连接到 HIS 系统**
- 检查网络连接
- 验证 API URL 和认证信息
- 确认 HIS 系统services 已启动

**Q: 模拟器无法启动**
- 检查端口是否被占用
- 查看错误日志获取详细信息

**Q: 数据格式不匹配**
- 参考 HIS 系统 API 文档调整字段映射
- 使用 standardizer 进行数据标准化
