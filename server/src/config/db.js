const mongoose = require('mongoose');
const logger = require('./logger');
const config = require('./index');

const sanitizeUriCredentials = (text = '') =>
  String(text).replace(/(mongodb(?:\+srv)?:\/\/)([^@\s/]+)@/gi, '$1[REDACTED]@');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(config.mongoUri);
    logger.info(`MongoDB connected: ${conn.connection.host}`);
  } catch (err) {
    logger.error(
      {
        errorName: err.name,
        errorCode: err.code,
        message: sanitizeUriCredentials(err.message),
      },
      'MongoDB connection failed'
    );
    process.exit(1);
  }
};

module.exports = connectDB;
