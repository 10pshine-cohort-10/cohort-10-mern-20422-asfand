const logger = require('../config/logger');

const check = (req, res) => {
  logger.debug('Health check hit');

  res.status(200).json({
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
};

module.exports = { check };
