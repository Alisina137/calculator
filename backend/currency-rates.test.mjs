import assert from "node:assert/strict";
import test from "node:test";
import {normalizeUpstream,createRateService} from "./currency-rates.mjs";
const now=Date.parse("2026-12-07T12:00:00Z");
const data={date:"2026-12-07",usd:{usd:1,afn:70,eur:0.9,gbp:-2}};
test("upstream snapshot validation",()=>{assert.deepEqual(normalizeUpstream(data,now).rates,{USD:1,AFN:70,EUR:0.9});assert.equal(normalizeUpstream({...data,date:"2026-11-20"},now),null);});
test("mirror, coalescing and cache",async()=>{let calls=0;const service=createRateService({clock:()=>now,fetcher:async()=>{calls++;return calls===1?{ok:false}:{ok:true,json:async()=>data}}});const [a,b]=await Promise.all([service(),service()]);assert.equal(a.rates.AFN,70);assert.deepEqual(a,b);await service();assert.equal(calls,2);});
test("stale fallback expires",async()=>{let clock=now,online=true;const service=createRateService({clock:()=>clock,fetcher:async()=>({ok:online,json:async()=>data})});assert.equal((await service()).stale,false);online=false;clock+=3*86400000;assert.equal((await service()).stale,true);clock+=5*86400000;assert.equal(await service(),null);});
