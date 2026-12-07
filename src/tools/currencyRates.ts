export const currencyCodes=["USD","AFN","EUR","GBP","PKR","IRR","INR","AED","SAR","TRY","CNY","AUD","CAD","CHF","JPY","RUB","QAR","KWD","OMR","IQD","TJS","UZS","BDT","EGP","SEK","NOK","NZD","KRW"] as const;
export type CurrencyCode=typeof currencyCodes[number];
export type RateSnapshot={base:"USD";date:string;source:"fawazahmed0/exchange-api";rates:Partial<Record<CurrencyCode,number>>;fetchedAt:string};
const DAY=86400000;
export function normalizeRates(value:unknown,now=Date.now()):RateSnapshot|null{
 if(!value||typeof value!=="object")return null;
 const p=value as Partial<RateSnapshot>;
 if(p.base!=="USD"||p.source!=="fawazahmed0/exchange-api"||typeof p.date!=="string"||typeof p.fetchedAt!=="string")return null;
 const date=Date.parse(p.date+"T00:00:00Z"),fetched=Date.parse(p.fetchedAt);
 if(!Number.isFinite(date)||new Date(date).toISOString().slice(0,10)!==p.date||date>now+DAY||now-date>7*DAY||!Number.isFinite(fetched)||fetched>now+DAY||!p.rates||typeof p.rates!=="object"||p.rates.USD!==1)return null;
 const rates:RateSnapshot["rates"]={USD:1};
 for(const code of currencyCodes){const rate=p.rates[code];if(typeof rate==="number"&&Number.isFinite(rate)&&rate>0)rates[code]=rate;}
 return Object.keys(rates).length>1?{base:"USD",date:p.date,source:p.source,rates,fetchedAt:p.fetchedAt}:null;
}
export function readCachedRates(raw:string|undefined,now=Date.now()){try{return normalizeRates(JSON.parse(raw??"null"),now)}catch{return null}}
export function rateIsStale(s:RateSnapshot,now=Date.now()){return now-Date.parse(s.date+"T00:00:00Z")>2*DAY}
export function crossRate(s:RateSnapshot|null,from:CurrencyCode,to:CurrencyCode):number|null{
 if(from===to)return 1;const a=s?.rates[from],b=s?.rates[to];if(!a||!b)return null;const r=b/a;return Number.isFinite(r)&&r>0?r:null;
}
export function convertCurrency(amount:number,rate:number|null):number|null{
 if(!Number.isFinite(amount)||amount<0||rate===null||!Number.isFinite(rate)||rate<=0)return null;
 const total=amount*rate;return Number.isFinite(total)?total:null;
}
