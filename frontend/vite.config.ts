import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const cert = env.GEOASSETS_DEV_CERT;
  const key = env.GEOASSETS_DEV_KEY;
  if (command === 'serve' && (!cert || !key)) {
    throw new Error('HTTPS development requires GEOASSETS_DEV_CERT and GEOASSETS_DEV_KEY. See frontend/README.md.');
  }
  return {
    plugins: [react()],
    server: {
      fs: { allow: [process.cwd(), resolve(process.cwd(), '../docs/product-design/design-system')] },
      port: 5173, strictPort: true,
      https: cert && key ? { cert: readFileSync(cert), key: readFileSync(key) } : undefined,
      proxy: {
        '/api': {
          target: env.VITE_API_PROXY_TARGET || 'https://localhost:7043',
          changeOrigin: false, secure: true,
          ...(env.GEOASSETS_DEV_CA ? { ssl: { ca: readFileSync(env.GEOASSETS_DEV_CA) } } : {})
        }
      }
    },
    build: { outDir: 'dist', sourcemap: false }
  };
});
