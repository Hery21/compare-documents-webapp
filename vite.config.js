import legacy from '@vitejs/plugin-legacy';
import { defineConfig } from 'vite';

export default defineConfig({
  // Relative asset paths so the build works from any folder on a static host.
  base: './',
  // Old Safari (iPad 3, iOS 9) gets a second, transpiled build; newer browsers never load it.
  plugins: [legacy({ targets: ['ios >= 9'] })],
  // The default minifier writes template literals back into the transpiled files; terser does not.
  build: { cssTarget: 'safari9', minify: 'terser' },
});
