import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { AnimatedPressable } from "@/components/AnimatedPressable";
import { ChoiceRow, ResultCard, ToolField, ToolMessage, ToolScreen, ToolSection } from "@/components/ToolScreen";
import { useAppPreferences } from "@/context/AppPreferencesContext";
import { useToolsWorkspace } from "@/context/ToolsWorkspaceContext";
import { t } from "@/i18n/translations";
import { colorsFor } from "@/theme/colors";
import { textAlignment, textDirection, rowDirection } from "@/i18n/languages";
import { displayDigits } from "@/utils/numerals";
import { parseFinancialNumber, splitBill, calculateTax, calculateLoan, loanSchedule, calculateSavings, calculateProfit, compareUnitPrices } from "@/tools/financialMath";

export type FinancialToolId = "tip" | "tax" | "loan" | "savings" | "profit" | "unitPrice";
type Field = { key:string; en:string; fa:string; placeholder:string; initial:string; whole?:boolean };
const field=(key:string,en:string,fa:string,placeholder:string,initial="",whole=false):Field=>({key,en,fa,placeholder,initial,whole});
const fields:Record<FinancialToolId,Field[]>={
 tip:[field("bill","Bill amount (before tip)","مبلغ صورت‌حساب (پیش از انعام)","100"),field("rate","Tip (%)","انعام (درصد)","15","15"),field("people","Number of people","تعداد افراد","2","2",true)],
 tax:[field("amount","Price","قیمت","100"),field("rate","Tax rate (%)","نرخ مالیات (درصد)","10","10")],
 loan:[field("principal","Loan amount","مبلغ وام","10000"),field("rate","Annual interest (%)","سود سالانه (درصد)","6","6"),field("months","Loan term (months)","مدت وام (ماه)","36","36",true)],
 savings:[field("initial","Starting balance","موجودی اولیه","1000","0"),field("monthly","Monthly deposit","واریز ماهانه","100","0"),field("rate","Annual interest (%)","سود سالانه (درصد)","5","5"),field("months","Saving period (months)","مدت پس‌انداز (ماه)","12","12",true)],
 profit:[field("cost","Total cost","قیمت تمام‌شده","80"),field("sale","Selling price","قیمت فروش","100")],
 unitPrice:[field("priceA","Package A — price","بسته الف — قیمت","10"),field("quantityA","Package A — quantity","بسته الف — مقدار","2"),field("priceB","Package B — price","بسته ب — قیمت","12"),field("quantityB","Package B — quantity","بسته ب — مقدار","3")]
};
const descriptions:Record<FinancialToolId,readonly [string,string]>={
 tip:["Tip is calculated on the entered bill and divided equally among all people. Displayed shares may differ by a cent due to rounding.","انعام روی مبلغ واردشده محاسبه و مجموع به‌طور مساوی تقسیم می‌شود. به‌دلیل گرد کردن، سهم‌ها ممکن است اندکی متفاوت باشند."],
 tax:["Enter the tax rate yourself. Add tax to a net price or extract it from a price that already includes tax.","نرخ مالیات را خودتان وارد کنید. مالیات را به قیمت خالص اضافه کنید یا از قیمت شامل مالیات استخراج کنید."],
 loan:["Estimate for a fixed-rate loan with equal monthly payments, monthly interest and no additional fees. Term: 1–600 months.","برآورد وام با نرخ ثابت، اقساط مساوی و سود ماهانه، بدون هزینه اضافی. مدت: ۱ تا ۶۰۰ ماه."],
 savings:["Assumes a constant annual nominal rate compounded monthly, deposits at the end of each month, and no fees, withdrawals or taxes. Term: 1–600 months.","با فرض نرخ اسمی ثابت سالانه، سود مرکب ماهانه و واریز در پایان ماه، بدون هزینه، برداشت یا مالیات. مدت: ۱ تا ۶۰۰ ماه."],
 profit:["Profit = selling price − cost. Margin divides profit by sale price; markup divides profit by cost. Zero denominators are shown as unavailable.","سود برابر قیمت فروش منهای هزینه است. حاشیه سود نسبت سود به فروش و درصد افزایش نسبت سود به هزینه است. تقسیم بر صفر تعریف نشده است."],
 unitPrice:["Use the same currency and measurement unit for both packages (for example, kilograms for both). Savings are relative to the more expensive price per unit.","برای هر دو بسته از پول و واحد اندازه‌گیری یکسان استفاده کنید (مثلاً کیلوگرم). صرفه‌جویی نسبت به قیمت واحد گران‌تر محاسبه می‌شود."]
};

type ResultRow={label:string;value:string;emphasis?:boolean};
export default function FinancialToolScreen({id}:{id:FinancialToolId}){
  const {language,numeralStyle,resolvedTheme}=useAppPreferences();
  const {state,setDrafts}=useToolsWorkspace();
  const [showSchedule,setShowSchedule]=useState(false);
  const [page,setPage]=useState(0);
  const colors=colorsFor(resolvedTheme),align=textAlignment(language),direction=textDirection(language),row=rowDirection(language);
  const label=(en:string,fa:string)=>language==="fa"?fa:en;
  const current=(key:string,initial:string)=>state.drafts[id+"."+key]??initial;
  const write=(key:string,value:string)=>{setDrafts({[id+"."+key]:value.slice(0,1024)});setPage(0);};
  const taxMode=current("mode","exclusive")==="inclusive"?"inclusive":"exclusive";
  const values=Object.fromEntries(fields[id].map(f=>[f.key,parseFinancialNumber(current(f.key,f.initial))])) as Record<string,number|null>;
  const ready=fields[id].every(f=>current(f.key,f.initial).trim()!=="");
  const validInputs=ready&&fields[id].every(f=>values[f.key]!==null);
  const number=(key:string)=>values[key]!;
  const num=(n:number,digits=2)=>displayDigits(new Intl.NumberFormat("en-US",{minimumFractionDigits:digits,maximumFractionDigits:digits,useGrouping:true}).format(Object.is(n,-0)?0:n),numeralStyle);
  const percent=(n:number|null)=>n===null?label("Not defined","تعریف نشده"):num(n)+"%";
  const rows:ResultRow[]=[];
  let valid=false;
  let schedule:ReturnType<typeof loanSchedule>=null;
  if(validInputs){
    if(id==="tip"){
      const result=splitBill(number("bill"),number("rate"),number("people"));
      if(result){valid=true;rows.push({label:label("Per person","سهم هر نفر"),value:num(result.perPerson),emphasis:true},{label:label("Tip amount","مبلغ انعام"),value:num(result.tip)},{label:label("Total bill","مجموع صورت‌حساب"),value:num(result.total)})}
    }else if(id==="tax"){
      const result=calculateTax(number("amount"),number("rate"),taxMode==="inclusive");
      if(result){valid=true;rows.push({label:label("Price including tax","قیمت شامل مالیات"),value:num(result.gross),emphasis:true},{label:label("Price before tax","قیمت بدون مالیات"),value:num(result.net)},{label:label("Tax amount","مبلغ مالیات"),value:num(result.tax)})}
    }else if(id==="loan"){
      const result=calculateLoan(number("principal"),number("rate"),number("months"));
      if(result){valid=true;rows.push({label:label("Monthly payment (EMI)","قسط ماهانه"),value:num(result.payment),emphasis:true},{label:label("Total repayment","مجموع بازپرداخت"),value:num(result.total)},{label:label("Total interest","مجموع سود"),value:num(result.interest)});if(showSchedule)schedule=loanSchedule(number("principal"),number("rate"),number("months"))}
    }else if(id==="savings"){
      const result=calculateSavings(number("initial"),number("monthly"),number("rate"),number("months"));
      if(result){valid=true;rows.push({label:label("Projected balance","موجودی برآوردشده"),value:num(result.balance),emphasis:true},{label:label("Total contributions","مجموع واریزی"),value:num(result.contributions)},{label:label("Estimated interest","سود برآوردشده"),value:num(result.interest)})}
    }else if(id==="profit"){
      const result=calculateProfit(number("cost"),number("sale"));
      if(result){valid=true;rows.push({label:result.profit<0?label("Loss","زیان"):label("Profit","سود"),value:num(result.profit),emphasis:true},{label:label("Profit margin","حاشیه سود"),value:percent(result.margin)},{label:label("Markup","درصد افزایش"),value:percent(result.markup)})}
    }else if(id==="unitPrice"){
      const result=compareUnitPrices(number("priceA"),number("quantityA"),number("priceB"),number("quantityB"));
      if(result){valid=true;rows.push({label:label("Lower unit price","قیمت واحد کمتر"),value:result.cheaper==="equal"?label("Equal","برابر"):result.cheaper==="a"?label("Package A","بسته الف"):label("Package B","بسته ب"),emphasis:true},{label:label("Price per unit A","قیمت واحد الف"),value:num(result.a,6)},{label:label("Price per unit B","قیمت واحد ب"),value:num(result.b,6)},{label:label("Difference per unit","تفاوت قیمت هر واحد"),value:num(result.difference,6)},{label:label("Relative savings","صرفه‌جویی نسبی"),value:percent(result.saving)})}
    }
  }
  const button=(title:string,onPress:()=>void,disabled=false)=><AnimatedPressable accessibilityRole="button" accessibilityLabel={title} accessibilityState={{disabled}} disabled={disabled} onPress={onPress}
    style={[styles.button,{borderColor:colors.border,backgroundColor:colors.background,opacity:disabled?0.45:1}]}><Text style={{color:colors.text,fontWeight:"700",writingDirection:direction,textAlign:"center"}}>{title}</Text></AnimatedPressable>;
  const reset=()=>{setDrafts({...Object.fromEntries(fields[id].map(f=>[id+"."+f.key,f.initial])),...(id==="tax"?{[id+".mode"]:"exclusive"}:{})});setPage(0);setShowSchedule(false)};
  const pageCount=schedule?Math.ceil(schedule.length/12):0;
  const safePage=Math.max(0,Math.min(page,pageCount-1));
  const error=id==="loan"||id==="savings"?label("Use valid amounts, a rate from 0–1000%, and a whole term of 1–600 months.","مبالغ معتبر، نرخ ۰ تا ۱۰۰۰ درصد و مدت صحیح ۱ تا ۶۰۰ ماه وارد کنید."):id==="tip"?label("Enter a nonnegative bill and rate (0–1000%) and a whole number of people from 1 to 1,000,000.","مبلغ و نرخ غیرمنفی (۰ تا ۱۰۰۰ درصد) و تعداد صحیح ۱ تا ۱٬۰۰۰٬۰۰۰ نفر وارد کنید."):id==="unitPrice"?label("Prices must be nonnegative and quantities greater than zero.","قیمت‌ها باید غیرمنفی و مقدارها بزرگ‌تر از صفر باشند."):id==="tax"?label("Enter a nonnegative price and a rate from 0–1000%.","قیمت غیرمنفی و نرخ ۰ تا ۱۰۰۰ درصد وارد کنید."):label("Enter valid nonnegative cost and selling prices.","قیمت تمام‌شده و فروش معتبر و غیرمنفی وارد کنید.");
  return <ToolScreen title={t(language,id)} theme={resolvedTheme}>
    <ToolSection theme={resolvedTheme}>
      {id==="tax"&&<ChoiceRow value={taxMode} onChange={mode=>write("mode",mode)} theme={resolvedTheme} options={[{id:"exclusive",label:label("Add tax","افزودن مالیات")},{id:"inclusive",label:label("Extract tax","استخراج مالیات")}]}/>}
      {fields[id].map(f=><ToolField key={f.key} label={label(f.en,f.fa)} value={current(f.key,f.initial)} onChangeText={value=>write(f.key,value)} placeholder={f.placeholder} keyboardType={f.whole?"number-pad":"decimal-pad"} theme={resolvedTheme}/>)}
      {button(label("Reset inputs","بازنشانی ورودی‌ها"),reset)}
    </ToolSection>
    {!ready?<ToolMessage text={label("Enter all required values.","تمام مقادیر لازم را وارد کنید.")} theme={resolvedTheme}/>:!valid?<ToolMessage text={error+" "+label("Extremely large values may exceed the calculation range.","مقادیر بسیار بزرگ ممکن است خارج از محدوده محاسبه باشند.")} theme={resolvedTheme} danger/>:<ResultCard rows={rows} theme={resolvedTheme}/>}
    {id==="loan"&&valid&&<ToolSection title={label("Repayment schedule","جدول بازپرداخت")} theme={resolvedTheme}>
      {button(showSchedule?label("Hide schedule","پنهان کردن جدول"):label("Show schedule","نمایش جدول"),()=>{setShowSchedule(v=>!v);setPage(0)})}
      {schedule&&<>
        {schedule.slice(safePage*12,safePage*12+12).map(item=><View key={item.month} style={[styles.scheduleRow,{borderColor:colors.border}]}>
          <Text style={[styles.month,{color:colors.text,textAlign:align,writingDirection:direction}]}>{label("Month ","ماه ")+displayDigits(String(item.month),numeralStyle)}</Text>
          {[[label("Payment","قسط"),item.payment],[label("Principal","اصل وام"),item.principal],[label("Interest","سود"),item.interest],[label("Balance","مانده"),item.balance]].map(([title,value])=><View key={String(title)} style={[styles.detail,{flexDirection:row}]}><Text style={{color:colors.text}}>{title}</Text><Text selectable style={{color:colors.text,fontWeight:"600"}}>{num(Number(value))}</Text></View>)}
        </View>)}
        <View style={[styles.detail,{flexDirection:row,alignItems:"center"}]}>{button(label("Previous","قبلی"),()=>setPage(safePage-1),safePage===0)}<Text style={{color:colors.text}}>{displayDigits(String(safePage+1)+" / "+String(pageCount),numeralStyle)}</Text>{button(label("Next","بعدی"),()=>setPage(safePage+1),safePage>=pageCount-1)}</View>
      </>}
    </ToolSection>}
    <ToolSection title={label("How it works","روش محاسبه")} theme={resolvedTheme}>
      <Text style={[styles.note,{color:colors.text,textAlign:align,writingDirection:direction}]}>{label(...descriptions[id])}</Text>
      <Text style={[styles.note,{color:colors.text,textAlign:align,writingDirection:direction}]}>{label("Use one currency throughout. These are estimates; no live rates, fees, tax rules or investment forecasts are supplied.","در تمام مبالغ از یک واحد پول استفاده کنید. نتایج برآورد هستند؛ نرخ زنده، هزینه، قوانین مالیاتی یا پیش‌بینی سرمایه‌گذاری ارائه نمی‌شود.")}</Text>
    </ToolSection>
  </ToolScreen>
}
const styles=StyleSheet.create({button:{minHeight:44,borderWidth:1,borderRadius:12,paddingHorizontal:12,paddingVertical:8,justifyContent:"center",alignItems:"center"},note:{fontSize:14,lineHeight:21},scheduleRow:{paddingVertical:8,borderBottomWidth:StyleSheet.hairlineWidth,gap:5},month:{fontWeight:"800",fontSize:15},detail:{justifyContent:"space-between",gap:8}});
