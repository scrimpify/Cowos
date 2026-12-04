import { createServer } from "node:http";
import { createLog, loggablePath } from "./log";
import { respond, type Reply } from "./respond";

const port = Number(process.env.PORT ?? 5180);
const log = createLog({
  environment: process.env.COWOS_ENVIRONMENT,
  seqUrl: process.env.SEQ_URL,
  apiKey: process.env.SEQ_API_KEY,
});

const server = createServer((req, res) => {
  const started = performance.now();
  const request = { Method: req.method ?? "", Path: loggablePath(req.url ?? "") };
  let reply: Reply;
  try {
    reply = respond(req.method, req.url);
  } catch (error) {
    log.error("Could not answer {Method} {Path}", error, request);
    reply = { status: 500, type: "text/plain", body: "Something went wrong" };
  }
  res.writeHead(reply.status, { "content-type": reply.type }).end(reply.body);
  // Health checks would drown the log.
  if (request.Path !== "/healthz") {
    log.info("HTTP {Method} {Path} responded {StatusCode} in {Elapsed} ms", {
      ...request,
      StatusCode: reply.status,
      Elapsed: Math.round(performance.now() - started),
    });
  }
});

server.listen(port, () => log.info("Cowos renderer listening on port {Port}", { Port: port }));

for (const signal of ["SIGTERM", "SIGINT"] as const) {
  process.on(signal, () => server.close(() => process.exit(0)));
}
