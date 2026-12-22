// Fastify service - native plugin DI, no container (see ../../DECISIONS.md #5).
// Dependencies are plugins registered on the instance and request-scoped state rides on
// hooks / decorateRequest - not an IoC container.
//
// Runs as TypeScript directly on Node 24+ (native type stripping) - `pnpm dev` watches,
// `pnpm start` runs the same entry. Relative imports therefore use explicit .ts
// extensions (tsconfig: allowImportingTsExtensions).

import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import rateLimit from "@fastify/rate-limit";
import { assertAuthEnv } from "@starter/auth";
import Fastify, { type FastifyError, type FastifyInstance, LogController } from "fastify";
import { config } from "./config.ts";
import { isEntryPoint } from "./lib/entry-point.ts";
import { sessionGate } from "./middleware/session-gate.ts";
import { healthRoutes } from "./routes/health.ts";
import { meRoutes } from "./routes/me.ts";

export async function buildServer(): Promise<FastifyInstance> {
  const app = Fastify({
    trustProxy: config.TRUST_PROXY.split(",").map((proxy) => proxy.trim()),
    logger: {
      level: config.LOG_LEVEL,
      // Redacted at the edge (DECISIONS.md #13): a leaked log line must never be a
      // leaked session. Fastify's default serializers log no headers - the wildcard
      // paths catch the first hand-rolled log call that does.
      redact: {
        paths: [
          "req.headers.authorization",
          "req.headers.cookie",
          'res.headers["set-cookie"]',
          "*.headers.authorization",
          "*.headers.cookie",
          '*.headers["set-cookie"]',
        ],
        censor: "[redacted]",
      },
    },
    // we log via the onResponse hook below, with our own shape
    logController: new LogController({ disableRequestLogging: true }),
  });

  // Cross-cutting plugins (the "middleware" layer). Order matters.
  await app.register(helmet);
  await app.register(cors, {
    origin: config.CORS_ORIGIN ? config.CORS_ORIGIN.split(",") : false,
  });
  await app.register(rateLimit, { max: 300, timeWindow: "1 minute" });

  // Default-deny: every request that is not on the public allow-list must carry a valid
  // session (DECISIONS.md #10 - the proxy is UX, this service is the boundary).
  app.decorateRequest("session", null);
  app.addHook("onRequest", sessionGate);

  // One error contract for the whole surface.
  app.setErrorHandler<FastifyError>((error, request, reply) => {
    const status = error.statusCode ?? 500;
    if (status >= 500) request.log.error({ err: error }, "unhandled error");
    reply.status(status).send({
      errorCode: errorCode(status, error.code),
      message: status >= 500 ? "Internal Server Error" : error.message,
    });
  });

  // Request lifecycle logging (structured, one line per request).
  app.addHook("onResponse", async (request, reply) => {
    request.log.info(
      { method: request.method, url: request.url, status: reply.statusCode, ms: reply.elapsedTime },
      "request",
    );
  });

  // Routes (the "routes" layer), all under /api - the same path the browser used, so the
  // web app's rewrite forwards verbatim (apps/web/next.config.ts).
  await app.register(
    async (api) => {
      await api.register(healthRoutes);
      await api.register(meRoutes);
    },
    { prefix: "/api" },
  );

  return app;
}

function errorCode(status: number, code: string | undefined): string {
  // The code of an unexpected failure (ENOTDIR, SCHEMA_MISMATCH) describes our internals.
  if (status >= 500) return "INTERNAL_ERROR";
  if (status === 429) return "RATE_LIMITED";
  return code ?? "BAD_REQUEST";
}

async function start(): Promise<void> {
  assertAuthEnv();
  const app = await buildServer();
  for (const signal of ["SIGINT", "SIGTERM"] as const) {
    process.on(signal, () => {
      app.log.info(`${signal} received, shutting down`);
      app.close().then(() => process.exit(0));
    });
  }
  await app.listen({ host: config.HOST, port: config.PORT });
}

// Only start when run directly, not when imported by a test.
if (isEntryPoint(import.meta.url)) {
  start().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
