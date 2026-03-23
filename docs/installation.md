# 安装指南

## 系统要求

| 项目 | 最低要求 | 推荐配置 |
|------|---------|---------|
| Node.js | >= 18.0.0 | >= 20.0.0 |
| npm | >= 9.0.0 | >= 10.0.0 |
| 内存 | >= 512MB | >= 2GB |
| 磁盘空间 | >= 100MB | >= 500MB |

## 安装步骤

### 1. 克隆或下载项目

```bash
cd medical-order-risk-previewer
```

### 2. 安装依赖

```bash
npm install
```

### 3. 配置环境变量

复制示例配置文件：

```bash
cp .env.example .env
```

编辑 `.env` 文件，配置 необходимые参数：

```env
# Anthropic API Key（必填）
ANTHROPIC_API_KEY=your_api_key_here

# API服务配置
API_PORT=3000
API_HOST=localhost

# LLM配置
LLM_MODEL=claude-3-5-sonnet-20240620
LLM_TEMPERATURE=0.7
LLM_MAX_TOKENS=4096

# 日志配置
LOG_LEVEL=info
LOG_MAX_FILES=30
```

### 4. 验证安装

```bash
# 查看版本信息
npm run cli -- --version

# 查看帮助
npm run cli -- --help
```

## 本地开发安装

如果需要进行开发修改：

```bash
# 安装开发依赖
npm install

# 安装前端依赖
cd src/web
npm install
cd ../..
```

## Docker安装（可选）

```bash
# 构建镜像
docker build -t medical-order-risk-previewer .

# 运行容器
docker run -p 3000:3000 -p 5173:5173 \
  -e ANTHROPIC_API_KEY=your_api_key \
  medical-order-risk-previewer
```

## 常见问题

See [FAQ](./faq.md) for common installation issues.
