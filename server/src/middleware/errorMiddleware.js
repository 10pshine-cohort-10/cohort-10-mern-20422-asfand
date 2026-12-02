const AppError = require('./errorHandler');
const logger = require('../config/logger');

const getSafePath = (req) => (req.originalUrl || req.url || '').split('?')[0];

// catch routes that don't exist
const notFound = (req, res, next) => {
  const err = new AppError(`Cannot ${req.method} ${getSafePath(req)}`, 404);
  next(err);
};

// global error handler — every error ends up here
// eslint-disable-next-line no-unused-vars
const globalErrorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.isOperational ? err.message : 'Something went wrong';

  // log the full error for debugging, but only send a safe message to the client
  logger.error({
    statusCode,
    message: err.message,
    stack: err.stack,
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
