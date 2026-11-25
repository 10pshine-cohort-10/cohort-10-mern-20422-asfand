const express = require('express');
const cors = require('cors');
const pinoHttp = require('pino-http');
const config = require('./config');
const logger = require('./config/logger');
const healthRoutes = require('./routes/health.routes');
const { notFound, globalErrorHandler } = require('./middleware/errorMiddleware');

const app = express();

// request/response logging — every http call gets logged automatically
app.use(pinoHttp({ logger, autoLogging: true }));

// middleware
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// routes
app.use('/api', healthRoutes);

// error handling — order matters: 404 first, then the global handler
app.use(notFound);
app.use(globalErrorHandler);

// start server
const PORT = config.port;
app.listen(PORT, () => {
  logger.info(`Server running on port ${PORT} [${config.nodeEnv}]`);
});

module.exports = app;
