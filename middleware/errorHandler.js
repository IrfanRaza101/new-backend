const mongoose = require('mongoose');

// Custom error class
class AppError extends Error {
  constructor(message, statusCode, messageUrdu = '') {
    super(message);
    this.statusCode = statusCode;
    this.messageUrdu = messageUrdu;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

// Handle Mongoose CastError (Invalid ObjectId)
const handleCastErrorDB = (err) => {
  const message = `Invalid ${err.path}: ${err.value}`;
  const messageUrdu = `Ghalat ${err.path}: ${err.value}`;
  return new AppError(message, 400, messageUrdu);
};

// Handle Mongoose Duplicate Key Error
const handleDuplicateFieldsDB = (err) => {
  const field = Object.keys(err.keyValue)[0];
  const value = err.keyValue[field];
  
  let message = `Duplicate field value: ${value}. Please use another value!`;
  let messageUrdu = `Duplicate field value: ${value}. Koi aur value use karein!`;
  
  if (field === 'email') {
    message = 'Email already exists. Please use a different email.';
    messageUrdu = 'Email pehle se mojood hai. Koi aur email use karein.';
  }
  
  return new AppError(message, 400, messageUrdu);
};

// Handle Mongoose Validation Error
const handleValidationErrorDB = (err) => {
  const errors = Object.values(err.errors).map(el => el.message);
  const message = `Invalid input data. ${errors.join('. ')}`;
  const messageUrdu = `Ghalat input data. ${errors.join('. ')}`;
  return new AppError(message, 400, messageUrdu);
};

// Handle JWT Error
const handleJWTError = () =>
  new AppError(
    'Invalid token. Please log in again!',
    401,
    'Ghalat token. Dobara login karein!'
  );

// Handle JWT Expired Error
const handleJWTExpiredError = () =>
  new AppError(
    'Your token has expired! Please log in again.',
    401,
    'Aapka token expire ho gaya hai! Dobara login karein.'
  );

// Handle Multer Errors
const handleMulterError = (err) => {
  let message = 'File upload error';
  let messageUrdu = 'File upload mein problem hai';
  
  switch (err.code) {
    case 'LIMIT_FILE_SIZE':
      message = 'File too large. Maximum size is 10MB.';
      messageUrdu = 'File zyada badi hai. Maximum size 10MB hai.';
      break;
    case 'LIMIT_FILE_COUNT':
      message = 'Too many files. Only one file allowed.';
      messageUrdu = 'Zyada files hain. Sirf ek file allowed hai.';
      break;
    case 'LIMIT_UNEXPECTED_FILE':
      message = 'Unexpected file field.';
      messageUrdu = 'Unexpected file field.';
      break;
    default:
      message = err.message || 'File upload error';
      messageUrdu = err.message || 'File upload mein problem hai';
  }
  
  return new AppError(message, 400, messageUrdu);
};

// Handle Cloudinary Errors
const handleCloudinaryError = (err) => {
  let message = 'Cloud storage error';
  let messageUrdu = 'Cloud storage mein problem hai';
  
  if (err.message.includes('Invalid image file')) {
    message = 'Invalid image file format';
    messageUrdu = 'Ghalat image file format';
  } else if (err.message.includes('File size too large')) {
    message = 'File size too large for cloud storage';
    messageUrdu = 'File size cloud storage ke liye zyada badi hai';
  }
  
  return new AppError(message, 400, messageUrdu);
};

// Send error response in development
const sendErrorDev = (err, req, res) => {
  // API Error
  if (req.originalUrl.startsWith('/api')) {
    return res.status(err.statusCode).json({
      success: false,
      error: err,
      message: err.message,
      messageUrdu: err.messageUrdu || '',
      stack: err.stack
    });
  }
  
  // Rendered website error (if any)
  console.error('ERROR 💥', err);
  return res.status(err.statusCode).json({
    success: false,
    message: 'Something went wrong!',
    messageUrdu: 'Kuch galat ho gaya!'
  });
};

// Send error response in production
const sendErrorProd = (err, req, res) => {
  // API Error
  if (req.originalUrl.startsWith('/api')) {
    // Operational, trusted error: send message to client
    if (err.isOperational) {
      return res.status(err.statusCode).json({
        success: false,
        message: err.message,
        messageUrdu: err.messageUrdu || ''
      });
    }
    
    // Programming or other unknown error: don't leak error details
    console.error('ERROR 💥', err);
    return res.status(500).json({
      success: false,
      message: 'Something went wrong!',
      messageUrdu: 'Kuch galat ho gaya!'
    });
  }
  
  // Rendered website error (if any)
  if (err.isOperational) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      messageUrdu: err.messageUrdu || ''
    });
  }
  
  console.error('ERROR 💥', err);
  return res.status(err.statusCode).json({
    success: false,
    message: 'Something went wrong!',
    messageUrdu: 'Kuch galat ho gaya!'
  });
};

// Global error handling middleware
const globalErrorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  if (process.env.NODE_ENV === 'development') {
    sendErrorDev(err, req, res);
  } else {
    let error = { ...err };
    error.message = err.message;

    // Handle specific error types
    if (error.name === 'CastError') error = handleCastErrorDB(error);
    if (error.code === 11000) error = handleDuplicateFieldsDB(error);
    if (error.name === 'ValidationError') error = handleValidationErrorDB(error);
    if (error.name === 'JsonWebTokenError') error = handleJWTError();
    if (error.name === 'TokenExpiredError') error = handleJWTExpiredError();
    if (error.name === 'MulterError') error = handleMulterError(error);
    if (error.name === 'CloudinaryError') error = handleCloudinaryError(error);

    sendErrorProd(error, req, res);
  }
};

// Async error handler wrapper
const catchAsync = (fn) => {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
};

// Handle unhandled routes
const handleUnhandledRoutes = (req, res, next) => {
  const err = new AppError(
    `Can't find ${req.originalUrl} on this server!`,
    404,
    `${req.originalUrl} is server par nahi mila!`
  );
  next(err);
};

// Validation error formatter
const formatValidationErrors = (errors) => {
  return errors.map(error => ({
    field: error.param,
    message: error.msg,
    value: error.value
  }));
};

// Log errors for monitoring
const logError = (err, req) => {
  const errorLog = {
    timestamp: new Date().toISOString(),
    method: req.method,
    url: req.originalUrl,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    error: {
      name: err.name,
      message: err.message,
      stack: err.stack,
      statusCode: err.statusCode
    }
  };
  
  // In production, you might want to send this to a logging service
  console.error('Error Log:', JSON.stringify(errorLog, null, 2));
};

module.exports = {
  AppError,
  globalErrorHandler,
  catchAsync,
  handleUnhandledRoutes,
  formatValidationErrors,
  logError
};