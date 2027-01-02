// A Vite dev server for the film scripts: the repo root on port 4322.
import { createServer } from "vite";
import { fileURLToPath } from "node:url";

export async function startServer() {
  const root = fileURLToPath(new URL("../../", import.meta.url));
  const server = await createServer({ root, logLevel: "error", server: { port: 4322, strictPort: true } });
  await server.listen();
  return { url: "http://localhost:4322", close: () => server.close() };
}
