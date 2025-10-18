/**
 * Sentry Configuration for Frontend
 * 
 * Error tracking and performance monitoring for React application
 * 
 * Environment Variables Required:
 * - VITE_SENTRY_DSN: Sentry project DSN (from sentry.io)
 * - VITE_APP_ENV: development | staging | production
 * 
 * Sampling:
 * - Traces: 10% in production (performance overhead consideration)
 * - Replays: 10% of sessions, 100% of error sessions
 */

import * as Sentry from '@sentry/react';

/**
 * Initialize Sentry for React
 * Only initializes if VITE_SENTRY_DSN is provided
 */
export function initSentry() {
  const sentryDsn = import.meta.env.VITE_SENTRY_DSN;
  
  if (!sentryDsn) {
    console.warn('⚠️  VITE_SENTRY_DSN not configured - error tracking disabled');
    return false;
  }

  const environment = import.meta.env.VITE_APP_ENV || import.meta.env.MODE || 'development';
  const isProduction = environment === 'production';

  Sentry.init({
    dsn: sentryDsn,
    environment,
    
    // Performance Monitoring
    integrations: [
      Sentry.browserTracingIntegration(),
      Sentry.replayIntegration({
        maskAllText: true, // Mask all text content for privacy
        blockAllMedia: true, // Block all media for privacy
      }),
    ],
    
    // Performance: 10% sample rate in production, 100% in dev
    tracesSampleRate: isProduction ? 0.1 : 1.0,
    
    // Session Replay: 10% of normal sessions, 100% of error sessions
    replaysSessionSampleRate: isProduction ? 0.1 : 1.0,
    replaysOnErrorSampleRate: 1.0,
    
    // Filter sensitive data before sending
    beforeSend(event, hint) {
      // Remove localStorage and sessionStorage (may contain tokens)
      if (event.contexts && event.contexts.state) {
        delete event.contexts.state;
      }

      // Filter out known non-critical errors
      if (event.exception && event.exception.values) {
        const errorMessage = event.exception.values[0].value || '';
        
        // Don't send network errors (handled by axios interceptors)
        if (errorMessage.includes('Network Error') || 
            errorMessage.includes('ECONNREFUSED') ||
            errorMessage.includes('Failed to fetch')) {
          return null;
        }

        // Don't send ResizeObserver errors (common browser bug)
        if (errorMessage.includes('ResizeObserver')) {
          return null;
        }

        // Don't send third-party script errors
        if (event.exception.values[0].stacktrace?.frames) {
          const frames = event.exception.values[0].stacktrace.frames;
          const isThirdParty = frames.some(frame => 
            frame.filename?.includes('telegram.org') ||
            frame.filename?.includes('googleapis.com')
          );
          if (isThirdParty) {
            return null;
          }
        }
      }

      return event;
    },

    // Additional options
    maxBreadcrumbs: 50,
    attachStacktrace: true,
    
    // Release tracking (optional)
    release: import.meta.env.VITE_APP_VERSION 
      ? `fckfsh-frontend@${import.meta.env.VITE_APP_VERSION}`
      : undefined,
  });

  console.log(`✅ Sentry initialized for environment: ${environment}`);
  return true;
}

/**
 * Set user context for error tracking
 * Call this after user authentication
 */
export function setSentryUser(user: { id: number; username?: string; email?: string } | null) {
  if (!user) {
    Sentry.setUser(null);
    return;
  }

  Sentry.setUser({
    id: user.id.toString(),
    username: user.username,
    email: user.email,
  });
}

/**
 * Capture custom error with context
 */
export function captureError(error: Error, context?: {
  tags?: Record<string, string>;
  extra?: Record<string, any>;
  level?: Sentry.SeverityLevel;
}) {
  Sentry.captureException(error, {
    tags: context?.tags || {},
    extra: context?.extra || {},
    level: context?.level || 'error',
  });
}

/**
 * Capture custom message
 */
export function captureMessage(
  message: string, 
  level: Sentry.SeverityLevel = 'info',
  context?: {
    tags?: Record<string, string>;
    extra?: Record<string, any>;
  }
) {
  Sentry.captureMessage(message, {
    level,
    tags: context?.tags || {},
    extra: context?.extra || {},
  });
}

/**
 * Add breadcrumb for debugging
 */
export function addBreadcrumb(
  category: string, 
  message: string, 
  data?: Record<string, any>
) {
  Sentry.addBreadcrumb({
    category,
    message,
    data,
    level: 'info',
  });
}

/**
 * Sentry Error Boundary component
 * Wrap your app with this component to catch React errors
 */
export const SentryErrorBoundary = Sentry.ErrorBoundary;

// Re-export Sentry for advanced usage
export { Sentry };

