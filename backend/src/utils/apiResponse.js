const sendSuccess = (res, data = {}, message = 'Operation completed', statusCode = 200, meta = null) => {
  const body = {
    success: true,
    message,
    data,
  };

  if (meta) {
    body.meta = meta;
  }

  return res.status(statusCode).json(body);
};

const sendPaginated = (res, items, pagination, message = 'Records retrieved successfully', statusCode = 200) => {
  return sendSuccess(res, items, message, statusCode, pagination);
};

const sendError = (res, message = 'Internal server error', statusCode = 500, errors = []) => {
  return res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
};

module.exports = { sendSuccess, sendPaginated, sendError };