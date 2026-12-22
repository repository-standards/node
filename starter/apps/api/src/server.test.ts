import type { FastifyInstance } from "fastify";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

let app: FastifyInstance;

beforeEach(async () => {
  vi.stubEnv("LOG_LEVEL", "fatal");
  const { buildServer } = await import("./server.ts");
  app = await buildServer();
});

afterEach(async () => {
  await app.close();
  vi.unstubAllEnvs();
});

function health(remoteAddress: string, forwardedFor?: string) {
  return app.inject({
    url: "/api/health",
    remoteAddress,
    headers: forwardedFor ? { "x-forwarded-for": forwardedFor } : {},
  });
}

async function exhaust(remoteAddress: string, forwardedFor?: string): Promise<void> {
  const { headers } = await health(remoteAddress, forwardedFor);
  for (let left = Number(headers["x-ratelimit-remaining"]); left > 0; left--) {
    await health(remoteAddress, forwardedFor);
  }
}

describe("rate limit", () => {
  it("counts clients behind the web app separately", async () => {
    await exhaust("127.0.0.1", "203.0.113.1");

    const limited = await health("127.0.0.1", "203.0.113.1");
    expect(limited.statusCode).toBe(429);
    expect(limited.json().errorCode).toBe("RATE_LIMITED");

    expect((await health("127.0.0.1", "203.0.113.77")).statusCode).toBe(200);
  });

  it("ignores X-Forwarded-For from an address that is not a trusted proxy", async () => {
    await exhaust("198.51.100.5", "203.0.113.1");
    expect((await health("198.51.100.5", "203.0.113.77")).statusCode).toBe(429);
  });

  it("uses the last address the trusted proxy vouches for, not the first one claimed", async () => {
    await exhaust("127.0.0.1", "192.0.2.1, 203.0.113.9");
    expect((await health("127.0.0.1", "192.0.2.2, 203.0.113.9")).statusCode).toBe(429);
  });
});
