import path from "node:path";
import { build } from "./build";

const root = path.resolve(import.meta.dir, "..");
const dist = path.join(root, "dist");
const port = Number(process.env.PORT || 4173);

await build();

function resolveFile(url: URL): string {
  let pathname = decodeURIComponent(url.pathname);
  if (pathname.endsWith("/")) pathname += "index.html";
  if (!path.extname(pathname)) pathname += "/index.html";
  const filePath = path.join(dist, pathname);
  if (!filePath.startsWith(dist)) return path.join(dist, "404", "index.html");
  return filePath;
}

const server = Bun.serve({
  hostname: "127.0.0.1",
  port,
  async fetch(req) {
    const url = new URL(req.url);
    let file = Bun.file(resolveFile(url));
    if (!(await file.exists())) {
      file = Bun.file(path.join(dist, "404", "index.html"));
      return new Response(file, { status: 404, headers: { "content-type": "text/html; charset=utf-8" } });
    }
    return new Response(file);
  },
});

console.log(`Prescrivio preview running at http://127.0.0.1:${server.port}`);
