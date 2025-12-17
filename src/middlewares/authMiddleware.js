const jwt = require('jsonwebtoken');
const { UnauthorizedError } = require('../utils/errorHandler');

const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      throw new UnauthorizedError('No token provided, authorization denied');
    }

    if (!authHeader.toLowerCase().startsWith('bearer ')) {
      throw new UnauthorizedError('Invalid authorization header format. Use: Bearer <token>');
    }

    const parts = authHeader.split(' ');
    if (parts.length < 2) {
      throw new UnauthorizedError('Invalid authorization header format');
    }

    let token = parts.slice(1).join(' ').trim();
    
    token = token.replace(/\s+/g, '');

    if (!token || token.length === 0) {
      throw new UnauthorizedError('Token is empty');
    }

    const tokenParts = token.split('.');
    if (tokenParts.length !== 3) {
      throw new UnauthorizedError(`Invalid token format. Expected 3 parts separated by dots, got ${tokenParts.length}. Make sure you copied the complete token.`);
    }

    if (tokenParts.some(part => part.length === 0)) {
      throw new UnauthorizedError('Invalid token format. Token parts cannot be empty.');
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = {
      userId: decoded.userId,
      role: decoded.role,
    };

    next();
  } catch (error) {
    next(error);
  }
};

module.exports = authMiddleware;

