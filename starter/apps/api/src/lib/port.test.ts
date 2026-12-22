import { type AddressInfo, createServer, type Server } from "node:net";
import { afterEach, describe, expect, it } from "vitest";
import { isPortTaken } from "./port.ts";

let server: Server | undefined;

afterEach(() => new Promise<void>((done) => (server ? server.close(() => done()) : done())));

describe("isPortTaken", () => {
  it("sees a listener, also when asked about the wildcard address", async () => {
    const listening = createServer();
    server = listening;
    await new Promise<void>((done) => listening.listen(0, "127.0.0.1", done));
    const { port } = listening.address() as AddressInfo;

    expect(await isPortTaken(port, "127.0.0.1")).toBe(true);
    expect(await isPortTaken(port, "0.0.0.0")).toBe(true);

    await new Promise((done) => listening.close(done));
    server = undefined;
    expect(await isPortTaken(port, "127.0.0.1")).toBe(false);
  });
});
