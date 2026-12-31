import { useSyncExternalStore } from "react";
import { toast } from "sonner";
import { currentUser, RuleError } from "./logic";
import { getSeed } from "./seed";
import type { PlatformState, Role } from "./types";

/** The only module that reads or writes saved data. Moving to a server means replacing this file. */
const KEY = "crowdfunding-demo-v1";
let state: PlatformState | null = null;
const listeners = new Set<() => void>();

function read(): PlatformState {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null") as PlatformState | null;
    if (saved?.version === 1) return saved;
  } catch {
    // Unreadable or blocked storage: start from the example data.
  }
  return getSeed();
}
const snapshot = () => (state ??= read());

function commit(next: PlatformState) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    toast.warning("Your browser blocked saving, so changes last until you reload.");
  }
  listeners.forEach((l) => l());
}

function onStorage(e: StorageEvent) {
  if (e.key !== KEY && e.key !== null) return;
  state = read();
  listeners.forEach((l) => l());
}
function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

export const usePlatform = () => useSyncExternalStore(subscribe, snapshot, getSeed);
export const useCurrentUser = () => currentUser(usePlatform());

/** Applies a rule and shows the outcome. Returns whether it worked. */
export function run(rule: (s: PlatformState) => PlatformState, success: string): boolean {
  try {
    commit(rule(snapshot()));
    toast.success(success);
    return true;
  } catch (error) {
    if (!(error instanceof RuleError)) throw error;
    toast.error(error.message);
    return false;
  }
}

export function enterDemo(role: Role): boolean {
  const user = snapshot().users.find((u) => u.role === role);
  if (!user) {
    toast.error(`No ${role} is left in the demo. Reset the demo data to bring one back.`);
    return false;
  }
  commit({ ...snapshot(), sessionUserId: user.id });
  return true;
}
export const leaveDemo = () => commit({ ...snapshot(), sessionUserId: null });
export const resetDemo = () => commit({ ...getSeed(), sessionUserId: null });

/** Files a visitor picks are shown until the page reloads; they are not saved. */
const previews = new Map<string, string>();
export const setPreview = (id: string, url: string) => previews.set(id, url);
export const getPreview = (id: string) => previews.get(id);
