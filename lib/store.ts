import "server-only";

import fs from "node:fs/promises";
import path from "node:path";
import { createSeedData } from "@/lib/seed";
import type { StoreData } from "@/lib/types";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "store.json");

type StoreQueue = typeof globalThis & { __bbStoreQueue?: Promise<unknown> };
const globalStore = globalThis as StoreQueue;

function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const previous = globalStore.__bbStoreQueue ?? Promise.resolve();
  const next = previous.then(task, task);
  globalStore.__bbStoreQueue = next.catch(() => undefined);
  return next;
}

async function saveRaw(data: StoreData): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const temp = `${DATA_FILE}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(temp, JSON.stringify(data, null, 2), "utf8");
  await fs.rename(temp, DATA_FILE);
}

async function loadRaw(): Promise<StoreData> {
  try {
    const text = await fs.readFile(DATA_FILE, "utf8");
    return JSON.parse(text) as StoreData;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      const seeded = createSeedData();
      await saveRaw(seeded);
      return seeded;
    }
    throw error;
  }
}

export async function readStore(): Promise<StoreData> {
  return enqueue(() => loadRaw());
}

export async function writeStore<T>(
  mutate: (data: StoreData) => T | Promise<T>,
): Promise<T> {
  return enqueue(async () => {
    const data = await loadRaw();
    const result = await mutate(data);
    await saveRaw(data);
    return result;
  });
}
