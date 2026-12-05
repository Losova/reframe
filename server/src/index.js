import { access, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { createApp } from './app.js';
import { config } from './config.js';

const __filename = fileURLToPath(import.meta.url);

export async function startServer() {
  await mkdir(config.uploadDirectory, { recursive: true });
  await mkdir(config.localDataDirectory, { recursive: true });

  const app = createApp();
  const builtIndexPath = path.join(config.clientDistDirectory, 'index.html');
  const hasBuiltClient = await access(builtIndexPath)
    .then(() => true)
    .catch(() => false);

  if (hasBuiltClient) {
    app.use(express.static(config.clientDistDirectory));
    app.get(/^\/(?!api).*/, (_request, response) => {
      response.sendFile(builtIndexPath);
    });
  }

  return new Promise((resolve, reject) => {
    const server = config.host
      ? app.listen(config.port, config.host)
      : app.listen(config.port);

    server.once('error', reject);
    server.once('listening', () => {
      const address = server.address();
      const host =
        typeof address === 'object' && address?.address
          ? address.address
          : config.host || 'localhost';
      const port =
        typeof address === 'object' && address?.port ? address.port : config.port;

      console.log(`Ghostframe server running on http://${host}:${port}`);
      resolve(server);
    });
  });
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);

if (isDirectRun) {
  startServer().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
