/**
 * Winston Logger Configuration
 * 
 * Structured logging with JSON format for production,
 * human-readable format for development.
 * 
 * Log Levels (in order of priority):
 * - error: 0 (Production incidents requiring immediate action)
 * - warn:  1 (Degraded state, should be investigated)
 * - info:  2 (Business events: user login, item purchased)
 * - http:  3 (HTTP requests - consider using morgan middleware)
 * - debug: 4 (Development debugging information)
 */

const winston = require('winston');
const path = require('path');
const fs = require('fs');

// Ensure logs directory exists
const logsDir = path.join(__dirname, '../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Define log format for production (JSON)
const productionFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.json(),
);

// Define log format for development (colorized, simple)
const developmentFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.colorize(),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    let msg = `${timestamp} [${level}]: ${message}`;
    
    // Add metadata if present
    if (Object.keys(meta).length > 0) {
      // Remove empty objects
      const filteredMeta = Object.fromEntries(
        Object.entries(meta).filter(([key, value]) => {
          if (key === 'timestamp' || key === 'level' || key === 'message') return false;
          if (value === undefined || value === null) return false;
          if (typeof value === 'object' && Object.keys(value).length === 0) return false;
          return true;
        }),
      );
      
      if (Object.keys(filteredMeta).length > 0) {
        msg += `\n${JSON.stringify(filteredMeta, null, 2)}`;
      }
    }
    
    return msg;
  }),
);

// Determine which format to use based on environment
const logFormat = process.env.NODE_ENV === 'production' 
  ? productionFormat 
  : developmentFormat;

// Create the logger instance
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || (process.env.NODE_ENV === 'production' ? 'info' : 'debug'),
  format: logFormat,
  defaultMeta: { 
    service: 'fckfsh-backend',
    environment: process.env.NODE_ENV || 'development',
  },
  transports: [
    // Write all logs with level 'error' and below to error.log
    new winston.transports.File({ 
      filename: path.join(logsDir, 'error.log'), 
      level: 'error',
      maxsize: 5242880, // 5MB
      maxFiles: 5,
      tailable: true,
      format: productionFormat, // Always use JSON for file logs
    }),
    
    // Write all logs to combined.log
    new winston.transports.File({ 
      filename: path.join(logsDir, 'combined.log'),
      maxsize: 5242880, // 5MB
      maxFiles: 5,
      tailable: true,
      format: productionFormat, // Always use JSON for file logs
    }),
  ],
  
  // Handle exceptions and rejections
  exceptionHandlers: [
    new winston.transports.File({ 
      filename: path.join(logsDir, 'exceptions.log'),
      maxsize: 5242880,
      maxFiles: 5,
    }),
  ],
  
  rejectionHandlers: [
    new winston.transports.File({ 
      filename: path.join(logsDir, 'rejections.log'),
      maxsize: 5242880,
      maxFiles: 5,
    }),
  ],
});

// Add console transport for non-production environments
if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: developmentFormat,
  }));
}

// Suppress logs in test environment (except errors)
if (process.env.NODE_ENV === 'test') {
  logger.level = process.env.LOG_LEVEL || 'error';
}

/**
 * Helper function to create child logger with additional context
 * @param {Object} context - Additional context to add to all logs
 * @returns {winston.Logger} Child logger with context
 * 
 * @example
 * const logger = require('./config/winston').child({ module: 'auth' });
 * logger.info('User logged in', { userId: 123, ip: '127.0.0.1' });
 */
logger.createModuleLogger = (context) => {
  return logger.child(context);
};

/**
 * Helper function for HTTP request logging
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {number} duration - Request duration in ms
 */
logger.logRequest = (req, res, duration) => {
  const logData = {
    method: req.method,
    url: req.originalUrl || req.url,
    status: res.statusCode,
    duration_ms: duration,
    ip: req.ip || req.connection.remoteAddress,
    userAgent: req.get('user-agent'),
    userId: req.user?.id,
  };
  
  if (res.statusCode >= 500) {
    logger.error('HTTP Request Error', logData);
  } else if (res.statusCode >= 400) {
    logger.warn('HTTP Request Warning', logData);
  } else {
    logger.http('HTTP Request', logData);
  }
};

/**
 * Helper function for business event logging
 * @param {string} event - Event name
 * @param {Object} data - Event data
 */
logger.logEvent = (event, data) => {
  logger.info(`Event: ${event}`, {
    event,
    ...data,
  });
};

// Export logger
module.exports = logger;

