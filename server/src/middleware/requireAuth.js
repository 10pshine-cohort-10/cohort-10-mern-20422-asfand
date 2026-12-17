const jwt = require('jsonwebtoken');
const config = require('../config');
const { AppError } = require('./errorMiddleware');

const requireAuth = (req, res, next) => {
  const token = req.cookies && req.cookies.token;

  if (!token) {
    return next(new AppError('Not authenticated. Please log in.', 401));
  }

  try {
    const decoded = jwt.verify(token, config.jwtSecret);
    req.user = { id: decoded.id };
    next();
  } catch (err) {
    return next(new AppError('Invalid or expired token. Please log in again.', 401));
  }
};

module.exports = requireAuth;
