'use strict';

const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { error } = require('../utils/response');

async function authenticate(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) return error(res, 'Authentication required.', 401);
  try {
    const { userId } = jwt.verify(auth.split(' ')[1], process.env.JWT_SECRET);
    const user = await User.findById(userId).select('-passwordHash');
    if (!user || !user.isActive) return error(res, 'Account not found.', 401);
    req.user = user;
    next();
  } catch { return error(res, 'Invalid token.', 401); }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user?.role)) return error(res, 'Access denied.', 403);
    next();
  };
}

const optionalAuth = async (req, res, next) => {
  const auth = req.headers.authorization;
  if (auth?.startsWith('Bearer ')) {
    try {
      const { userId } = jwt.verify(auth.split(' ')[1], process.env.JWT_SECRET);
      req.user = await User.findById(userId).select('-passwordHash');
    } catch {}
  }
  next();
};

module.exports = { authenticate, requireRole, optionalAuth };
