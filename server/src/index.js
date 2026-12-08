import { createApp } from "./app.js";
import { prisma } from "./config/db.js";
import { env } from "./config/env.js";

const app = createApp();

const server = app.listen(env.port, () => {
  console.log(`[HemaCord API] Listening on http://localhost:${env.port}`);
});

async function shutdown(signal) {
  console.log(`[HemaCord API] ${signal} received, shutting down...`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
