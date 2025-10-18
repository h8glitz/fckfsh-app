/**
 * Sentry Configuration for Backend
 * 
 * Error tracking and performance monitoring
 * 
 * Environment Variables Required:
 * - SENTRY_DSN: Sentry project DSN (from sentry.io)
 * - NODE_ENV: development | staging | production
 * 
 * Sampling:
 * - Traces: 10% in production (performance overhead consideration)
 * - Errors: 100% capture (all errors reported)
 */

const Sentry = require('@sentry/node');

// Optional: Node profiling (requires @sentry/profiling-node package)
let nodeProfilingIntegration = null;
try {
  const profiling = require('@sentry/profiling-node');
  nodeProfilingIntegration = profiling.nodeProfilingIntegration;
} catch (err) {
  // Profiling module not installed - profiling disabled
}

/**
 * Initialize Sentry
 * Only initializes if SENTRY_DSN is provided
 */
function initSentry() {
  const sentryDsn = process.env.SENTRY_DSN;
  
  if (!sentryDsn) {
    console.warn('⚠️  SENTRY_DSN not configured - error tracking disabled');
    return false;
  }

  const environment = process.env.NODE_ENV || 'development';
  const isProduction = environment === 'production';

  Sentry.init({
    dsn: sentryDsn,
    environment,
    
    // Performance Monitoring
    tracesSampleRate: isProduction ? 0.1 : 1.0, // 10% in prod, 100% in dev
    profilesSampleRate: nodeProfilingIntegration ? (isProduction ? 0.1 : 1.0) : 0,
    
    // Integrations (profiling optional)
    integrations: nodeProfilingIntegration ? [nodeProfilingIntegration()] : [],
    
    // Filter sensitive data before sending to Sentry
    beforeSend(event, hint) {
      // Remove sensitive data from request headers
      if (event.request && event.request.headers) {
        delete event.request.headers['authorization'];
        delete event.request.headers['cookie'];
        delete event.request.headers['x-api-key'];
      }

      // Remove sensitive data from request body
      if (event.request && event.request.data) {
        const data = event.request.data;
        if (typeof data === 'object') {
          delete data.password;
          delete data.token;
          delete data.secret;
          delete data.apiKey;
        }
      }

      // Filter out known non-critical errors
      if (event.exception && event.exception.values) {
        const errorMessage = event.exception.values[0].value || '';
        
        // Don't send network timeout errors
        if (errorMessage.includes('ECONNRESET') || 
            errorMessage.includes('ETIMEDOUT') ||
            errorMessage.includes('ENOTFOUND')) {
          return null;
        }

        // Don't send rate limit errors (expected behavior)
        if (errorMessage.includes('Too many requests') || 
            errorMessage.includes('Rate limit')) {
          return null;
        }

        // Don't send validation errors (user input errors)
        if (errorMessage.includes('Validation error') ||
            errorMessage.includes('Invalid input')) {
          return null;
        }
      }

      return event;
    },

    // Additional options
    maxBreadcrumbs: 50,
    attachStacktrace: true,
    
    // Release tracking (optional - for deployment tracking)
    release: process.env.npm_package_version 
      ? `fckfsh-backend@${process.env.npm_package_version}`
      : undefined,
  });

  console.log(`✅ Sentry initialized for environment: ${environment}`);
  return true;
}

/**
 * Set user context for error tracking
 * Call this after user authentication
 */
function setSentryUser(user) {
  // Only set user if Sentry is initialized
  if (!process.env.SENTRY_DSN) {
    return;
  }
  
  if (!user) {
    Sentry.setUser(null);
    return;
  }

  Sentry.setUser({
    id: user.id,
    username: user.username,
    email: user.email,
  });
}

/**
 * Capture custom error with context
 */
function captureError(error, context = {}) {
  Sentry.captureException(error, {
    tags: context.tags || {},
    extra: context.extra || {},
    level: context.level || 'error',
  });
}

/**
 * Capture custom message
 */
function captureMessage(message, level = 'info', context = {}) {
  Sentry.captureMessage(message, {
    level,
    tags: context.tags || {},
    extra: context.extra || {},
  });
}

/**
 * Add breadcrumb for debugging
 */
function addBreadcrumb(category, message, data = {}) {
  Sentry.addBreadcrumb({
    category,
    message,
    data,
    level: 'info',
  });
}

module.exports = {
  Sentry,
  initSentry,
  setSentryUser,
  captureError,
  captureMessage,
  addBreadcrumb,
};

