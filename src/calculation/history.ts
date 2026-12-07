import type { HistoryEntry } from "./types";
import { normalizeDigits } from "../utils/numerals";

export const HISTORY_LIMIT = 500;
export type HistoryPeriod = "today" | "yesterday" | "older";
export type HistorySection = { key: HistoryPeriod; data: HistoryEntry[] };

export function restoreHistory(value: unknown): HistoryEntry[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  return value.filter((item): item is HistoryEntry => {
    if (!item || typeof item !== "object") return false;
    if (typeof item.id !== "string" || !item.id || seen.has(item.id) ||
        typeof item.expression !== "string" || typeof item.result !== "string" ||
        typeof item.createdAt !== "number" || !Number.isFinite(new Date(item.createdAt).getTime())) return false;
    seen.add(item.id);
    return true;
  }).map(entry => ({ id: entry.id, expression: entry.expression, result: entry.result,
    createdAt: entry.createdAt, pinned: entry.pinned === true }))
    .sort((a, b) => b.createdAt - a.createdAt).slice(0, HISTORY_LIMIT);
}

export function addHistoryEntry(history: HistoryEntry[], entry: HistoryEntry): HistoryEntry[] {
  const latest = history[0];
  if (latest?.expression === entry.expression && latest.result === entry.result) return history;
  return [entry, ...history].slice(0, HISTORY_LIMIT);
}

export function toggleHistoryPin(history: HistoryEntry[], id: string): HistoryEntry[] {
  return history.map(entry => entry.id === id ? { ...entry, pinned: !entry.pinned } : entry);
}

export function restoreDeletedEntry(history: HistoryEntry[], entry: HistoryEntry): HistoryEntry[] {
  if (history.some(item => item.id === entry.id)) return history;
  const next = [...history, entry].sort((a, b) => b.createdAt - a.createdAt);
  // Undo must restore the chosen entry even if the history filled up since deletion.
  if (next.length > HISTORY_LIMIT) {
    const index = next[next.length - 1].id === entry.id ? next.length - 2 : next.length - 1;
    if (index >= 0) next.splice(index, 1);
  }
  return next;
}

function searchKey(value: string) {
  return normalizeDigits(value).toLowerCase().replace(/[\s,]/g, "")
    .replace(/−/g, "-").replace(/×/g, "*").replace(/÷/g, "/");
}

export function filterHistory(history: HistoryEntry[], query: string, pinnedOnly: boolean): HistoryEntry[] {
  const needle = searchKey(query);
  return history.filter(entry => (!pinnedOnly || entry.pinned === true) &&
    (!needle || searchKey(entry.expression).includes(needle) || searchKey(entry.result).includes(needle) ||
      searchKey(entry.expression + "=" + entry.result).includes(needle)));
}

export function groupHistory(history: HistoryEntry[], now = new Date()): HistorySection[] {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1).getTime();
  const groups: Record<HistoryPeriod, HistoryEntry[]> = { today: [], yesterday: [], older: [] };
  for (const entry of history) {
    groups[entry.createdAt >= today ? "today" : entry.createdAt >= yesterday ? "yesterday" : "older"].push(entry);
  }
  return (["today", "yesterday", "older"] as const).filter(key => groups[key].length)
    .map(key => ({ key, data: groups[key] }));
}
