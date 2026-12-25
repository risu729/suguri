import { bindings, defineConfig, triggers } from "cf/config";
import { loadEnv } from "vite";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

const catalogId = loadEnv("production", ".", "SUGURI_CATALOG_DATABASE_ID")[
  "SUGURI_CATALOG_DATABASE_ID"
];

export default defineConfig({
  worker: {
    name: "suguri",
    entrypoint,
    compatibilityDate: "2026-11-11",
    // Set explicitly: for an unset value cf sends no preview setting at deploy
    // (getSubdomainValues) and leaves it to the API.
    previewUrls: false,
    // Set explicitly: with no route or domain, cf resolves an unset value to true.
    // The suguri.takuk.me hostname is managed in infra, not here.
    workersDev: false,
    env: {
      DB: bindings.d1({ name: "suguri-catalog", ...(catalogId ? { id: catalogId } : {}) }),
      APP_ORIGIN: bindings.secret(),
      ACCESS_ISSUER: bindings.secret(),
      ACCESS_AUDIENCE: bindings.secret(),
      MCP_USERS: bindings.secret(),
      GOOGLE_CLIENT_ID: bindings.secret(),
      GOOGLE_CLIENT_SECRET: bindings.secret(),
      ENCRYPTION_KEY: bindings.secret(),
    },
    triggers: [triggers.scheduled({ schedule: "*/5 * * * *" })],
    observability: {
      // OAuth codes and WebSub capabilities appear in request URLs.
      // Use the redacted application audit ledger until edge logging is reviewed.
      // Set explicitly: cf sends `enabled: false` for an unset value only when it
      // updates an existing Worker; a first upload or one with migrations sends nothing.
      enabled: false,
    },
  },
});
