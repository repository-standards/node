import { realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";

/**
 * Was this module started directly, rather than imported by a test? Compares real paths:
 * `import.meta.url` is percent-encoded and symlink-free, `process.argv[1]` is neither.
 */
export function isEntryPoint(moduleUrl: string, script = process.argv[1]): boolean {
  if (!script) return false;
  try {
    return realpathSync(script) === realpathSync(fileURLToPath(moduleUrl));
  } catch {
    return false;
  }
}
