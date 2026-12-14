import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import {
  createApp,
  generateTemplateBuffer,
  IMPORT_TEMPLATES,
  STUDENT_TEMPLATE_HEADERS,
  verifyFirebaseBearerToken,
  type TemplateSchema,
  type TemplateType,
  type VerifiedFirebaseClaims,
} from './src/app.js';

export {
  createApp,
  generateTemplateBuffer,
  IMPORT_TEMPLATES,
  STUDENT_TEMPLATE_HEADERS,
  verifyFirebaseBearerToken,
  type TemplateSchema,
  type TemplateType,
  type VerifiedFirebaseClaims,
};

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

function resolveClientDistDir(): string {
  const compiledSibling = path.resolve(__dirname, 'client');
  if (fs.existsSync(path.join(compiledSibling, 'index.html'))) {
    return compiledSibling;
  }
  return path.resolve(__dirname, 'dist', 'client');
}

async function startServer() {
  const app = createApp();
  const isProd = process.env.NODE_ENV === 'production';

  if (isProd) {
    const distClient = resolveClientDistDir();
    app.use(express.static(distClient));
    app.use((_req, res) => {
      res.sendFile(path.join(distClient, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, HOST, () => {
    console.log(`SRCW Project Monitoring Portal listening on http://${HOST}:${PORT}`);
  });
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isMain) {
  startServer().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}
