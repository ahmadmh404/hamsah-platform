import * as SecureStore from "expo-secure-store";

/**
 * The parent's selected child, held per signed-in Clerk user.
 *
 * Home is a route: pushing to the intake or a situation and coming back
 * remounts it, and a cold start remounts it too. A plain useState loses the
 * selection on both, which is why Home fell back to the first child. This
 * store keeps the selection for the session and persists an opaque child id
 * alongside the Clerk user id so a refresh lands on the same child.
 *
 * It is deliberately tiny and synchronous to read: Home reads the value on
 * first render after `status` is `ready`, so it never shows the first child
 * while the stored id is still loading.
 *
 * No child data is stored here beyond the opaque id the app already holds,
 * and the entry is cleared on sign-out and account change.
 */

type Status = "idle" | "loading" | "ready";

interface Entry {
  readonly childId: string | null;
  readonly status: Status;
}

const KEY_PREFIX = "hamsa.selectedChild.";

let currentSessionKey: string | null = null;
let entry: Entry = { childId: null, status: "idle" };
const listeners = new Set<() => void>();

function keyFor(sessionKey: string): string {
  return `${KEY_PREFIX}${sessionKey}`;
}

function notify(): void {
  for (const listener of listeners) listener();
}

export function subscribeToSelectedChild(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getSelectedChild(): Entry {
  return entry;
}

/**
 * Loads the persisted selection once per signed-in user. Called on mount of
 * Home; a switch to another user resets to that user's stored value.
 */
export async function loadSelectedChild(sessionKey: string): Promise<void> {
  if (currentSessionKey === sessionKey && entry.status !== "idle") return;
  currentSessionKey = sessionKey;
  entry = { childId: null, status: "loading" };
  notify();
  let stored: string | null = null;
  try {
    stored = await SecureStore.getItemAsync(keyFor(sessionKey));
  } catch {
    // A failed read falls back to no selection; Home then picks the first child.
  }
  if (currentSessionKey !== sessionKey) return;
  entry = { childId: stored ?? null, status: "ready" };
  notify();
}

/**
 * Persists the selection for the current user. `null` clears it (for example
 * when the remembered child no longer exists in the loaded list).
 */
export function selectChild(childId: string | null): void {
  if (currentSessionKey === null) return;
  entry = { childId, status: "ready" };
  notify();
  const sessionKey = currentSessionKey;
  if (childId === null) {
    void SecureStore.deleteItemAsync(keyFor(sessionKey)).catch(() => undefined);
    return;
  }
  void SecureStore.setItemAsync(keyFor(sessionKey), childId).catch(
    () => undefined,
  );
}

/** Drops the selection currently loaded in memory and its stored entry. */
export function clearLoadedSelectedChild(): void {
  if (currentSessionKey === null) return;
  const sessionKey = currentSessionKey;
  currentSessionKey = null;
  entry = { childId: null, status: "idle" };
  notify();
  void SecureStore.deleteItemAsync(keyFor(sessionKey)).catch(() => undefined);
}

/**
 * Drops the remembered selection for one user. `null` clears whatever session
 * is loaded.
 */
export function clearSelectedChild(sessionKey: string | null): void {
  if (sessionKey === null) {
    clearLoadedSelectedChild();
    return;
  }
  if (currentSessionKey === sessionKey) {
    currentSessionKey = null;
    entry = { childId: null, status: "idle" };
    notify();
  }
  void SecureStore.deleteItemAsync(keyFor(sessionKey)).catch(() => undefined);
}

/** Test hook: reset module state without touching SecureStore. */
export function resetSelectedChildForTests(): void {
  currentSessionKey = null;
  entry = { childId: null, status: "idle" };
}
