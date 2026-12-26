import { config } from "dotenv";

// Next.js loads .env* natively; loading here covers standalone scripts
// (e.g. db:migrate) and never overrides variables already in process.env.
config({ path: ".env.local", quiet: true });
config({ path: ".env", quiet: true });

export function getMongoUri(): string {
  return process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/brewnbloom";
}

export function getMongoDbName(): string | undefined {
  const db = process.env.MONGODB_DB?.trim();
  return db ? db : undefined;
}

export function getSessionSecret(): string {
  return process.env.SESSION_SECRET || "brewnbloom-local-dev-secret-change-me";
}

export function getAdminSeedCredentials(): { email: string; password: string } {
  return {
    email: (process.env.ADMIN_EMAIL || "admin@brewnbloom.in").toLowerCase(),
    password: process.env.ADMIN_PASSWORD || "Bloom@2026",
  };
}

export function getOpenAIConfig(): {
  apiKey: string;
  baseURL: string | undefined;
  model: string;
  timeoutMs: number;
} {
  const apiKey = process.env.OPENAI_API_KEY?.trim() || "";
  const baseURL = process.env.OPENAI_BASE_URL?.trim() || undefined;
  const model = process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini";
  const timeoutRaw = Number(process.env.OPENAI_TIMEOUT_MS);
  const timeoutMs =
    Number.isFinite(timeoutRaw) && timeoutRaw > 0 ? timeoutRaw : 30000;
  return { apiKey, baseURL, model, timeoutMs };
}

export function isOpenAIConfigured(): boolean {
  return getOpenAIConfig().apiKey.length > 0;
}
