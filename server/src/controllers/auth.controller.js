const authService = require('../services/auth.service');
const { AppError } = require('../middleware/errorMiddleware');

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body || {};

    if (
      typeof name !== 'string' ||
      !name.trim() ||
      typeof email !== 'string' ||
      !email.trim() ||
      typeof password !== 'string' ||
      !password
    ) {
      return next(new AppError('Name, email and password are required', 400));
    }

    if (password.length < 6) {
      return next(new AppError('Password must be at least 6 characters', 400));
    }

    const result = await authService.register({
      name: name.trim(),
      email,
      password,
    });

    // set token in httpOnly cookie
    res.cookie('token', result.token, COOKIE_OPTIONS);

    res.status(201).json({
      message: 'User registered successfully',
      user: result.user,
    });
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    if (
      typeof email !== 'string' ||
      !email.trim() ||
      typeof password !== 'string' ||
      !password
    ) {
      return next(new AppError('Email and password are required', 400));
    }

    const result = await authService.login({ email, password });

    res.cookie('token', result.token, COOKIE_OPTIONS);

    res.status(200).json({
      message: 'Logged in successfully',
      user: result.user,
    });
  } catch (err) {
    next(err);
  }
};

const logout = (req, res) => {
  const { maxAge: _maxAge, ...clearOptions } = COOKIE_OPTIONS;
  res.clearCookie('token', clearOptions);
  res.status(200).json({ message: 'Logged out successfully' });
};

const getMe = async (req, res, next) => {
  try {
    const user = await authService.getProfile(req.user.id);
    res.status(200).json({ user });
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, logout, getMe };
