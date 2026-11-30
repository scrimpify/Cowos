import createClient from "openapi-fetch";
import type { paths } from "./schema.gen";

export type { components, paths } from "./schema.gen";

/**
 * A typed client for the Cowos API. The types are generated from the API's OpenAPI
 * document (`pnpm api-client:generate`); every app calls the API on its own origin under /api.
 */
export function createCowosClient(baseUrl = "/") {
  return createClient<paths>({ baseUrl, credentials: "same-origin" });
}

export type CowosClient = ReturnType<typeof createCowosClient>;
