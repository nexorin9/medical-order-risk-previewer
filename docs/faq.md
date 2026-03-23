# 常见问题 (FAQ)

## 安装相关

### Q1: npm install 失败，提示"Cannot find module"

**A:** 尝试以下步骤：
1. 清除缓存：`npm cache clean --force`
2. 删除 node_modules：`rm -rf node_modules`
3. 重新安装：`npm install`

### Q2: Node.js版本过低

**A:** 本项目需要Node.js >= 18.0.0。

检查版本：`node --version`

如需升级，推荐使用 nvm：

```bash
# 安装nvm（Linux/Mac）
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

# 安装Node.js 20
nvm install 20
nvm use 20
```

### Q3: 安装前端依赖失败

**A:** 前端依赖需要单独安装：

```bash
cd src/web
npm install
cd ../..
```

## 配置相关

### Q4: 如何获取Anthropic API Key？

**A:** 访问 https://console.anthropic.com/ 注册并获取API Key。

### Q5: API Key在哪里配置？

**A:** 在项目根目录创建 `.env` 文件，填入：

```
ANTHROPIC_API_KEY=your_api_key_here
```

### Q6: 可以离线使用吗？

**A:** CLI基本功能可以离线使用，但LLM对话分析需要联网调用API。

## 运行相关

### Q7: CLI运行报错"Cannot find module"

**A:** 确保先运行 `npm install`：

```bash
npm install
npm run cli -- --help
```

### Q8: Web服务启动失败，端口被占用

**A:** 修改 `.env` 中的端口配置：

```
API_PORT=3001
```

或占用端口的进程：

```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <pid> /F

# Linux/Mac
lsof -i :3000
kill -9 <pid>
```

### Q9: LLM调用超时

**A:** 可能是网络问题或API Key配置错误。检查：

1. API Key是否正确配置
2. 网络连接是否正常
3. 日志查看详细错误信息

## 使用相关

### Q10: 支持哪些数据格式？

**A:**
- **输入**: JSON、CSV
- **输出**: JSON、CSV、Text (Markdown)

### Q11: 医嘱数据字段要求

**A:** 标准医嘱对象需要包含：

```json
{
  "id": "string",
  "patientId": "string",
  "orderId": "string",
  "orderType": "medicine|check|material",
  "itemCode": "string",
  "itemName": "string",
  "dose": "string",
  "frequency": "string",
  "route": "string",
  "startDate": "YYYY-MM-DD",
  "endDate": "YYYY-MM-DD",
  "creator": "string",
  "createTime": "ISO8601"
}
```

### Q12: 如何自定义医保规则？

**A:** 编辑 `data/rules/` 目录下的规则文件，格式参考：

```json
{
  "id": "RULE_ID",
  "category": "drugs|checks|materials|general",
  "name": "规则名称",
  "description": "规则描述",
  "type": "prohibition|requirement|recommendation|limitation",
  "condition": {...},
  "violationType": "xxx",
  "riskScore": 0-100,
  "explanation": "拒付原因",
  "suggestion": "改进建议"
}
```

### Q13: 风险评分如何计算？

**A:** 基于以下因素：
- 违反规则的数量和严重程度
- 规则自身的风险权重
- LLM分析的附加判断

评分范围0-100：
- 0-30: 低风险
- 31-60: 中风险
- 61-100: 高风险

## API相关

### Q14: 如何测试API？

**A:** 使用curl或Postman：

```bash
curl -X POST http://localhost:3000/api/v1/analyze \
  -H "Content-Type: application/json" \
  -d '{"orders": []}'
```

### Q15: 如何处理API错误？

**A:** 检查响应中的 `error.code` 和 `error.message` 字段。

## 开发相关

### Q16: 如何运行测试？

**A:**

```bash
# 单元测试
npm run test:unit

# 集成测试
npm run test:integration

# E2E测试
npm run test:e2e
```

### Q17: 如何进行代码检查？

**A:**

```bash
# ESLint
npm run lint

# 格式化
npm run format
```

## 关于医嘱医保风险预筛器

### Q18: 项目支持哪些HIS系统？

**A:** 通过标准API接口对接。如需对接具体厂商HIS系统，请提供API文档。

### Q19: 规则库如何更新？

**A:** 规则库包含在 `data/rules/` 目录，可：

1. 手动编辑规则文件
2. 使用Web界面的规则管理功能
3. 导入/导出规则配置

### Q20: 支持自定义DIP分组规则吗？

**A:** 是的，编辑 `data/dip-rules/` 目录下的规则文件。

## 启用更多帮助

- 查看 [installation.md](./installation.md) 获取详细安装说明
- 查看 [configuration.md](./configuration.md) 获取配置说明
- 查看 [usage-cli.md](./usage-cli.md) 获取CLI用法
- 查看 [usage-web.md](./usage-web.md) 获取Web用法
- 查看 [api.md](./api.md) 获取API详细文档
