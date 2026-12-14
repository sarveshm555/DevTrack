import AppError from '../utils/AppError.js';

const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      error: { message: err.message, statusCode: err.statusCode },
    });
  }
  // Mongoose cast error
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      error: { message: 'Invalid ID format', statusCode: 400 },
    });
  }
  // Mongoose duplicate key
  if (err.code === 11000) {
    return res.status(409).json({
      success: false,
      error: { message: 'Duplicate field value entered', statusCode: 409 },
    });
  }
  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      error: { message: errors[0] || 'Validation failed', statusCode: 400 },
    });
  }
  // JWT error
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      error: { message: 'Invalid token', statusCode: 401 },
    });
  }
  // JWT expired
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      error: { message: 'Token expired', statusCode: 401 },
    });
  }
  // Default server error
  res.status(500).json({
    success: false,
    error: { message: 'Internal server error', statusCode: 500 },
  });
};

export default errorHandler;
