/**
 * The renderer's logs, in the same shape as the .NET services': one JSON event per line on the
 * console (archived by CloudWatch) and the same event sent to Seq (D17, NFR-OBS-01).
 */
export interface LogOptions {
  environment?: string | undefined;
  /** Where Seq takes events. Without it, logs only go to the console. */
  seqUrl?: string | undefined;
  apiKey?: string | undefined;
  write?: (line: string) => void;
  /** Where trouble with Seq itself is reported. */
  warn?: (message: string) => void;
  send?: typeof fetch;
}

type Fields = Record<string, string | number | boolean | undefined>;

// The same rules as SensitiveData in the API; testdata/masking-cases.json tests both.
const secretName = /password|secret|token$|authorization|cookie|apikey|connectionstring|^otp|otp$/i;
const phoneName = /phone|mobile/i;
const maskPhone = (value: string) => (value.length > 4 ? `***${value.slice(-2)}` : "***");

function mask(text: string): string {
  return text
    .replace(/[\p{L}\p{N}._%+'&-]+@([\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)+)/gu, "***@$1")
    .replace(/(?<![\w-])(?:(?:\(\+?91\)|\+?91|0)[ -]?)?[6-9](?:[ -]?\d){9}(?![\w-])/g, maskPhone)
    .replace(/Bearer\s+[A-Za-z0-9._~+/=-]+/gi, "Bearer ***")
    .replace(/\beyJ[A-Za-z0-9_-]+(?:\.[A-Za-z0-9_-]*){2,4}/g, "***")
    .replace(
      /\b(password|pwd|client_secret|access_token|refresh_token|code_verifier|code|token|otp)=(?:'(?:[^']|'')*'|"[^"]*"|[^;&\s'"]+)/gi,
      "$1=***",
    );
}

/** A field as it may be written: by its name first, then by the shape of its text. */
function maskField(name: string, value: Fields[string]): Fields[string] {
  if (value === undefined) return value;
  if (secretName.test(name)) return "***";
  if (phoneName.test(name)) {
    const text = String(value);
    // A number may be a phone number; a short one, such as a count of phones, is not.
    if (typeof value === "string" || (typeof value === "number" && text.replace(/\D/g, "").length >= 7)) {
      return maskPhone(text);
    }
  }
  return typeof value === "string" ? mask(value) : value;
}

/**
 * A request target as it may be logged: without its query, which can carry tokens, and decoded,
 * so that an address written as "%40" is still seen and masked.
 */
export function loggablePath(target: string): string {
  return (target.split("?")[0] ?? "").replace(/(?:%[0-9A-Fa-f]{2})+/g, (encoded) => {
    try {
      return decodeURIComponent(encoded);
    } catch {
      // Not valid UTF-8: decode the plain ASCII in it and leave the rest as it came.
      return encoded.replace(/%([0-7][0-9A-Fa-f])/g, (_, hex: string) => String.fromCharCode(parseInt(hex, 16)));
    }
  });
}

export function createLog({
  environment = "Development",
  seqUrl,
  apiKey,
  write = console.log,
  warn = console.error,
  send = fetch,
}: LogOptions) {
  const endpoint = seqUrl ? `${seqUrl.replace(/\/+$/, "")}/ingest/clef` : null;
  let warnedAt = -Infinity;

  /** At most once a minute, so that a Seq that is down does not fill the console. */
  function report(problem: string) {
    if (performance.now() - warnedAt < 60_000) return;
    warnedAt = performance.now();
    warn(`Logging problem: ${mask(problem)}`);
  }

  function emit(template: string, fields: Fields, extra: Fields = {}) {
    const event: Fields = {
      "@t": new Date().toISOString(),
      "@mt": template,
      ...extra,
      Application: "cowos-renderer",
      Environment: environment,
      ...fields,
    };
    for (const [name, value] of Object.entries(event)) {
      if (name !== "@t") event[name] = maskField(name, value);
    }
    const line = JSON.stringify(event);
    write(line);
    if (!endpoint) return;
    const headers: Record<string, string> = { "content-type": "application/vnd.serilog.clef" };
    if (apiKey) headers["x-seq-apikey"] = apiKey;
    // A log that cannot be delivered must never fail a request; the console copy remains.
    send(endpoint, { method: "POST", headers, body: line, signal: AbortSignal.timeout(2000) })
      .then(async (reply) => {
        // An unread body keeps its connection busy.
        await reply.arrayBuffer();
        if (!reply.ok) report(`Seq refused an event with status ${reply.status}`);
      })
      .catch((error: unknown) => report(`Seq could not be reached: ${error instanceof Error ? error.message : String(error)}`));
  }

  return {
    info: (template: string, fields: Fields) => emit(template, fields),
    error: (template: string, error: unknown, fields: Fields) =>
      emit(template, fields, { "@l": "Error", "@x": error instanceof Error ? (error.stack ?? error.message) : String(error) }),
  };
}
