const AppError = require('./errorHandler');
const logger = require('../config/logger');

const getSafePath = (req) => (req.originalUrl || req.url || '').split('?')[0];

const sanitizeParseErrorStack = (stack) => {
  if (!stack) return 'Malformed JSON request body';
  const frames = stack
    .split('\n')
    .filter((line) => line.trimStart().startsWith('at '))
    .join('\n');
  return frames ? `Malformed JSON request body\n${frames}` : 'Malformed JSON request body';
};

// catch routes that don't exist
const notFound = (req, res, next) => {
  const err = new AppError(`Cannot ${req.method} ${getSafePath(req)}`, 404);
  next(err);
};

// global error handler — every error ends up here
// eslint-disable-next-line no-unused-vars
const globalErrorHandler = (err, req, res, next) => {
  const isParseError = err.type === 'entity.parse.failed';
  const statusCode = err.statusCode || err.status || 500;
  const message = isParseError
    ? 'Invalid JSON payload'
    : err.isOperational
      ? err.message
      : 'Something went wrong';

  // log the full error for debugging, but sanitize parser errors and keep client responses safe
  logger.error({
    statusCode,
    message: isParseError ? 'Malformed JSON request body' : err.message,
    stack: isParseError ? sanitizeParseErrorStack(err.stack) : err.stack,
    path: getSafePath(req),
    method: req.method,
  });

  res.status(statusCode).json({
    status: 'error',
    statusCode,
    message,
  });
};

module.exports = { AppError, notFound, globalErrorHandler };
