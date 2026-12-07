import { useReducedMotion } from "@/context/MotionContext";
import { useEffect, useRef, useState } from "react";
import { Animated, Modal, ScrollView, StyleSheet, Text, TextInput, View, Switch } from "react-native";
import { AnimatedPressable } from "@/components/AnimatedPressable";
import { ResultCard, ToolField, ToolMessage, ToolScreen, ToolSection } from "@/components/ToolScreen";
import { useAppPreferences, type ResolvedTheme } from "@/context/AppPreferencesContext";
import { useToolDraft, useToolsWorkspace } from "@/context/ToolsWorkspaceContext";
import { t } from "@/i18n/translations";
import { toolCopy } from "@/i18n/toolCopy";
import { toolGuidance } from "@/i18n/toolGuidance";
import { parseToolNumber } from "@/tools/toolMath";
import { convertUnit, unitCategories, type UnitCategoryId } from "@/tools/unitData";
import { pairKey, type UnitPair } from "@/tools/toolsWorkspace";
import { formatPreferredResult } from "@/preferences/calculatorPreferences";
import { colorsFor } from "@/theme/colors";
import { displayDigits } from "@/utils/numerals";
import { rowDirection, textAlignment, textDirection } from "@/i18n/languages";

type Option = { id: string; label: string; search?: string };
function SearchSelect({title,options,value,onChange,theme,searchLabel,emptyLabel,closeLabel}:{title:string;options:Option[];value:string;onChange:(id:string)=>void;theme:ResolvedTheme;searchLabel:string;emptyLabel:string;closeLabel:string}){
  const {language}=useAppPreferences();
  const colors=colorsFor(theme),row=rowDirection(language),align=textAlignment(language),direction=textDirection(language);
  const [open,setOpen]=useState(false),[query,setQuery]=useState("");
  const reduced=useReducedMotion();
  const needle=query.trim().toLowerCase();
  const visible=options.filter(option=>!needle||(option.label+" "+(option.search??"")).toLowerCase().includes(needle));
  const close=()=>{setOpen(false);setQuery("")};
  return <View style={styles.selectorWrap}>
    <Text style={[styles.label,{color:colors.text,textAlign:align,writingDirection:direction}]}>{title}</Text>
    <AnimatedPressable accessibilityRole="button" accessibilityLabel={title+": "+(options.find(o=>o.id===value)?.label??value)}
      accessibilityState={{expanded:open}} onPress={()=>setOpen(true)} style={[styles.selector,{flexDirection:row,backgroundColor:colors.background,borderColor:colors.border}]}>
      <Text style={[styles.selectorText,{color:colors.text,textAlign:align,writingDirection:direction}]}>{options.find(o=>o.id===value)?.label??value}</Text>
      <Text style={{color:colors.text,fontSize:20}}>⌄</Text>
    </AnimatedPressable>
    <Modal transparent visible={open} animationType={reduced?"none":"fade"} onRequestClose={close}>
      <View style={styles.overlay}>
        <View accessibilityViewIsModal style={[styles.modal,{backgroundColor:colors.surface,borderColor:colors.border}]}>
          <View style={[styles.modalHeader,{flexDirection:row}]}>
            <Text style={[styles.label,{color:colors.text,flex:1,textAlign:align}]}>{title}</Text>
            <AnimatedPressable accessibilityRole="button" accessibilityLabel={closeLabel} onPress={close} style={styles.close}><Text style={{color:colors.text,fontSize:25}}>×</Text></AnimatedPressable>
          </View>
          <TextInput accessibilityLabel={searchLabel} placeholder={searchLabel} placeholderTextColor={colors.muted} value={query} onChangeText={setQuery}
            style={[styles.search,{backgroundColor:colors.background,borderColor:colors.border,color:colors.text,textAlign:align,writingDirection:direction}]}/>
          <ScrollView keyboardShouldPersistTaps="handled" style={styles.modalList} contentContainerStyle={{gap:6}}>
            {visible.map(option=><AnimatedPressable key={option.id} accessibilityRole="button" accessibilityState={{selected:option.id===value}} onPress={()=>{onChange(option.id);close()}}
              style={[styles.selector,{flexDirection:row,backgroundColor:option.id===value?colors.primarySoft:colors.background,borderColor:option.id===value?colors.primary:colors.border}]}>
              <Text style={[styles.selectorText,{color:colors.text,textAlign:align,writingDirection:direction}]}>{option.label}</Text>
              {option.id===value&&<Text style={{color:colors.primary}}>✓</Text>}
            </AnimatedPressable>)}
            {!visible.length&&<Text style={{color:colors.text,textAlign:align}}>{emptyLabel}</Text>}
          </ScrollView>
        </View>
      </View>
    </Modal>
  </View>
}

export default function UnitConverterToolScreen() {
  const {language,numeralStyle,resolvedTheme,calculatorPreferences}=useAppPreferences();
  const colors=colorsFor(resolvedTheme), copy=toolCopy(language), row=rowDirection(language),align=textAlignment(language),direction=textDirection(language);
  const label=(en:string,fa:string)=>language==="fa"?fa:en;
  const {state,hydrated,setDrafts,recordPair,togglePair}=useToolsWorkspace();
  const [categoryId]=useToolDraft<UnitCategoryId>("unit.category","length",unitCategories.map(c=>c.id));
  const category=unitCategories.find(c=>c.id===categoryId)??unitCategories[0];
  const [value,setValue]=useToolDraft<string>("unit.value","");
  const [fromId]=useToolDraft<string>("unit.from",category.units[0].id,category.units.map(u=>u.id));
  const [toId]=useToolDraft<string>("unit.to",category.units[1].id,category.units.map(u=>u.id));
  const [precision,setPrecision]=useToolDraft<string>("unit.precision","auto",["auto",...Array.from({length:13},(_,i)=>String(i))]);
  const [multi,setMulti]=useToolDraft<string>("unit.multi","off",["on","off"]);
  const reduced=useReducedMotion();
  const spin=useRef(new Animated.Value(0)).current;
  useEffect(()=>{if(reduced){spin.stopAnimation();spin.setValue(0);}return ()=>spin.stopAnimation();},[reduced,spin]);
  const pair:UnitPair={category:category.id,from:fromId,to:toId};
  const pinned=state.favoritePairs.some(item=>pairKey(item)===pairKey(pair));
  const selectPair=(p:UnitPair)=>setDrafts({"unit.category":p.category,"unit.from":p.from,"unit.to":p.to});
  const setCategory=(id:string)=>{
    const next=unitCategories.find(c=>c.id===id);
    if(next)selectPair({category:next.id,from:next.units[0].id,to:next.units[1].id});
  };
  const parsed=parseToolNumber(value);
  const converted=parsed===null?null:convertUnit(parsed,category,fromId,toId);
  const valid=converted!==null&&Number.isFinite(converted);
  const identity=pairKey(pair);
  useEffect(()=>{
    if(hydrated&&valid)recordPair(pair);
    // Only record a new successful pair, not every keystroke.
  },[hydrated,valid,identity]);
  const format=(n:number)=>displayDigits(formatPreferredResult(String(n),precision==="auto"?calculatorPreferences:{...calculatorPreferences,precision:Number(precision),decimalMode:"fixed"}),numeralStyle);
  const categoryOptions=unitCategories.map(c=>({id:c.id,label:language==="fa"?c.fa:c.en,search:c.fa+" "+c.en}));
  const unitOptions=category.units.map(u=>({id:u.id,label:(language==="fa"?u.fa:u.en)+" ("+u.symbol+")",search:u.fa+" "+u.en+" "+u.symbol}));
  const searchProps={theme:resolvedTheme,searchLabel:label("Search","جستجو"),emptyLabel:label("No matches","موردی یافت نشد"),closeLabel:t(language,"cancel")};
  const target=category.units.find(u=>u.id===toId)!;
  const source=category.units.find(u=>u.id===fromId)!;
  const swap=()=>{
    selectPair({...pair,from:toId,to:fromId});
    spin.stopAnimation();spin.setValue(0);if(!reduced)Animated.timing(spin,{toValue:1,duration:220,useNativeDriver:true}).start();
  };
  const action=(title:string,fn:()=>void,selected=false)=><AnimatedPressable accessibilityRole="button" accessibilityState={{selected}} onPress={fn} style={[styles.chip,{borderColor:selected?colors.primary:colors.border,backgroundColor:selected?colors.primarySoft:colors.surface}]}><Text style={{color:colors.text,fontWeight:"700"}}>{title}</Text></AnimatedPressable>;
  const renderPairs=(title:string,pairs:UnitPair[])=>pairs.length>0?<ToolSection title={title} theme={resolvedTheme}>
    {pairs.map(p=>{const c=unitCategories.find(x=>x.id===p.category)!;const a=c.units.find(x=>x.id===p.from)!,b=c.units.find(x=>x.id===p.to)!;
      return <View key={pairKey(p)} style={[styles.pairRow,{flexDirection:row}]}>
        <View style={{flex:1}}>{action((language==="fa"?c.fa:c.en)+": "+a.symbol+" → "+b.symbol,()=>selectPair(p),pairKey(p)===identity)}</View>
        {action(state.favoritePairs.some(x=>pairKey(x)===pairKey(p))?"★":"☆",()=>togglePair(p),state.favoritePairs.some(x=>pairKey(x)===pairKey(p)))}
      </View>})}
  </ToolSection>:null;
  const resultRows=valid?[{label:copy.unit.result,value:format(converted!)+ " "+target.symbol,emphasis:true}]:[];
  if(valid&&multi==="on"&&parsed!==null) for(const unit of category.units){
    if(unit.id===toId||unit.id===fromId)continue;
    const n=convertUnit(parsed,category,fromId,unit.id);
    if(n!==null&&Number.isFinite(n))resultRows.push({label:language==="fa"?unit.fa:unit.en,value:format(n)+" "+unit.symbol,emphasis:false});
  }
  return <ToolScreen title={t(language,"unitConverter")} subtitle={copy.unit.subtitle} theme={resolvedTheme} guide={toolGuidance(language,"unit")} guideId="unit">
    <ToolSection title={copy.unit.category} theme={resolvedTheme}>
      <SearchSelect title={copy.unit.category} options={categoryOptions} value={category.id} onChange={setCategory} {...searchProps}/>
    </ToolSection>
    <ToolSection theme={resolvedTheme}>
      <ToolField label={copy.unit.value} value={value} onChangeText={setValue} placeholder={"10 "+source.symbol} theme={resolvedTheme}/>
      <SearchSelect title={copy.unit.from} options={unitOptions} value={fromId} onChange={id=>selectPair({...pair,from:id})} {...searchProps}/>
      <AnimatedPressable accessibilityRole="button" accessibilityLabel={copy.unit.swapLabel} onPress={swap} style={[styles.swap,{backgroundColor:colors.primarySoft,borderColor:colors.primary}]}>
        <Animated.Text style={{color:colors.text,fontSize:20,transform:[{rotate:spin.interpolate({inputRange:[0,1],outputRange:["0deg","180deg"]})}]}}>⇄</Animated.Text>
        <Text style={{color:colors.text,fontWeight:"700"}}>{copy.unit.swap}</Text>
      </AnimatedPressable>
      <SearchSelect title={copy.unit.to} options={unitOptions} value={toId} onChange={id=>selectPair({...pair,to:id})} {...searchProps}/>
      {action(pinned?label("★ Remove favorite pair","★ حذف جفت از علاقه‌مندی‌ها"):label("☆ Save favorite pair","☆ ذخیره جفت مورد علاقه"),()=>togglePair(pair),pinned)}
      <SearchSelect title={label("Result precision","دقت نتیجه")} options={[{id:"auto",label:label("Use calculator settings","تنظیمات ماشین حساب")},...Array.from({length:13},(_,i)=>({id:String(i),label:displayDigits(String(i),numeralStyle)}))]} value={precision} onChange={setPrecision} {...searchProps}/>
      <View style={[styles.pairRow,{flexDirection:row}]}><Text style={[styles.label,{color:colors.text,textAlign:align,writingDirection:direction,flex:1}]}>{label("Show other units","نمایش واحدهای دیگر")}</Text><Switch accessibilityLabel={label("Show other units","نمایش واحدهای دیگر")} value={multi==="on"} onValueChange={v=>setMulti(v?"on":"off")}/></View>
    </ToolSection>
    {!value.trim()?<ToolMessage text={copy.unit.prompt} theme={resolvedTheme}/>:parsed===null?<ToolMessage text={copy.invalidNumber} theme={resolvedTheme} danger/>:!valid?<ToolMessage text={copy.unit.impossible} theme={resolvedTheme} danger/>:<ResultCard rows={resultRows} theme={resolvedTheme}/>}
    {renderPairs(label("Favorite pairs","جفت‌های مورد علاقه"),state.favoritePairs)}
    {renderPairs(label("Recent pairs","جفت‌های اخیر"),state.recentPairs)}
  </ToolScreen>;
}
const styles=StyleSheet.create({
  label:{fontSize:14,fontWeight:"700"},selectorWrap:{gap:6},selector:{minHeight:48,borderRadius:13,borderWidth:1,paddingHorizontal:12,paddingVertical:9,alignItems:"center",gap:8,justifyContent:"space-between"},
  selectorText:{fontSize:15,flex:1,fontWeight:"600"},swap:{alignSelf:"center",flexDirection:"row",alignItems:"center",gap:8,minHeight:48,paddingHorizontal:18,borderRadius:13,borderWidth:1},
  chip:{minHeight:44,borderWidth:1,borderRadius:12,paddingHorizontal:12,paddingVertical:8,justifyContent:"center",alignItems:"center"},pairRow:{alignItems:"center",gap:8},
  overlay:{flex:1,backgroundColor:"rgba(0,0,0,0.45)",justifyContent:"center",alignItems:"center",padding:18},
  modal:{width:"100%",maxWidth:480,maxHeight:"80%",borderWidth:1,borderRadius:20,padding:16,gap:10},
  modalHeader:{alignItems:"center",gap:8},close:{minWidth:44,minHeight:44,alignItems:"center",justifyContent:"center"},search:{minHeight:46,borderWidth:1,borderRadius:12,paddingHorizontal:12,fontSize:16},modalList:{flexGrow:0}
});
