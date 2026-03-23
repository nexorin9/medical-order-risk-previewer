import express from 'express';
import cors from 'cors';
import path from 'path';

import analyzeRouter from './controllers/analyzeController';
import rulesRouter from './controllers/rulesController';
import { errorHandler, notFoundHandler } from './middleware/error-handler';

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3000;

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 路由
app.use('/api/v1', analyzeRouter);
app.use('/api/v1', rulesRouter);

// 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), version: '1.0.0' });
});

// 404 处理
app.use(notFoundHandler);

// 错误处理
app.use(errorHandler);

// 服务静态文件（用于 Web 前端）
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../../web/dist')));
}

export function startServer(port: number = PORT): Promise<number> {
  return new Promise((resolve, reject) => {
    app
      .listen(port, () => {
        console.log(`服务器运行在 http://localhost:${port}`);
        resolve(port);
      })
      .on('error', err => {
        console.error('服务器启动失败:', err);
        reject(err);
      });
  });
}

// 如果直接运行此文件，则启动服务器
if (require.main === module) {
  startServer()
    .then(port => {
      console.log(`服务器已启动，监听端口: ${port}`);
    })
    .catch(err => {
      console.error('启动失败:', err);
      process.exit(1);
    });
}

export { app };
