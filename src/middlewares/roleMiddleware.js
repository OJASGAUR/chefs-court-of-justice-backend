const { UnauthorizedError, ForbiddenError } = require('../utils/errorHandler');

const roleMiddleware = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new UnauthorizedError('Authentication required'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(new ForbiddenError('Access denied. Insufficient permissions'));
    }

    next();
  };
};

module.exports = roleMiddleware;

