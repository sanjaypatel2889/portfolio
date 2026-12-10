import { createRoot } from 'react-dom/client';
import App from './App';
import './styles/tokens.css';
import './styles/base.css';
import './styles/swarm.css';
import './styles/sections.css';

// No StrictMode: the swarm engine takes over the static DOM once, and a double mount would
// make it scan the page twice.
// The page always builds from the top, so don't let the browser restore a mid-page scroll
// position on reload (it lands after the build starts and jumps the view).
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.scrollTo(0, 0);

createRoot(document.getElementById('root')!).render(<App />);
