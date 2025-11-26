import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Dev-only debug widget: shows masked JWT presence and Authorization status
try {
  if (import.meta.env.VITE_DEBUG_API === 'true') {
    const mask = (t) => (t ? (t.length > 10 ? `${t.slice(0,6)}...${t.slice(-4)}` : t) : '—');
    const el = document.createElement('div');
    el.id = 'api-debug-widget';
    Object.assign(el.style, {
      position: 'fixed',
      right: '12px',
      bottom: '12px',
      zIndex: 9999,
      padding: '8px 10px',
      background: 'rgba(0,0,0,0.7)',
      color: '#fff',
      fontSize: '12px',
      borderRadius: '6px',
      fontFamily: 'monospace',
      maxWidth: '320px'
    });
    el.innerText = 'API debug: initializing...';
    document.body.appendChild(el);

    const update = () => {
      const token = localStorage.getItem('jwt_token') || sessionStorage.getItem('jwt_token');
      const hasAuth = !!token;
      el.innerText = `API debug\nAuthorization: ${hasAuth ? 'yes' : 'no'}\nToken: ${mask(token)}`;
    };

    const btn = document.createElement('button');
    btn.innerText = 'Test /paciente';
    Object.assign(btn.style, {
      display: 'block',
      marginTop: '6px',
      padding: '6px 8px',
      fontSize: '12px',
      cursor: 'pointer'
    });

    const result = document.createElement('pre');
    Object.assign(result.style, { whiteSpace: 'pre-wrap', marginTop: '6px', fontSize: '11px', maxHeight: '200px', overflow: 'auto' });

    btn.addEventListener('click', async () => {
      const token = localStorage.getItem('jwt_token') || sessionStorage.getItem('jwt_token');
      const url = (import.meta.env.VITE_API_URL || '') + '/paciente';
      result.textContent = 'Loading...';
      try {
        const headers = { 'Content-Type': 'application/json' };
        if (token) headers['Authorization'] = `Bearer ${token}`;
        const r = await fetch(url, { method: 'GET', mode: 'cors', headers });
        const text = await r.text();
        result.textContent = `Status: ${r.status}\n\n${text}`;
      } catch (err) {
        result.textContent = `Error: ${err.message}`;
      }
    });

    el.appendChild(btn);
    el.appendChild(result);

    update();
    // refresh periodically
    setInterval(update, 2000);
  }
} catch {
  // ignore in non-Vite contexts
}

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
