const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { ValidationError, UnauthorizedError, sendSuccess } = require('../utils/errorHandler');

// @desc    Register a new user
// @route   POST /api/auth/signup
// @access  Public
const registerUser = async (req, res, next) => {
  try {
    // Check if request body exists
    if (!req.body || typeof req.body !== 'object' || Object.keys(req.body).length === 0) {
      throw new ValidationError('Request body is required');
    }

    const { name, email, password, role } = req.body;

    // Input validation
    if (!name || !email || !password || !role) {
      throw new ValidationError('All fields (name, email, password, role) are required');
    }

    if (typeof name !== 'string' || name.trim().length === 0) {
      throw new ValidationError('Name must be a non-empty string');
    }

    if (typeof email !== 'string' || !email.includes('@')) {
      throw new ValidationError('Valid email is required');
    }

    if (typeof password !== 'string' || password.length < 6) {
      throw new ValidationError('Password must be at least 6 characters long');
    }

    const validRoles = ['judge', 'juror', 'defendant', 'plaintiff'];
    if (!validRoles.includes(role)) {
      throw new ValidationError(`Role must be one of: ${validRoles.join(', ')}`);
    }

    // Normalize email (lowercase)
    const normalizedEmail = email.toLowerCase().trim();

    // Trim password
    const trimmedPassword = password.trim();

    // Check if user already exists
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      throw new ValidationError('User already exists with this email');
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(trimmedPassword, salt);

    // Create user
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role,
    });

    sendSuccess(res, 201, 'User registered successfully', {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Input validation
    if (!email || !password) {
      throw new ValidationError('Email and password are required');
    }

    // Normalize email (lowercase) and trim password
    const normalizedEmail = email.toLowerCase().trim();
    const trimmedPassword = password.trim();

    // Check if user exists
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    // Compare password
    const isPasswordValid = await bcrypt.compare(trimmedPassword, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedError('Invalid email or password');
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    sendSuccess(res, 200, 'Login successful', {
      token,
      userId: user._id,
      role: user.role,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerUser,
  loginUser,
};

