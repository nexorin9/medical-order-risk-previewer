import { Request, Response, NextFunction } from 'express';

export interface ApiError extends Error {
  statusCode?: number;
}

export interface ApiErrorResponse {
  success: boolean;
  error: {
    message: string;
    code?: string;
    details?: any;
  };
}

/**
 * 统一错误处理中间件
 */
export function errorHandler(err: ApiError, req: Request, res: Response, next: NextFunction): void {
  const statusCode = err.statusCode || 500;

  const response: ApiErrorResponse = {
    success: false,
    error: {
      message: err.message || '服务器内部错误',
      code: err.name,
    },
  };

  // 开发环境下返回详细错误信息
  if (process.env.NODE_ENV === 'development') {
    response.error.details = {
      stack: err.stack,
    };
  }

  res.status(statusCode).json(response);
}

/**
 * 404 处理中间件
 */
export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    success: false,
    error: {
      message: '接口不存在',
      code: 'NOT_FOUND',
    },
  });
}

/**
 * 异步错误包装器
 */
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<any>
) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
