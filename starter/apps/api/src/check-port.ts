// Runs before the watcher in `pnpm dev`. `node --watch` outlives a failed listen, so with the
// port taken the stack would stay up and the web app would proxy /api/* to whatever holds it.

import { config } from "./config.ts";
import { isPortTaken } from "./lib/port.ts";

if (await isPortTaken(config.PORT, config.HOST)) {
  console.error(
    `Port ${config.PORT} is already in use. Stop what listens there, or move both sides: PORT=4100 API_ORIGIN=http://127.0.0.1:4100 pnpm dev`,
  );
  process.exit(1);
}
