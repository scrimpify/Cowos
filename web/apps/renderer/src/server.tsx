import { createServer } from "node:http";
import { respond } from "./respond";

const port = Number(process.env.PORT ?? 5180);

const server = createServer((req, res) => {
  const reply = respond(req.method, req.url);
  res.writeHead(reply.status, { "content-type": reply.type }).end(reply.body);
});

server.listen(port, () => console.log(`Cowos renderer listening on :${port}`));

for (const signal of ["SIGTERM", "SIGINT"] as const) {
  process.on(signal, () => server.close(() => process.exit(0)));
}
