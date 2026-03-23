# 构建阶段
FROM node:20-alpine AS builder

WORKDIR /app

# 复制 package.json 和 package-lock.json
COPY package.json package-lock.json./

# 安装依赖
RUN npm ci

# 复制源代码
COPY src/ ./src/
COPY tsconfig.json ./

# 构建 TypeScript
RUN npm run build

# 复制 Web 前端
COPY src/web/ ./src/web/

# 构建 Web 前端
WORKDIR /app/src/web
RUN npm ci
RUN npm run build

# 生产阶段
FROM node:20-alpine AS production

WORKDIR /app

# 安装 Node.js 运行时依赖
RUN npm ci --omit=dev

# 从构建阶段复制构建产物
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/src/web/dist ./src/web/dist

# 复制必要文件
COPY package.json ./
COPY buymeacoffee.png ./
COPY data/ ./data/
COPY docs/ ./docs/
COPY bin/ ./bin/

# 暴露端口
EXPOSE 3000

# 启动命令
CMD ["node", "dist/src/api/server.js"]
