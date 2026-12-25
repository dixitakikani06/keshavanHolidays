import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import App from './App';
import { SiteProvider } from './site';
import './styles/site.css';
import './styles/additions.css';

document.documentElement.classList.add('js');
createRoot(document.getElementById('root')!).render(<BrowserRouter><SiteProvider><App /></SiteProvider></BrowserRouter>);
