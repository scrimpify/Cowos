import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { createLog, loggablePath } from "./log";

// The same cases the API's masking is tested with.
const cases = JSON.parse(readFileSync(new URL("../../../../testdata/masking-cases.json", import.meta.url), "utf8")) as {
  text: { input: string; expected: string }[];
  properties: { name: string; value: string | number; expected: string | number }[];
};

function logged(fields: Record<string, string | number>) {
  const lines: string[] = [];
  createLog({ write: (l) => lines.push(l) }).info("case", fields);
  return JSON.parse(lines[0] ?? "") as Record<string, unknown>;
}

const accepted = () => Promise.resolve(new Response(null, { status: 201 }));

describe("renderer logs", () => {
  it("writes one structured line and sends the same event to Seq", () => {
    const lines: string[] = [];
    const send = vi.fn(accepted);
    const log = createLog({ environment: "Staging", seqUrl: "http://seq:5341/", apiKey: "key-1", write: (l) => lines.push(l), send });

    log.info("HTTP {Method} {Path} responded {StatusCode}", { Method: "GET", Path: "/preview/loft", StatusCode: 200 });

    const event = JSON.parse(lines[0] ?? "") as Record<string, unknown>;
    expect(event).toMatchObject({
      "@mt": "HTTP {Method} {Path} responded {StatusCode}",
      Application: "cowos-renderer",
      Environment: "Staging",
      Path: "/preview/loft",
      StatusCode: 200,
    });
    expect(Date.parse(String(event["@t"]))).not.toBeNaN();
    expect(send).toHaveBeenCalledWith(
      "http://seq:5341/ingest/clef",
      expect.objectContaining({
        method: "POST",
        body: lines[0],
        headers: { "content-type": "application/vnd.serilog.clef", "x-seq-apikey": "key-1" },
      }),
    );
  });

  it("only writes locally when no Seq server is set", () => {
    const send = vi.fn(accepted);
    createLog({ write: () => {}, send }).info("started", {});
    expect(send).not.toHaveBeenCalled();
  });

  it("masks addresses, phone numbers and codes, also inside errors", () => {
    const lines: string[] = [];
    const log = createLog({ write: (l) => lines.push(l) });

    log.error("Could not render {Path}", new Error("no page for asha@example.com, +91 98765 43210"), {
      Path: "/preview/loft?token=abc-token",
    });

    expect(lines[0]).toContain('"@l":"Error"');
    expect(lines[0]).toContain("Could not render");
    for (const secret of ["asha@example.com", "98765 43210", "abc-token"]) expect(lines[0]).not.toContain(secret);
  });

  it.each(cases.text)("masks $input", ({ input, expected }) => {
    expect(logged({ Value: input }).Value).toBe(expected);
  });

  it.each(cases.properties)("treats the property $name by its name", ({ name, value, expected }) => {
    expect(logged({ [name]: value })[name]).toBe(expected);
  });

  it.each([
    ["/u/asha%40example.com?x=1", "/u/***@example.com"],
    ["/p/%2B91%2098765%2043210", "/p/***10"],
    ["/bad/%E0%A4%A/asha%40example.com", "/bad/%E0%A4%A/***@example.com"],
    ["/preview/loft", "/preview/loft"],
  ])("logs the path %s without what it encodes", (target, expected) => {
    expect(logged({ Path: loggablePath(target) }).Path).toBe(expected);
  });

  it("says on standard error, now and then, that Seq is not taking events", async () => {
    const warnings: string[] = [];
    const replies: Response[] = [];
    const log = createLog({
      seqUrl: "http://seq:5341",
      write: () => {},
      warn: (w) => warnings.push(w),
      send: () => {
        const reply = new Response("no such key", { status: 401 });
        replies.push(reply);
        return Promise.resolve(reply);
      },
    });

    log.info("one", {});
    log.info("two", {});
    await new Promise((resolve) => setTimeout(resolve, 20));

    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toContain("401");
    expect(replies.every((reply) => reply.bodyUsed)).toBe(true);
  });

  it("carries on when Seq cannot be reached", async () => {
    const log = createLog({ seqUrl: "http://seq:5341", write: () => {}, send: () => Promise.reject(new Error("down")) });
    expect(() => log.info("started", {})).not.toThrow();
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
});
