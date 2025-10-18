import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import './styles/fonts.css';

// ============================================================
// P1 ERROR TRACKING: Initialize Sentry (T049)
// Must be initialized before React renders
// ============================================================
import { initSentry } from './shared/lib/sentry';
initSentry();

ReactDOM.createRoot(document.getElementById('root')).render(
  <App />
);
