'use strict';

const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { success, created, error } = require('../utils/response');

const sign = (userId) => jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

async function register(req, res, next) {
  try {
    const { email, password, displayName, role = 'writer' } = req.body;
    const exists = await User.findOne({ email });
    if (exists) return error(res, 'Email already registered.', 409);
    const user = await User.create({ email, passwordHash: password, displayName, role });
    return created(res, { user: user.toSafeObject(), token: sign(user._id) }, 'Account created.');
  } catch (err) { next(err); }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email, isActive: true }).select('+passwordHash');
    if (!user || !(await user.comparePassword(password))) return error(res, 'Invalid credentials.', 401);
    return success(res, { user: user.toSafeObject(), token: sign(user._id) }, 'Login successful.');
  } catch (err) { next(err); }
}

async function getMe(req, res) {
  return success(res, req.user);
}

module.exports = { register, login, getMe };
