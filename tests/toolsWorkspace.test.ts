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
