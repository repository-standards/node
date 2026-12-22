import { connect } from "node:net";

/** Does something already accept connections on this port? */
export function isPortTaken(port: number, host: string): Promise<boolean> {
  // A wildcard address is one to listen on, not one to connect to.
  const target = host === "0.0.0.0" || host === "::" ? "127.0.0.1" : host;
  return new Promise((resolve) => {
    const socket = connect({ port, host: target });
    socket.once("connect", () => {
      socket.destroy();
      resolve(true);
    });
    socket.once("error", () => resolve(false));
  });
}
