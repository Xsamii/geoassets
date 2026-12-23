import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Separate component-only host. The ordinary application's HTTPS configuration is untouched.
const frontend = fileURLToPath(new URL('../../frontend/', import.meta.url));
const tokens = fileURLToPath(new URL('../../docs/product-design/design-system/', import.meta.url));
const requireFrontend = createRequire(new URL('../../frontend/package.json', import.meta.url));
const { createServer } = await import(pathToFileURL(requireFrontend.resolve('vite')).href);
const { default: react } = await import(pathToFileURL(requireFrontend.resolve('@vitejs/plugin-react')).href);
const port = Number(process.env.GEOASSETS_COMPONENT_PORT ?? '5178');
if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error('Invalid component fixture port');
const server = await createServer({
  configFile: false,
  root: frontend,
  plugins: [
    {
      name: 'component-only-routes',
      configureServer(host) {
        host.middlewares.use((request, response, next) => {
          const path = new URL(request.url ?? '/', 'http://127.0.0.1').pathname;
          if (path === '/' || /^\/(?:api|login|assets|categories)(?:\/|$)/.test(path) || /^\/src\/(?:main\.tsx|app\/|features\/)/.test(path)) {
            response.statusCode = 404;
            response.end('Component fixture host only');
            return;
          }
          next();
        });
      },
    },
    react(),
  ],
  server: { host: '127.0.0.1', port, strictPort: true, fs: { allow: [frontend, tokens] } },
});
await server.listen();
console.log(`Component fixture only: http://127.0.0.1:${port}/tests/fixtures/map.html`);
for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, async () => { await server.close(); process.exit(); });
