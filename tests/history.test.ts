import assert from "node:assert/strict";
import test from "node:test";
import { addHistoryEntry, filterHistory, groupHistory, restoreDeletedEntry, restoreHistory, toggleHistoryPin } from "../src/calculation/history";
import type { HistoryEntry } from "../src/calculation/types";

const entry = (id: string, createdAt: number, pinned = false): HistoryEntry => ({ id, createdAt, pinned, expression: "12×3", result: "36" });

test("history restores legacy entries, rejects invalid records and deduplicates IDs", () => {
  const legacy = { id: "old", expression: "1+2", result: "3", createdAt: 1 };
  const restored = restoreHistory([legacy, legacy, entry("new", 2, true), { ...legacy, id: "bad", createdAt: Infinity }, null]);
  assert.deepEqual(restored.map(x => [x.id, x.pinned]), [["new", true], ["old", false]]);
});
test("history searches normalized numerals, operators and complete calculations", () => {
  const items = [entry("a", 2, true), { ...entry("b", 1), expression: "5+2", result: "7" }];
  assert.deepEqual(filterHistory(items, "۱۲*۳", false).map(x => x.id), ["a"]);
  assert.deepEqual(filterHistory(items, "٣٦", false).map(x => x.id), ["a"]);
  assert.deepEqual(filterHistory(items, "5+2=7", false).map(x => x.id), ["b"]);
  assert.deepEqual(filterHistory(items, "", true).map(x => x.id), ["a"]);
  assert.equal(filterHistory(items, "nothing", false).length, 0);
});
test("history groups by local calendar boundaries including year rollover", () => {
  const now = new Date(2027, 0, 1, 12);
  const items = [entry("a", new Date(2027, 0, 1, 0).getTime()), entry("b", new Date(2026, 11, 31, 23, 59).getTime()), entry("c", new Date(2026, 11, 30).getTime())];
  assert.deepEqual(groupHistory(items, now).map(s => [s.key, s.data[0].id]), [["today","a"],["yesterday","b"],["older","c"]]);
});
test("history pin toggles without changing other entries or their ordering", () => {
  const items = [entry("a", 2), entry("b", 1)];
  const next = toggleHistoryPin(items, "a");
  assert.equal(next[0].pinned, true);
  assert.equal(items[0].pinned, false);
  assert.equal(next[1], items[1]);
  assert.equal(toggleHistoryPin(next, "a")[0].pinned, false);
});
test("history suppresses consecutive duplicate calculations and enforces 500 records", () => {
  const items = Array.from({length: 500}, (_, i) => entry(String(i), 500-i));
  assert.equal(addHistoryEntry(items, entry("dup", 501)), items);
  const next = addHistoryEntry(items, {...entry("new", 501), expression: "2+2", result: "4"});
  assert.equal(next.length, 500);
  assert.equal(next[0].id, "new");
  assert.equal(next.some(x => x.id === "499"), false);
});
test("undo restores original timestamp and pin, even at capacity, without duplicate IDs", () => {
  const items = Array.from({length: 500}, (_, i) => entry(String(i), 500-i));
  const deleted = entry("deleted", 0, true);
  const next = restoreDeletedEntry(items, deleted);
  assert.equal(next.length, 500);
  assert.equal(next[499], deleted);
  assert.equal(restoreDeletedEntry(next, deleted), next);
  const mid = entry("middle", 300.5);
  const restored = restoreDeletedEntry(items.slice(0, 100), mid);
  assert.equal(restored[restored.length - 1], mid);
});
