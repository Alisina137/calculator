import assert from "node:assert/strict";
import test from "node:test";
import { parseFinancialNumber, splitBill, calculateTax, calculateLoan, loanSchedule, calculateSavings, calculateProfit, compareUnitPrices } from "../src/tools/financialMath";
import { normalizeWorkspace } from "../src/tools/toolsWorkspace";
const close=(a:number,b:number)=>assert.ok(Math.abs(a-b)<=1e-8*Math.max(1,Math.abs(b)),String(a)+" != "+b);
test("financial number parser handles localized and grouped values and rejects malformed data",()=>{
 assert.equal(parseFinancialNumber("۱۲٬۳۴۵٫۶۷"),12345.67);assert.equal(parseFinancialNumber("1,2"),null);assert.equal(parseFinancialNumber("1e309"),null);assert.equal(parseFinancialNumber(""),null);
});
test("bill splitting includes tip and rejects noninteger headcount",()=>{
 assert.deepEqual(splitBill(100,20,4),{tip:20,total:120,perPerson:30});assert.equal(splitBill(100,20,0),null);assert.equal(splitBill(100,20,1.5),null);
});
test("tax inclusive and exclusive modes invert each other",()=>{
 assert.deepEqual(calculateTax(100,20,false),{net:100,tax:20,gross:120});assert.deepEqual(calculateTax(120,20,true),{net:100,tax:20,gross:120});assert.deepEqual(calculateTax(100,0,true),{net:100,tax:0,gross:100});assert.equal(calculateTax(-1,20,false),null);
});
test("fixed-rate loan includes zero and near-zero interest",()=>{
 assert.equal(calculateLoan(1200,0,12)?.payment,100);close(calculateLoan(10000,6,36)!.payment,304.219374515557);close(calculateLoan(1200,1e-10,12)!.payment,100);assert.equal(calculateLoan(1,5,601),null);
});
test("amortization repays principal and ends with zero balance",()=>{
 const rows=loanSchedule(10000,6,36)!;assert.equal(rows.length,36);assert.equal(rows[35].balance,0);close(rows.reduce((s,r)=>s+r.principal,0),10000);close(rows.reduce((s,r)=>s+r.interest,0),calculateLoan(10000,6,36)!.interest);
});
test("savings compounds monthly with end-of-month contributions",()=>{
 assert.deepEqual(calculateSavings(1000,100,0,12),{balance:2200,contributions:2200,interest:0});close(calculateSavings(1000,100,12,12)!.balance,2395.075331451666);assert.equal(calculateSavings(0,-1,5,12),null);
});
test("profit distinguishes markup and margin and handles undefined denominators",()=>{
 assert.deepEqual(calculateProfit(80,100),{profit:20,margin:20,markup:25});assert.deepEqual(calculateProfit(0,100),{profit:100,margin:100,markup:null});assert.equal(calculateProfit(100,0)?.margin,null);assert.equal(calculateProfit(100,80)?.profit,-20);
});
test("unit prices compare equivalent quantities and zero prices",()=>{
 const result=compareUnitPrices(10,2,12,3)!;assert.equal(result.cheaper,"b");assert.equal(result.difference,1);assert.equal(result.saving,20);assert.equal(compareUnitPrices(2,1,4,2)?.cheaper,"equal");assert.equal(compareUnitPrices(0,1,0,2)?.saving,0);assert.equal(compareUnitPrices(5,0,1,1),null);
});
test("financial calculators reject nonfinite values or overflow",()=>{
 assert.equal(splitBill(Number.MAX_VALUE,100,1),null);assert.equal(calculateLoan(Infinity,5,12),null);assert.equal(calculateSavings(Number.MAX_VALUE,0,1000,600),null);assert.equal(compareUnitPrices(1,Number.MIN_VALUE,1,1),null);
});
test("new tool drafts and favorite ids survive workspace normalization",()=>{
 const w=normalizeWorkspace({drafts:{"loan.principal":"10000","unitPrice.quantityA":"2","tax.rate":"20"},favorites:["loan","unitPrice","tip"]});assert.equal(w.drafts["loan.principal"],"10000");assert.equal(w.drafts["unitPrice.quantityA"],"2");assert.deepEqual(w.favorites,["loan","unitPrice","tip"]);
});
