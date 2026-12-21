const { sendError } = require('../utils/apiResponse');

const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = statusCode === 500 ? 'Internal server error' : err.message;
  const errors = err.errors || [];

  if (process.env.NODE_ENV !== 'production') {
    console.error(err);
  }

  return sendError(res, message, statusCode, errors);
};

module.exports = errorHandler;