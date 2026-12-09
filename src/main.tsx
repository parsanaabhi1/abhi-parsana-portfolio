import '@fontsource-variable/space-grotesk';
import '@fontsource-variable/inter';
import '@fontsource/ibm-plex-mono/300.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import '@fontsource/ibm-plex-mono/600.css';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles/reference.css';
import './styles/global.css';
import { THEME } from './reference3d/config.js';
import { applyColorHuntTheme } from './reference3d/colorHuntTheme.js';

try {
  const saved = localStorage.getItem(THEME.storageKey);
  applyColorHuntTheme(saved && /^#[0-9a-f]{6}$/i.test(saved) ? saved : THEME.ink);
} catch {
  applyColorHuntTheme(THEME.ink);
}

const root = document.getElementById('root');
if (!root) throw new Error('Root element #root was not found.');

createRoot(root).render(<App />);
