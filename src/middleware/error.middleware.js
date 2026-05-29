'use strict';

const logger = require('../utils/logger');

const notFound = (req, res) =>
  res.status(404).json({ success: false, message: `Not found: ${req.method} ${req.originalUrl}` });

function errorHandler(err, req, res, next) {
  logger.error({ message: err.message, stack: err.stack });
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(409).json({ success: false, message: `${field} already exists.` });
  }
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
    return res.status(422).json({ success: false, message: 'Validation failed.', errors });
  }
  const status = err.statusCode || 500;
  res.status(status).json({
    success: false,
    message: status === 500 && process.env.NODE_ENV === 'production' ? 'Server error.' : err.message,
  });
}

module.exports = { notFound, errorHandler };
