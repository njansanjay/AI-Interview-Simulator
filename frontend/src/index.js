import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import { GoogleOAuthProvider } from '@react-oauth/google';

console.log("CLIENT ID:", process.env.REACT_APP_GOOGLE_CLIENT_ID);

const adobeFontsKit = process.env.REACT_APP_ADOBE_FONTS_KIT_ID;

if (adobeFontsKit && /^[a-z\d]+$/i.test(adobeFontsKit)) {
  const stylesheet = document.createElement('link');
  stylesheet.rel = 'stylesheet';
  stylesheet.href = `https://use.typekit.net/${adobeFontsKit}.css`;
  document.head.appendChild(stylesheet);
}

const root = ReactDOM.createRoot(document.getElementById('root'));

root.render(
  <React.StrictMode>
    <GoogleOAuthProvider clientId={process.env.REACT_APP_GOOGLE_CLIENT_ID}>
      <App />
    </GoogleOAuthProvider>
  </React.StrictMode>
);
