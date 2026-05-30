import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Toaster } from 'react-hot-toast';
import { BrowserRouter } from 'react-router-dom';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
      <Toaster
        position="bottom-center"
        toastOptions={{
          style: {
            background: '#000',
            color: '#fff',
            borderRadius: '2px',
            fontSize: '14px',
            boxShadow: 'none',
          },
        }}
      />
    </BrowserRouter>
  </StrictMode>,
);
