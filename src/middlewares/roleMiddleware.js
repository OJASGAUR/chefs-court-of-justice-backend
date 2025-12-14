const { UnauthorizedError, ForbiddenError } = require('../utils/errorHandler');

const roleMiddleware = (...allowedRoles) => {
  return (req, res, next) => {
    // Check if user is authenticated
    if (!req.user) {
      return next(new UnauthorizedError('Authentication required'));
    }

    // Check if user's role is in allowed roles
    if (!allowedRoles.includes(req.user.role)) {
      return next(new ForbiddenError('Access denied. Insufficient permissions'));
    }

    next();
  };
};

module.exports = roleMiddleware;

