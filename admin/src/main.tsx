import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router';
import App from './App';
import { AuthProvider } from './auth';
import './admin.css';
import { ToastProvider } from './ui';

// No slash at the end, so the address works typed either way.
const router = createBrowserRouter([{ path: '*', element: <ToastProvider><AuthProvider><App /></AuthProvider></ToastProvider> }], { basename: import.meta.env.BASE_URL.replace(/\/$/, '') });
createRoot(document.getElementById('root')!).render(<RouterProvider router={router} />);
