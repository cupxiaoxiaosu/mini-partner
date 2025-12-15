const { logger } = require('../utils/logger');

class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

function errorHandler(err, req, res, next) {
  // 如果响应已经发送，委托给默认的 Express 错误处理
  if (res.headersSent) {
    return next(err);
  }

  let error = err;

  // 如果不是AppError实例，转换为AppError
  if (!(err instanceof AppError)) {
    const statusCode = err.statusCode || err.status || 500;
    const message = process.env.NODE_ENV === 'production' && statusCode === 500
      ? 'Internal Server Error' 
      : err.message || 'Internal Server Error';
    error = new AppError(message, statusCode);
  }

  const appError = error;

  // 记录错误日志
  logger.error({
    message: appError.message,
    statusCode: appError.statusCode,
    stack: appError.stack,
    path: req.path,
    method: req.method,
    ip: req.ip,
    originalError: err.message,
  });

  // 发送错误响应
  res.status(appError.statusCode).json({
    success: false,
    error: {
      code: getErrorCode(appError.statusCode),
      message: appError.message,
      ...(process.env.NODE_ENV !== 'production' && { stack: appError.stack }),
    },
  });
}

function getErrorCode(statusCode) {
  const errorCodes = {
    400: 'BAD_REQUEST',
    401: 'UNAUTHORIZED',
    403: 'FORBIDDEN',
    404: 'NOT_FOUND',
    409: 'CONFLICT',
    422: 'VALIDATION_ERROR',
    429: 'TOO_MANY_REQUESTS',
    500: 'INTERNAL_ERROR',
    503: 'SERVICE_UNAVAILABLE',
  };
  return errorCodes[statusCode] || 'INTERNAL_ERROR';
}

module.exports = { AppError, errorHandler };

