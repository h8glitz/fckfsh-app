import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import './styles/fonts.css';
import telegramAnalytics from '@telegram-apps/analytics';

telegramAnalytics.init({
    token: import.meta.env.VITE_ANALYTICS_TOKEN,
    appName: import.meta.env.VITE_ANALYTICS_APPNAME,
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
