// Runs once when the server boots, before it takes a request.

import { assertAuthEnv } from "@starter/auth";

try {
  assertAuthEnv();
} catch (error) {
  // Next logs an error thrown from here and keeps serving.
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
