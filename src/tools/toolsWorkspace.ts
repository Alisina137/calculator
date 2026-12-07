import { unitCategories, type UnitCategoryId } from "./unitData";
export const toolIds = ["percentage","discount","unit","age","date","tip","tax","loan","savings","profit","unitPrice","currency"] as const;
export type ToolId = typeof toolIds[number];
export type UnitPair = { category: UnitCategoryId; from: string; to: string };
export type ToolsWorkspace = { drafts: Record<string,string>; favorites: ToolId[]; recent: ToolId[]; favoritePairs: UnitPair[]; recentPairs: UnitPair[] };
export const emptyWorkspace: ToolsWorkspace = { drafts:{}, favorites:[], recent:[], favoritePairs:[], recentPairs:[] };
export function pairKey(pair: UnitPair) { return pair.category + ":" + pair.from + ":" + pair.to; }
export function validPair(value: unknown): value is UnitPair {
  if (!value || typeof value !== "object") return false;
  const p = value as Partial<UnitPair>;
  const category = unitCategories.find(c=>c.id===p.category);
  return !!category && category.units.some(u=>u.id===p.from) && category.units.some(u=>u.id===p.to);
}
export function uniqueRecent<T>(items:T[], value:T, key:(item:T)=>string, limit=10) {
  return [value,...items.filter(item=>key(item)!==key(value))].slice(0,limit);
}
export function normalizeWorkspace(value: unknown): ToolsWorkspace {
  if (!value || typeof value !== "object") return emptyWorkspace;
  const p=value as Partial<ToolsWorkspace>;
  const validIds=(v:unknown):ToolId[]=>Array.isArray(v)?[...new Set(v.filter((id):id is ToolId=>toolIds.includes(id as ToolId)))]:[];
  const pairs=(v:unknown):UnitPair[]=>Array.isArray(v)?v.filter(validPair).filter((item,i,list)=>list.findIndex(x=>pairKey(x)===pairKey(item))===i).slice(0,20):[];
  const drafts:Record<string,string>={};
  if(p.drafts && typeof p.drafts==="object") for(const [k,v] of Object.entries(p.drafts)) {
    if (/^(percentage|discount|unit|age|date|tip|tax|loan|savings|profit|unitPrice|currency)\.[a-zA-Z]+$/.test(k) && typeof v==="string" && v.length<=(k==="currency.snapshot"?8192:1024)) drafts[k]=v;
  }
  return {drafts, favorites:validIds(p.favorites), recent:validIds(p.recent).slice(0,5), favoritePairs:pairs(p.favoritePairs),recentPairs:pairs(p.recentPairs).slice(0,10)};
}
