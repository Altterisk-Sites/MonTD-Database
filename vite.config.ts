import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { settingsInitScript } from '@altterisk/game-hub';

// before the first paint: motion, internal ids and high contrast from Settings
const settingsInit = () => ({
  name: 'settings-init',
  transformIndexHtml: () => [{ tag: 'script', children: settingsInitScript, injectTo: 'head' as const }],
});

export default defineConfig({
  plugins: [react(), settingsInit()],
  base: '/',
  define: { __BUILD_DATE__: JSON.stringify(new Date().toISOString().slice(0, 10)) },
});
