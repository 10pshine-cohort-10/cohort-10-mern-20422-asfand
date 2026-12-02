const pino = require('pino');
const config = require('../config');

const levels = {
  development: 'debug',
  production: 'info',
  test: 'silent',
};

const logger = pino({
  level: config.logLevel || levels[config.nodeEnv] || 'info',
  redact: {
    paths: [
      'req.headers.cookie',
      'req.headers.authorization',
      'res.headers["set-cookie"]',
      '*.password',
    ],
    censor: '[REDACTED]',
  },
  transport:
    config.nodeEnv === 'development'
      ? { target: 'pino-pretty', options: { colorize: true, translateTime: 'SYS:HH:MM:ss' } }
      : undefined,
});

module.exports = logger;
