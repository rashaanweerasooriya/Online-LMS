const prisma = require('../config/database');
const { verifyAccessToken } = require('../utils/jwt');
const AppError = require('../utils/appError');
const { USER_STATUS } = require('../constants/roles');

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return next(new AppError('Authentication token is required', 401));
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return next(new AppError('Authentication token is missing', 401));
    }

    const decoded = verifyAccessToken(token);
    const user = await prisma.user.findUnique({
      where: { id: decoded.sub },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        emailVerified: true,
        organizationId: true,
      },
    });

    if (!user) {
      return next(new AppError('User account no longer exists', 401));
    }

    if (user.status === USER_STATUS.SUSPENDED || user.status === USER_STATUS.INACTIVE) {
      return next(new AppError('Account is disabled or suspended', 403));
    }

    req.user = user;
    return next();
  } catch (err) {
    return next(err);
  }
};

const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError('You do not have permission to perform this action', 403));
    }

    return next();
  };
};

module.exports = { authenticate, authorize };