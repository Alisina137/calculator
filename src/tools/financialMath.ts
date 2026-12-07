import { normalizeDigits } from "../utils/numerals";

export function parseFinancialNumber(raw: string): number | null {
  const text=normalizeDigits(raw).trim();
  if (!/^[+-]?(?:(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d*)?|\.\d+)$/.test(text)) return null;
  const number=Number(text.replace(/,/g,""));
  return Number.isFinite(number) ? number : null;
}
const nonnegative=(n:number)=>Number.isFinite(n)&&n>=0;
const positive=(n:number)=>Number.isFinite(n)&&n>0;
const whole=(n:number,max:number)=>Number.isInteger(n)&&n>=1&&n<=max;
const finite=(...values:number[])=>values.every(Number.isFinite);
const rateValid=(n:number)=>nonnegative(n)&&n<=1000;

export function splitBill(bill:number,tipRate:number,people:number) {
  if(!nonnegative(bill)||!rateValid(tipRate)||!whole(people,1000000))return null;
  const tip=bill*(tipRate/100),total=bill+tip,perPerson=total/people;
  return finite(tip,total,perPerson)?{tip,total,perPerson}:null;
}
export function calculateTax(amount:number,rate:number,included:boolean) {
  if(!nonnegative(amount)||!rateValid(rate))return null;
  const net=included?amount/(1+rate/100):amount;
  const tax=included?amount-net:net*(rate/100);
  const gross=included?amount:net+tax;
  return finite(net,tax,gross)?{net,tax,gross}:null;
}
export function calculateLoan(principal:number,annualRate:number,months:number) {
  if(!positive(principal)||!rateValid(annualRate)||!whole(months,600))return null;
  const r=annualRate/1200;
  // expm1/log1p maintain accuracy for tiny nonzero interest rates.
  const payment=r===0?principal/months:principal*(r/-Math.expm1(-months*Math.log1p(r)));
  const total=payment*months,interest=Math.max(0,total-principal);
  return finite(payment,total,interest)?{payment,total,interest}:null;
}
export function loanSchedule(principal:number,annualRate:number,months:number) {
  const result=calculateLoan(principal,annualRate,months);
  if(!result)return null;
  const rows:{month:number;payment:number;principal:number;interest:number;balance:number}[]=[];
  let balance=principal;
  for(let month=1;month<=months;month++){
    const interest=balance*(annualRate/1200);
    const paidPrincipal=month===months?balance:Math.min(balance,Math.max(0,result.payment-interest));
    const payment=paidPrincipal+interest;
    balance=Math.max(0,balance-paidPrincipal);
    if(!finite(interest,paidPrincipal,payment,balance))return null;
    rows.push({month,payment,principal:paidPrincipal,interest,balance});
  }
  return rows;
}
export function calculateSavings(initial:number,monthly:number,annualRate:number,months:number) {
  if(!nonnegative(initial)||!nonnegative(monthly)||!rateValid(annualRate)||!whole(months,600))return null;
  const r=annualRate/1200,exponent=months*Math.log1p(r);
  const growth=Math.exp(exponent);
  const annuity=r===0?months:Math.expm1(exponent)/r;
  const contributions=initial+monthly*months;
  const balance=initial*growth+monthly*annuity;
  const interest=Math.max(0,balance-contributions);
  return finite(balance,contributions,interest)?{balance,contributions,interest}:null;
}
export function calculateProfit(cost:number,sale:number) {
  if(!nonnegative(cost)||!nonnegative(sale))return null;
  const profit=sale-cost;
  const margin=sale===0?null:profit/sale*100;
  const markup=cost===0?null:profit/cost*100;
  return finite(profit)&& (margin===null||finite(margin)) && (markup===null||finite(markup))?{profit,margin,markup}:null;
}
export function compareUnitPrices(priceA:number,quantityA:number,priceB:number,quantityB:number) {
  if(!nonnegative(priceA)||!nonnegative(priceB)||!positive(quantityA)||!positive(quantityB))return null;
  const a=priceA/quantityA,b=priceB/quantityB;
  if(!finite(a,b))return null;
  const equal=Math.abs(a-b)<=Math.max(Math.abs(a),Math.abs(b))*Number.EPSILON*8;
  const cheaper=equal?"equal":a<b?"a":"b";
  const difference=equal?0:Math.abs(a-b);
  const saving=equal?0:difference/Math.max(a,b)*100;
  return finite(difference,saving)?{a,b,cheaper,difference,saving}:null;
}
