import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(async () => {
  const { cloudflare } = await import('@cloudflare/vite-plugin');
  return {
    plugins: [
      react(),
      cloudflare({
        viteEnvironment: { name: 'server' },
        config: {
          main: './worker/index.js',
          compatibility_flags: ['nodejs_compat'],
        },
      }),
    ],
  };
});
