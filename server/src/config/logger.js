const pino = require('pino');
const config = require('../config');

const levels = {
  development: 'debug',
  production: 'info',
  test: 'silent',
};

const logger = pino({
  level: config.logLevel || levels[config.nodeEnv] || 'info',
  transport:
    config.nodeEnv === 'development'
      ? { target: 'pino-pretty', options: { colorize: true, translateTime: 'SYS:HH:MM:ss' } }
      : undefined,
});

module.exports = logger;
