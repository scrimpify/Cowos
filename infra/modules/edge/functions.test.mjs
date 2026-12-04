// The CloudFront functions, run in Node. Run with: node --test infra/modules/edge/functions.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const load = (file) => new Function(`${readFileSync(new URL(file, import.meta.url), "utf8")}; return handler;`)();

test("X-Cowos-Host is the hostname the viewer used, whatever the client sent", () => {
  const handler = load("./api-host.js");
  const request = handler({
    request: { uri: "/api/v1/status", headers: { host: { value: "space.cowos.test" }, "x-cowos-host": { value: "victim.cowos.test" } } },
  });
  assert.deepEqual(request.headers["x-cowos-host"], { value: "space.cowos.test" });
  assert.equal(request.uri, "/api/v1/status");
});

test("the API behaviour runs that function", () => {
  const terraform = readFileSync(new URL("./main.tf", import.meta.url), "utf8");
  const api = terraform.slice(terraform.indexOf("ordered_cache_behavior"), terraform.indexOf("restrictions {"));
  assert.match(api, /function_arn\s*=\s*aws_cloudfront_function\.api_host\.arn/);
});
