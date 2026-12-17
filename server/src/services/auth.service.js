const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const config = require('../config');
const { AppError } = require('../middleware/errorMiddleware');
const logger = require('../config/logger');

const SALT_ROUNDS = 10;

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  });
};

const register = async ({ name, email, password }) => {
  const normalizedEmail = email.trim().toLowerCase();

  if (Buffer.byteLength(password, 'utf8') > 72) {
    throw new AppError('Password must be at most 72 bytes', 400);
  }

  // check if user already exists
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new AppError('Email already in use', 409);
  }

  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

  let user;
  try {
    user = await User.create({
      name,
      email: normalizedEmail,
      password: hashedPassword,
    });
  } catch (err) {
    if (err?.code === 11000) {
      throw new AppError('Email already in use', 409);
    }
    throw err;
  }

  logger.info({ userId: user._id }, 'New user registered');

  const token = generateToken(user._id);

  return {
    user: { id: user._id, name: user.name, email: user.email },
    token,
  };
};

const login = async ({ email, password }) => {
  const normalizedEmail = email.trim().toLowerCase();

  // select('+password') because password field has select: false in schema
  const user = await User.findOne({ email: normalizedEmail }).select('+password');
  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new AppError('Invalid email or password', 401);
  }

  logger.info({ userId: user._id }, 'User logged in');

  const token = generateToken(user._id);

  return {
    user: { id: user._id, name: user.name, email: user.email },
    token,
  };
};

const getProfile = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  return { id: user._id, name: user.name, email: user.email };
};

module.exports = { register, login, getProfile };
