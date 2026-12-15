// The starting point. It finds the empty <div id="root"> in index.html
// and tells React to draw the App component inside it.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';

createRoot(document.getElementById('root')).render(
  // StrictMode runs extra checks during development only. It warns about
  // common mistakes and does nothing in the built version.
  <StrictMode>
    <App />
  </StrictMode>,
);
