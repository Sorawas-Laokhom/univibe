import { config } from './config.js';
import app from './app.js';
import { prisma } from './lib/prisma.js';

const server = app.listen(config.port, () => {
  console.log(`API listening on :${config.port}`);
});

let shuttingDown = false;

function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`${signal} received, shutting down`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);