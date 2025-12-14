const jwt = require('jsonwebtoken');
const { UnauthorizedError } = require('../utils/errorHandler');

const authMiddleware = (req, res, next) => {
  try {
    // Get token from Authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      throw new UnauthorizedError('No token provided, authorization denied');
    }

    // Check if it starts with Bearer (case insensitive)
    if (!authHeader.toLowerCase().startsWith('bearer ')) {
      throw new UnauthorizedError('Invalid authorization header format. Use: Bearer <token>');
    }

    // Extract and clean token
    const parts = authHeader.split(' ');
    if (parts.length < 2) {
      throw new UnauthorizedError('Invalid authorization header format');
    }

    // Join all parts after "Bearer" and clean the token
    let token = parts.slice(1).join(' ').trim();
    
    // Remove any newlines, carriage returns, or other whitespace characters
    token = token.replace(/\s+/g, '');

    // Validate token exists and is not empty
    if (!token || token.length === 0) {
      throw new UnauthorizedError('Token is empty');
    }

    // Validate token format (JWT should have 3 parts separated by dots)
    const tokenParts = token.split('.');
    if (tokenParts.length !== 3) {
      throw new UnauthorizedError(`Invalid token format. Expected 3 parts separated by dots, got ${tokenParts.length}. Make sure you copied the complete token.`);
    }

    // Validate each part is not empty
    if (tokenParts.some(part => part.length === 0)) {
      throw new UnauthorizedError('Invalid token format. Token parts cannot be empty.');
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach user info to request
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

