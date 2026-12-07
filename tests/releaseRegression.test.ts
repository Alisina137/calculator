import assert from "node:assert/strict";
import test from "node:test";
import {evaluateExpression,formatCalculationNumber} from "../src/calculation/calculatorEngine";
import {isValidCalendarDate,tryAddCalendarDuration,parseCalendarDateText} from "../src/tools/dateUtils";
import {normalizeDigits} from "../src/utils/numerals";
import {percentageOf,percentageChange} from "../src/tools/toolMath";
test("formatted exponential results can be reused in later calculations",()=>{
 for(const value of [1e20,1e-12,-2.5e-20,9.87654321e100]){
  const formatted=formatCalculationNumber(value);const r=evaluateExpression(formatted+"×2");assert.equal(r.ok,true);if(r.ok)assert.ok(Math.abs(r.value/(value*2)-1)<1e-10);
 }
 const constant=evaluateExpression("2e");assert.equal(constant.ok,true);if(constant.ok)assert.equal(constant.value,2*Math.E);
});
test("exponential syntax accepts localized digits and rejects overflow",()=>{
 const r=evaluateExpression("۱٫۲e−۳");assert.equal(r.ok,true);if(r.ok)assert.equal(r.value,0.0012);
 assert.equal(evaluateExpression("1e999").ok,false);assert.equal(evaluateExpression("1+".repeat(3000)+"1").ok,false);
});
test("date validation rejects day zero, negative day, and unsupported years",()=>{
 assert.equal(isValidCalendarDate({year:2026,month:12,day:0},"gregorian"),false);
 assert.equal(parseCalendarDateText("1405/01/00","jalali",normalizeDigits),null);
 assert.equal(isValidCalendarDate({year:10000,month:1,day:1},"gregorian"),false);
});
test("safe calendar arithmetic rejects unreasonable and out-of-range operations",()=>{
 assert.deepEqual(tryAddCalendarDuration({year:2024,month:1,day:31},1,"months","gregorian"),{year:2024,month:2,day:29});
 assert.equal(tryAddCalendarDuration({year:1405,month:1,day:1},100000,"years","jalali"),null);
 assert.equal(tryAddCalendarDuration({year:2026,month:12,day:7},Number.MAX_VALUE,"days","gregorian"),null);
 assert.equal(tryAddCalendarDuration({year:1,month:1,day:1},-1,"days","gregorian"),null);
});
test("everyday ratios reject overflow rather than render blank or Infinity",()=>{
 assert.equal(percentageOf(Number.MAX_VALUE,0.1),null);
 assert.equal(percentageChange(-Number.MAX_VALUE,Number.MAX_VALUE),null);
});
