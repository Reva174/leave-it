import 'dotenv/config';
import { createApp } from './app.js';
import { prisma } from './lib/prisma.js';

const app = createApp();
const port = Number(process.env.PORT ?? 4000);
const server = app.listen(port, () => console.log(`LEAVE.IT API listening on ${port}`));

async function shutdown() {
  server.close();
  await prisma.$disconnect();
  process.exit(0);
}
process.on('SIGINT', () => void shutdown());
process.on('SIGTERM', () => void shutdown());

export { app };
