import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import helmet from 'helmet';
import apiRouter from './routes/api.js';

const rootDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = path.join(rootDir, 'public');
// Leaflet is self-hosted from node_modules (no third-party CDN, strict CSP).
const leafletDir = path.join(rootDir, 'node_modules', 'leaflet', 'dist');

/** Builds the Express app (exported separately from listen() so tests can use it). */
export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com'],
          // blob: shows the user's own photo (room scan) before and after analysis.
          imgSrc: ["'self'", 'data:', 'blob:', 'https://tile.openstreetmap.org'],
          connectSrc: ["'self'"],
        },
      },
      // Helmet defaults to "no-referrer", but OpenStreetMap's tile usage policy
      // requires a Referer header: without it tiles return "403 Access blocked".
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    }),
  );

  app.use(express.json({ limit: '10kb' }));
  app.use('/api', apiRouter);
  app.use('/vendor/leaflet', express.static(leafletDir));
  app.use(express.static(publicDir, { extensions: ['html'] }));

  // 404 for unknown API routes.
  app.use('/api', (_req, res) => res.status(404).json({ error: 'Route inconnue.' }));

  // Central error handler: never leak stack traces to the client.
  app.use((err, _req, res, _next) => {
    if (err.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'JSON invalide.' });
    }
    if (err.type === 'entity.too.large') {
      return res.status(413).json({ error: 'Requête trop volumineuse.' });
    }
    console.error(err);
    return res.status(500).json({ error: 'Erreur interne du serveur.' });
  });

  return app;
}
