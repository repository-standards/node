// Next compiles this file for the edge runtime too, where the auth package cannot load, so
// everything that needs Node sits behind the runtime check, in a file of its own.

export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME === "nodejs") await import("./instrumentation-node");
}
