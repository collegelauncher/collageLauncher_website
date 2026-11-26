const { sendError } = require('../common/utils/response')
const logger = require('../config/logger')

const globalErrorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500
  let message = err.message || 'Internal server error'
  let errors = null

  // 1. Mongoose ValidationError
  if (err.name === 'ValidationError') {
    statusCode = 400
    message = 'Validation failed'
    errors = Object.keys(err.errors).map(k => ({
      field: k,
      message: err.errors[k].message
    }))
  }

  // 2. Mongoose CastError (invalid ObjectId)
  else if (err.name === 'CastError') {
    statusCode = 400
    message = 'Invalid ID format: ' + err.value
  }

  // 3. Mongoose Duplicate Key
  else if (err.code === 11000) {
    statusCode = 409
    const field = Object.keys(err.keyValue || {})[0] || 'Field'
    message = field.charAt(0).toUpperCase() + field.slice(1) + ' already exists.'
  }

  // 4. JWT TokenExpiredError
  else if (err.name === 'TokenExpiredError') {
    statusCode = 401
    message = 'Token has expired.'
  }

  // 5. JWT JsonWebTokenError
  else if (err.name === 'JsonWebTokenError') {
    statusCode = 401
    message = 'Invalid token.'
  }

  // 6. Multer errors
  else if (err.name === 'MulterError') {
    statusCode = 400
    if (err.code === 'LIMIT_FILE_SIZE') {
      message = 'File too large. Maximum size is 10MB.'
    } else if (err.code === 'LIMIT_FILE_COUNT') {
      message = 'Too many files.'
    } else {
      message = err.message
    }
  }

  // Log 500 errors
  if (statusCode === 500) {
    logger.error(err)
  }

  const response = {
    success: false,
    message,
    errors,
    timestamp: new Date().toISOString()
  }

  // Include stack trace only in development
  if (process.env.NODE_ENV === 'development' && statusCode === 500) {
    response.stack = err.stack
  }

  return res.status(statusCode).json(response)
}

module.exports = globalErrorHandler
