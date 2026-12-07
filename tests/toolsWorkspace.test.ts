import assert from "node:assert/strict";
import test from "node:test";
import { normalizeWorkspace, uniqueRecent, validPair, pairKey } from "../src/tools/toolsWorkspace";
test("tool workspace sanitizes saved inputs, favorites and unit pairs",()=>{
 const pair={category:"length",from:"meter",to:"foot"};
 const state=normalizeWorkspace({drafts:{"percentage.first":"12","unknown.x":"secret"},favorites:["unit","unit","unknown"],recent:["age","date"],favoritePairs:[pair,pair,{...pair,to:"invalid"}]});
 assert.deepEqual(state.drafts,{"percentage.first":"12"});
 assert.deepEqual(state.favorites,["unit"]);assert.deepEqual(state.favoritePairs,[pair]);
 assert.equal(validPair(pair),true);assert.equal(validPair({...pair,category:"mass"}),false);
});
test("recent lists deduplicate and stay bounded",()=>{
 assert.deepEqual(uniqueRecent(["a","b","c"],"b",x=>x,2),["b","a"]);
 assert.equal(pairKey({category:"length",from:"meter",to:"foot"}),"length:meter:foot");
});

import { tools, toolGroups } from "../src/tools/toolCatalog";
import { toolIds } from "../src/tools/toolsWorkspace";

test("simplified tool catalog keeps every tool in exactly one of three categories",()=>{
  assert.equal(tools.length,12);
  assert.deepEqual([...tools.map(tool=>tool.id)].sort(),[...toolIds].sort());
  assert.equal(new Set(tools.map(tool=>tool.href)).size,12);
  assert.deepEqual(toolGroups.map(group=>tools.filter(tool=>tool.group===group).length),[5,5,2]);
  assert.equal(tools.find(tool=>tool.id==="unit")?.group,"everyday");
  assert.equal(tools.find(tool=>tool.id==="currency")?.group,"finance");
});
