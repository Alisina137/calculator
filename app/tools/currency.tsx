import { useReducedMotion } from "@/context/MotionContext";
import {useEffect,useRef,useState} from "react";
import {Linking,Modal,ScrollView,StyleSheet,Text,TextInput,View} from "react-native";
import {AnimatedPressable} from "@/components/AnimatedPressable";
import {ToolScreen,ToolSection,ToolField,ToolMessage,ResultCard,ChoiceRow} from "@/components/ToolScreen";
import {useAppPreferences} from "@/context/AppPreferencesContext";
import {useToolsWorkspace,useToolDraft} from "@/context/ToolsWorkspaceContext";
import {API_BASE_URL} from "@/config/backend";
import {currencyCodes,type CurrencyCode,readCachedRates,normalizeRates,crossRate,rateIsStale,convertCurrency} from "@/tools/currencyRates";
import {parseFinancialNumber} from "@/tools/financialMath";
import {t} from "@/i18n/translations";
import {toolGuidance} from "@/i18n/toolGuidance";
import {colorsFor} from "@/theme/colors";
import {displayDigits} from "@/utils/numerals";
import {rowDirection,textAlignment,textDirection} from "@/i18n/languages";

const names:Partial<Record<CurrencyCode,readonly [string,string]>>={
 USD:["US Dollar","دلار آمریکا"],AFN:["Afghan Afghani","افغانی"],EUR:["Euro","یورو"],GBP:["British Pound","پوند بریتانیا"],PKR:["Pakistani Rupee","روپیه پاکستان"],IRR:["Iranian Rial","ریال ایران"],INR:["Indian Rupee","روپیه هند"],AED:["UAE Dirham","درهم امارات"],SAR:["Saudi Riyal","ریال سعودی"],TRY:["Turkish Lira","لیره ترکیه"],CNY:["Chinese Yuan","یوان چین"],AUD:["Australian Dollar","دلار استرالیا"],CAD:["Canadian Dollar","دلار کانادا"],CHF:["Swiss Franc","فرانک سوئیس"],JPY:["Japanese Yen","ین ژاپن"],RUB:["Russian Ruble","روبل روسیه"],QAR:["Qatari Riyal","ریال قطر"],KWD:["Kuwaiti Dinar","دینار کویت"],OMR:["Omani Rial","ریال عمان"],IQD:["Iraqi Dinar","دینار عراق"],TJS:["Tajik Somoni","سامانی تاجیکستان"],UZS:["Uzbek Som","سوم ازبکستان"],BDT:["Bangladeshi Taka","تاکای بنگلادش"],EGP:["Egyptian Pound","پوند مصر"],SEK:["Swedish Krona","کرون سوئد"],NOK:["Norwegian Krone","کرون نروژ"],NZD:["New Zealand Dollar","دلار نیوزیلند"],KRW:["South Korean Won","وون کره جنوبی"]
};
export default function CurrencyScreen(){
 const {language,resolvedTheme,numeralStyle}=useAppPreferences();
 const reduced=useReducedMotion();
 const {state,hydrated,setDrafts}=useToolsWorkspace();
 const [from]=useToolDraft<CurrencyCode>("currency.from","USD",currencyCodes);
 const [to]=useToolDraft<CurrencyCode>("currency.to","AFN",currencyCodes);
 const [amount,setAmount]=useToolDraft<string>("currency.amount","1");
 const [mode,setMode]=useToolDraft<"reference"|"manual">("currency.mode","reference",["reference","manual"]);
 const [manual,setManual]=useToolDraft<string>("currency.manual","");
 const [picker,setPicker]=useState<"from"|"to"|null>(null);
 const [query,setQuery]=useState("");
 const [status,setStatus]=useState<"idle"|"loading"|"updated"|"failed">("idle");
 const [now,setNow]=useState(Date.now);
 const request=useRef<AbortController|null>(null);
 const mounted=useRef(true);
 const raw=state.drafts["currency.snapshot"];
 const snapshot=readCachedRates(raw,now);
 const colors=colorsFor(resolvedTheme),row=rowDirection(language),align=textAlignment(language),direction=textDirection(language);
 const label=(en:string,fa:string)=>language==="fa"?fa:en;
 const name=(code:CurrencyCode)=>code+" — "+(names[code]?.[language==="fa"?1:0]??code);
 const fmt=(n:number)=>displayDigits(new Intl.NumberFormat("en-US",{maximumSignificantDigits:10,useGrouping:true}).format(n),numeralStyle);
 const manualNumber=parseFinancialNumber(manual);
 const rate=from===to?1:mode==="manual"?manualNumber:crossRate(snapshot,from,to);
 const parsed=parseFinancialNumber(amount);
 const result=parsed===null?null:convertCurrency(parsed,rate);
 useEffect(()=>{mounted.current=true;const timer=setInterval(()=>setNow(Date.now()),60000);return()=>{mounted.current=false;clearInterval(timer);request.current?.abort();}},[]);
 const refresh=async()=>{
  if(request.current)return;
  const controller=new AbortController();request.current=controller;setStatus("loading");
  const timeout=setTimeout(()=>controller.abort(),20000);
  try{
   const response=await fetch(API_BASE_URL+"/api/rates",{signal:controller.signal});
   if(!response.ok)throw Error("rate service");
   const clock=Date.now(),fresh=normalizeRates(await response.json(),clock);
   if(!fresh)throw Error("invalid rates");
   const old=readCachedRates(raw,clock);
   if(mounted.current&&(!old||fresh.date>=old.date))setDrafts({"currency.snapshot":JSON.stringify(fresh)});
   if(mounted.current){setNow(clock);setStatus("updated");}
  }catch{if(mounted.current){setNow(Date.now());setStatus("failed");}}
  finally{clearTimeout(timeout);if(request.current===controller)request.current=null;}
 };
 const select=(code:CurrencyCode)=>{
  if(picker)setDrafts({["currency."+picker]:code,"currency.manual":""});
  setPicker(null);setQuery("");
 };
 const swap=()=>{setDrafts({"currency.from":to,"currency.to":from,"currency.manual":""});};
 const button=(title:string,fn:()=>void,disabled=false)=><AnimatedPressable accessibilityRole="button" accessibilityLabel={title} accessibilityState={{disabled}} disabled={disabled} onPress={fn} style={[styles.button,{borderColor:colors.border,backgroundColor:colors.background,opacity:disabled?0.5:1}]}><Text style={{color:colors.text,fontWeight:"700",writingDirection:direction,textAlign:"center"}}>{title}</Text></AnimatedPressable>;
 const pickerButton=(field:"from"|"to",code:CurrencyCode)=><View style={{gap:5}}><Text style={[styles.label,{color:colors.text,textAlign:align}]}>{field==="from"?label("From","از"):label("To","به")}</Text><AnimatedPressable accessibilityRole="button" accessibilityLabel={(field==="from"?label("From","از"):label("To","به"))+": "+name(code)} accessibilityState={{expanded:picker===field}} onPress={()=>{setPicker(field);setQuery("");}} style={[styles.button,{flexDirection:row,justifyContent:"space-between",borderColor:colors.border,backgroundColor:colors.background}]}><Text style={{color:colors.text,flex:1,writingDirection:direction}}>{name(code)}</Text><Text style={{color:colors.text}}>⌄</Text></AnimatedPressable></View>;
 const stale=snapshot&&rateIsStale(snapshot,now);
 return <ToolScreen title={t(language,"currency")} theme={resolvedTheme} guideId="currency" guide={toolGuidance(language,"currency")}>
  <ToolSection theme={resolvedTheme}>
   <ToolField label={label("Amount","مبلغ")} value={amount} onChangeText={setAmount} placeholder="1" theme={resolvedTheme}/>
   {pickerButton("from",from)}
   {button(label("⇄ Swap currencies","⇄ جابه‌جایی ارزها"),swap)}
   {pickerButton("to",to)}
   <ChoiceRow<"reference"|"manual"> value={mode} onChange={setMode} theme={resolvedTheme} options={[{id:"reference",label:label("Reference rate","نرخ مرجع")},{id:"manual",label:label("Manual rate","نرخ دستی")}]}/>
   {mode==="manual"&&<ToolField label={label("1 "+from+" equals how many "+to+"?","هر واحد "+from+" چند "+to+"؟")} value={manual} onChangeText={setManual} placeholder="1" theme={resolvedTheme}/>}
   {mode==="reference"&&button(status==="loading"?label("Refreshing…","در حال دریافت…"):label("Refresh reference rates","دریافت نرخ‌های مرجع"),()=>void refresh(),!hydrated||status==="loading")}
   {mode==="reference"&&snapshot&&<Text style={[styles.note,{color:colors.text,textAlign:align}]}>{label("Reference date: ","تاریخ نرخ مرجع: ")+displayDigits(snapshot.date,numeralStyle)}{stale?label(" — stale"," — قدیمی"):""}</Text>}
   {mode==="reference"&&status==="failed"&&<ToolMessage text={snapshot?label("Refresh failed. Using saved reference rates.","دریافت ناموفق. استفاده از نرخ ذخیره‌شده."):label("Rates unavailable. Use manual mode or try again.","نرخ در دسترس نیست. نرخ دستی وارد کنید یا دوباره تلاش کنید.")} theme={resolvedTheme}/>}
   {mode==="reference"&&!snapshot&&status!=="failed"&&<ToolMessage text={label("Refresh to download reference rates; manual mode works offline.","برای دریافت نرخ مرجع، به‌روزرسانی کنید؛ نرخ دستی آفلاین کار می‌کند.")} theme={resolvedTheme}/>}
  </ToolSection>
  {result!==null&&rate!==null?<ResultCard rows={[{label:label("Converted amount","مبلغ تبدیل‌شده"),value:fmt(result)+" "+to,emphasis:true},{label:label("Rate","نرخ"),value:"1 "+from+" = "+fmt(rate)+" "+to}]} theme={resolvedTheme}/>:<ToolMessage text={label("Enter a valid nonnegative amount and a positive available rate.","مبلغ غیرمنفی معتبر و نرخ مثبت وارد کنید.")} theme={resolvedTheme}/>}
  <ToolSection title={label("Rate information","اطلاعات نرخ")} theme={resolvedTheme}>
   <Text style={[styles.note,{color:colors.text,textAlign:align,writingDirection:direction}]}>{label("Daily reference estimates, not live bank or cash-market prices. Fees and spreads are not included. Saved rates expire after seven days. Manual rates are entered by you. IRR is Iranian rial, not toman (1 toman = 10 rial).","نرخ مرجع روزانه است، نه نرخ زنده بانک یا بازار نقدی. هزینه و اختلاف خرید و فروش لحاظ نشده است. نرخ ذخیره‌شده پس از هفت روز منقضی می‌شود. نرخ دستی توسط شما وارد می‌شود. IRR ریال ایران است، نه تومان (۱ تومان = ۱۰ ریال).")}</Text>
   {button(label("Source: exchange-api","منبع: exchange-api"),()=>void Linking.openURL("https://github.com/fawazahmed0/exchange-api").catch(()=>undefined))}
  </ToolSection>
  <Modal transparent visible={picker!==null} animationType={reduced?"none":"fade"} onRequestClose={()=>setPicker(null)}>
   <View style={styles.overlay}><View accessibilityViewIsModal style={[styles.modal,{backgroundColor:colors.surface,borderColor:colors.border}]}>
    <View style={[styles.header,{flexDirection:row}]}><Text style={[styles.label,{color:colors.text,flex:1}]}>{label("Choose currency","انتخاب ارز")}</Text>{button("×",()=>setPicker(null))}</View>
    <TextInput value={query} onChangeText={setQuery} placeholder={label("Search currency or code","جستجوی ارز یا کد")} placeholderTextColor={colors.muted} accessibilityLabel={label("Search currency","جستجوی ارز")} style={[styles.search,{color:colors.text,borderColor:colors.border,textAlign:align}]}/>
    <ScrollView keyboardShouldPersistTaps="handled" style={{flexShrink:1}} contentContainerStyle={{gap:6}}>
     {currencyCodes.filter(code=>[code,...(names[code]??[])].join(" ").toLowerCase().includes(query.trim().toLowerCase())).map(code=><AnimatedPressable key={code} accessibilityRole="button" accessibilityState={{selected:code===(picker==="from"?from:to)}} onPress={()=>select(code)} style={[styles.button,{flexDirection:row,justifyContent:"space-between",borderColor:colors.border,backgroundColor:code===(picker==="from"?from:to)?colors.primarySoft:colors.background}]}><Text style={{color:colors.text,flex:1}}>{name(code)}</Text>{code===(picker==="from"?from:to)&&<Text style={{color:colors.primary}}>✓</Text>}</AnimatedPressable>)}
    </ScrollView>
   </View></View>
  </Modal>
 </ToolScreen>;
}
const styles=StyleSheet.create({label:{fontSize:15,fontWeight:"700"},button:{minHeight:48,borderWidth:1,borderRadius:13,padding:12,alignItems:"center",justifyContent:"center",gap:8},note:{fontSize:14,lineHeight:21},overlay:{flex:1,backgroundColor:"rgba(0,0,0,0.45)",justifyContent:"center",alignItems:"center",padding:18},modal:{width:"100%",maxWidth:480,maxHeight:"80%",borderWidth:1,borderRadius:20,padding:16,gap:10},header:{alignItems:"center",gap:8},search:{borderWidth:1,borderRadius:12,padding:12,minHeight:48,fontSize:16}});
