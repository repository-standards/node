// Env config, validated once at boot with Zod (see ../../DECISIONS.md #6). Fail fast and
// loud on a bad environment rather than crashing deep in a request. Import `config`
// anywhere; it is frozen.

import { z } from "zod";

const EnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  // Loopback: the browser reaches this service through the web app, never directly. Set
  // 0.0.0.0 where the web app runs on another host or in another container.
  HOST: z.string().default("127.0.0.1"),
  // 4000 so the service never collides with the Next.js app on 3000 - the web app
  // rewrites /api/* here (apps/web/next.config.ts).
  PORT: z.coerce.number().int().positive().default(4000),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace"]).default("info"),
  CORS_ORIGIN: z.string().optional(), // comma-separated; unset => same-origin only
  // Whose X-Forwarded-For to believe: comma-separated addresses, CIDRs or the names Fastify's
  // `trustProxy` knows. The default covers the web app on the same host. The rate limit is
  // per client only while this covers every proxy between the browser and this service.
  TRUST_PROXY: z.string().default("loopback"),
});

const parsed = EnvSchema.safeParse(process.env);
if (!parsed.success) {
  // Do not leak values - only the failing keys.
  console.error("Invalid environment:", z.treeifyError(parsed.error));
  process.exit(1);
}

export const config = Object.freeze(parsed.data);
export type Config = typeof config;
