const AppError = require('../utils/appError');

const validateRequest = (validatorFn) => {
  return (req, res, next) => {
    const errors = validatorFn(req) || [];
    if (errors.length > 0) {
      return next(new AppError('Validation failed', 422, errors));
    }
    return next();
  };
};

module.exports = validateRequest;