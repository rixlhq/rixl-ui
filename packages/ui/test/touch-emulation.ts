import {cdp} from "vite-plus/test/browser";

const LOCK_KEY = "rixl-ui:browser-touch-emulation";
const LOCK_TTL_MS = 15_000;
const WAIT_TIMEOUT_MS = 10_000;
const RETRY_MS = 25;

type LockEntry = {owner: string; expiresAt: number};

let heldBy: string | null = null;

function readLock(): LockEntry | null {
  const raw = localStorage.getItem(LOCK_KEY);
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed === "object" && parsed !== null && "owner" in parsed && "expiresAt" in parsed) {
      return parsed as LockEntry;
    }
  } catch {
    // Ignore a malformed lock and replace it.
  }
  return null;
}

function release(): void {
  if (heldBy && readLock()?.owner === heldBy) localStorage.removeItem(LOCK_KEY);
  heldBy = null;
}

async function acquire(): Promise<void> {
  const owner = crypto.randomUUID();
  const deadline = Date.now() + WAIT_TIMEOUT_MS;
  while (Date.now() < deadline) {
    const current = readLock();
    if (!current || current.expiresAt < Date.now()) {
      localStorage.setItem(LOCK_KEY, JSON.stringify({owner, expiresAt: Date.now() + LOCK_TTL_MS}));
      if (readLock()?.owner === owner) {
        heldBy = owner;
        return;
      }
    }
    await new Promise((resolve) => setTimeout(resolve, RETRY_MS));
  }
  throw new Error("Timed out waiting for browser touch emulation");
}

/** Serialize page-global CDP touch emulation across test files sharing a browser page. */
export async function enableTouchEmulation(): Promise<void> {
  if (heldBy) return;
  await acquire();
  try {
    await cdp().send("Emulation.setTouchEmulationEnabled", {enabled: true});
  } catch (error) {
    release();
    throw error;
  }
}

export async function disableTouchEmulation(): Promise<void> {
  if (!heldBy) return;
  try {
    await cdp().send("Emulation.setTouchEmulationEnabled", {enabled: false});
  } finally {
    release();
  }
}
