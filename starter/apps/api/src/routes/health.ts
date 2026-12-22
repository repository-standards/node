// A route registered as a Fastify plugin - the native-DI unit of composition. Add your
// domain routes the same way and register them in server.ts.

import { checkDatabase } from "@starter/auth";
import type { FastifyInstance } from "fastify";

export async function healthRoutes(app: FastifyInstance): Promise<void> {
  app.get("/health", async () => ({ status: "ok" }));
  // Liveness says the process runs; readiness says it can serve. Add each new dependency
  // (a queue, a cache) here.
  app.get("/ready", async (request, reply) => {
    try {
      await checkDatabase();
      return { status: "ready" };
    } catch (error) {
      request.log.error({ err: error }, "readiness check failed");
      return reply.code(503).send({ status: "unavailable" });
    }
  });
}
