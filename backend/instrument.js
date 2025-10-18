/**
 * Sentry Instrumentation
 * 
 * This file MUST be imported first in server.js before any other imports.
 * Following official Sentry Node.js documentation for v8.x
 * 
 * Minimal configuration to avoid startup crashes.
 * 
 * Documentation: https://docs.sentry.io/platforms/node/
 */

const Sentry = require('@sentry/node');

// Only initialize Sentry if DSN is provided
const sentryDsn = process.env.SENTRY_DSN;

if (sentryDsn) {
  try {
    Sentry.init({
      dsn: sentryDsn,
      
      // Environment
      environment: process.env.NODE_ENV || 'development',
      
      // Performance Monitoring (reduced sampling to minimize overhead)
      tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 0.5,
      
      // Enable debug only in development
      debug: process.env.NODE_ENV === 'development',
      
      // Filter sensitive data
      beforeSend(event) {
        // Remove authorization headers
        if (event.request && event.request.headers) {
          delete event.request.headers['authorization'];
          delete event.request.headers['cookie'];
        }
        return event;
      },
    });
    
    console.log('[Sentry] Initialized successfully for environment:', process.env.NODE_ENV || 'development');
  } catch (error) {
    // Don't crash the app if Sentry fails
    console.error('[Sentry] Failed to initialize:', error.message);
  }
} else {
  console.log('[Sentry] DSN not configured - error tracking disabled');
}

// Export Sentry instance for use in other modules
module.exports = Sentry;
