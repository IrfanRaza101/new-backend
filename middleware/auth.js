const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Protect routes - verify JWT token
const protect = async (req, res, next) => {
  let token;

  // Check for token in headers
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Get user from token
      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'User not found',
          messageUrdu: 'User nahi mila'
        });
      }

      // Check if user is active
      if (!req.user.isActive) {
        return res.status(401).json({
          success: false,
          message: 'Account is deactivated',
          messageUrdu: 'Account band kar diya gaya hai'
        });
      }

      // Update last login
      req.user.lastLogin = new Date();
      await req.user.save({ validateBeforeSave: false });

      next();
    } catch (error) {
      console.error('Auth middleware error:', error);
      
      let message = 'Not authorized, token failed';
      let messageUrdu = 'Token galat hai, access nahi hai';
      
      if (error.name === 'TokenExpiredError') {
        message = 'Token expired, please login again';
        messageUrdu = 'Token expire ho gaya, dobara login karein';
      } else if (error.name === 'JsonWebTokenError') {
        message = 'Invalid token';
        messageUrdu = 'Token galat hai';
      }

      return res.status(401).json({
        success: false,
        message,
        messageUrdu
      });
    }
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized, no token provided',
      messageUrdu: 'Token nahi diya gaya, access nahi hai'
    });
  }
};

// Generate JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d'
  });
};

// Optional auth - doesn't fail if no token
const optionalAuth = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-password');
    } catch (error) {
      // Continue without user if token is invalid
      req.user = null;
    }
  }

  next();
};

// Check if user owns the resource
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized',
        messageUrdu: 'Access nahi hai'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'User role is not authorized to access this route',
        messageUrdu: 'Aapka role is route ke liye authorized nahi hai'
      });
    }

    next();
  };
};

// Check if user owns the resource (for user-specific data)
const checkOwnership = (Model, paramName = 'id') => {
  return async (req, res, next) => {
    try {
      const resource = await Model.findById(req.params[paramName]);
      
      if (!resource) {
        return res.status(404).json({
          success: false,
          message: 'Resource not found',
          messageUrdu: 'Data nahi mila'
        });
      }

      // Check if user owns this resource
      if (resource.user && resource.user.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to access this resource',
          messageUrdu: 'Is data ko access karne ka haq nahi hai'
        });
      }

      req.resource = resource;
      next();
    } catch (error) {
      console.error('Ownership check error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error during authorization',
        messageUrdu: 'Server mein authorization ki problem hai'
      });
    }
  };
};

module.exports = {
  protect,
  generateToken,
  optionalAuth,
  authorize,
  checkOwnership
};