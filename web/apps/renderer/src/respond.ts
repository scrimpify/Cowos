import { renderPreview } from "./render";

export interface Reply {
  status: number;
  type: string;
  body: string;
}

const notFound: Reply = { status: 404, type: "text/plain", body: "Not found" };

/** The request path, or null for a target the URL parser rejects, such as "//". */
function pathOf(target: string | undefined): string | null {
  try {
    return new URL(target ?? "/", "http://renderer").pathname;
  } catch {
    return null;
  }
}

/** What the renderer answers to one request. */
export function respond(method: string | undefined, target: string | undefined): Reply {
  const path = pathOf(target);
  if (path === null) return notFound;
  if (method === "GET" && path === "/healthz") {
    return { status: 200, type: "application/json", body: '{"status":"ok"}' };
  }
  const preview = /^\/preview\/([a-z]+)$/.exec(path);
  if (method === "GET" && preview) {
    const html = renderPreview(preview[1] ?? "");
    if (html) return { status: 200, type: "text/html; charset=utf-8", body: html };
  }
  return notFound;
}
