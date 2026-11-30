import { createServer } from "node:http";
import { renderPreview } from "./render";

const port = Number(process.env.PORT ?? 5180);

const server = createServer((req, res) => {
  const url = new URL(req.url ?? "/", "http://renderer");
  if (req.method === "GET" && url.pathname === "/healthz") {
    res.writeHead(200, { "content-type": "application/json" }).end('{"status":"ok"}');
    return;
  }
  const preview = /^\/preview\/([a-z]+)$/.exec(url.pathname);
  if (req.method === "GET" && preview) {
    const html = renderPreview(preview[1] ?? "");
    if (html) {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" }).end(html);
      return;
    }
  }
  res.writeHead(404, { "content-type": "text/plain" }).end("Not found");
});

server.listen(port, () => console.log(`Cowos renderer listening on :${port}`));

for (const signal of ["SIGTERM", "SIGINT"] as const) {
  process.on(signal, () => server.close(() => process.exit(0)));
}
