export const CODES=["USD","AFN","EUR","GBP","PKR","IRR","INR","AED","SAR","TRY","CNY","AUD","CAD","CHF","JPY","RUB","QAR","KWD","OMR","IQD","TJS","UZS","BDT","EGP","SEK","NOK","NZD","KRW"];
export const SOURCE="fawazahmed0/exchange-api";
const urls=["https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.min.json","https://latest.currency-api.pages.dev/v1/currencies/usd.min.json"];
const DAY=86400000;
export function normalizeUpstream(p,now=Date.now()){
 const date=p?.date, timestamp=typeof date==="string"?Date.parse(date+"T00:00:00Z"):NaN;
 if(!Number.isFinite(timestamp)||new Date(timestamp).toISOString().slice(0,10)!==date||timestamp>now+DAY||now-timestamp>7*DAY||!p.usd||typeof p.usd!=="object")return null;
 const rates={USD:1};
 for(const code of CODES){if(code==="USD")continue;const rate=p.usd[code.toLowerCase()];if(typeof rate==="number"&&Number.isFinite(rate)&&rate>0)rates[code]=rate;}
 return Object.keys(rates).length>1?{base:"USD",date,rates,source:SOURCE,fetchedAt:new Date(now).toISOString()}:null;
}
export function createRateService({fetcher=fetch,clock=Date.now}={}){
 let cached=null,nextAttempt=0,pending=null;
 async function refresh(){
  for(const url of urls){try{
   const response=await fetcher(url,{signal:AbortSignal.timeout(6000),headers:{Accept:"application/json"}});
   if(!response.ok)continue;
   const fresh=normalizeUpstream(await response.json(),clock());
   if(!fresh)continue;
   if(!cached||fresh.date>=cached.date)cached=fresh;
   nextAttempt=clock()+3600000;return;
  }catch{}}
  nextAttempt=clock()+300000;
 }
 return async function getRates(){
  if(clock()>=nextAttempt){if(!pending)pending=refresh().finally(()=>{pending=null;});await pending;}
  if(!cached||clock()-Date.parse(cached.date+"T00:00:00Z")>7*DAY)return null;
  return {...cached,stale:clock()-Date.parse(cached.date+"T00:00:00Z")>2*DAY};
 };
}
