const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const pinoHttp = require('pino-http');
const config = require('./config');
const logger = require('./config/logger');
const connectDB = require('./config/db');
const healthRoutes = require('./routes/health.routes');
const authRoutes = require('./routes/auth.routes');
const { notFound, globalErrorHandler } = require('./middleware/errorMiddleware');

const app = express();

const stripQuery = (url = '') => url.split('?')[0];

// request/response logging — strip query params and exclude auth/cookie headers
app.use(
  pinoHttp({
    logger,
    autoLogging: true,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: stripQuery(req.originalUrl || req.url),
          headers: {
            host: req.headers?.host,
            'user-agent': req.headers?.['user-agent'],
            'content-type': req.headers?.['content-type'],
          },
          remoteAddress: req.remoteAddress,
          remotePort: req.remotePort,
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  })
);

// middleware
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

// routes
app.use('/api', healthRoutes);
app.use('/api', authRoutes);

// error handling — order matters: 404 first, then the global handler
app.use(notFound);
app.use(globalErrorHandler);

// connect to db, then start server
const PORT = config.port;

connectDB().then(() => {
  app.listen(PORT, () => {
    logger.info(`Server running on port ${PORT} [${config.nodeEnv}]`);
  });
});

module.exports = app;
