import { router, type Href } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ToolCard } from "@/components/ToolCard";
import { AnimatedPressable } from "@/components/AnimatedPressable";
import { useAppPreferences } from "@/context/AppPreferencesContext";
import { useToolsWorkspace } from "@/context/ToolsWorkspaceContext";
import { t } from "@/i18n/translations";
import { colorsFor } from "@/theme/colors";
import { rowDirection, textAlignment, textDirection } from "@/i18n/languages";
import type { ToolId } from "@/tools/toolsWorkspace";

const tools = [
  {id:"percentage",group:"everyday",icon:{ios:"percent",android:"percent",web:"percent"},title:"percentage",desc:"percentageDesc",href:"/tools/percentage"},
  {id:"discount",group:"everyday",icon:{ios:"tag",android:"sell",web:"sell"},title:"discount",desc:"discountDesc",href:"/tools/discount"},
  {id:"unit",group:"conversion",icon:{ios:"arrow.left.arrow.right",android:"swap_horiz",web:"swap_horiz"},title:"unitConverter",desc:"unitConverterDesc",href:"/tools/unit-converter"},
  {id:"age",group:"dates",icon:{ios:"birthday.cake",android:"cake",web:"cake"},title:"age",desc:"ageDesc",href:"/tools/age"},
  {id:"date",group:"dates",icon:{ios:"calendar",android:"calendar_month",web:"calendar_month"},title:"date",desc:"dateDesc",href:"/tools/date"},
  {id:"tip",group:"everyday",icon:{ios:"percent",android:"percent",web:"percent"},title:"tip",desc:"tipDesc",href:"/tools/tip"},
  {id:"tax",group:"finance",icon:{ios:"tag",android:"sell",web:"sell"},title:"tax",desc:"taxDesc",href:"/tools/tax"},
  {id:"loan",group:"finance",icon:{ios:"calendar",android:"calendar_month",web:"calendar_month"},title:"loan",desc:"loanDesc",href:"/tools/loan"},
  {id:"savings",group:"finance",icon:{ios:"percent",android:"percent",web:"percent"},title:"savings",desc:"savingsDesc",href:"/tools/savings"},
  {id:"profit",group:"finance",icon:{ios:"tag",android:"sell",web:"sell"},title:"profit",desc:"profitDesc",href:"/tools/profit"},
  {id:"unitPrice",group:"everyday",icon:{ios:"arrow.left.arrow.right",android:"swap_horiz",web:"swap_horiz"},title:"unitPrice",desc:"unitPriceDesc",href:"/tools/unit-price"},
  {id:"currency",group:"conversion",icon:{ios:"arrow.left.arrow.right",android:"swap_horiz",web:"swap_horiz"},title:"currency",desc:"currencyDesc",href:"/tools/currency"}
] as const;
type Filter="all"|"favorites"|"everyday"|"conversion"|"dates"|"finance";
export default function ToolsScreen(){
  const {language,resolvedTheme}=useAppPreferences();
  const {state,toggleFavorite,recordTool}=useToolsWorkspace();
  const {width}=useWindowDimensions();
  const [query,setQuery]=useState("");
  const [filter,setFilter]=useState<Filter>("all");
  const colors=colorsFor(resolvedTheme);
  const row=rowDirection(language), align=textAlignment(language), direction=textDirection(language);
  const label=(en:string,fa:string)=>language==="fa"?fa:en;
  const filters: [Filter,string][]=[["all",label("All","همه")],["favorites",label("Favorites","علاقه‌مندی‌ها")],["everyday",t(language,"everydayTools")],["conversion",label("Conversion","تبدیل")],["dates",label("Date & time","تاریخ و زمان")],["finance",label("Finance","مالی")]];
  const open=(id:ToolId,href:Href)=>{recordTool(id);router.push(href)};
  const needle=query.trim().toLowerCase();
  const visible=tools.filter(tool=>(filter==="all"||filter==="favorites"&&state.favorites.includes(tool.id)||filter===tool.group)&&(!needle||[t(language,tool.title),t(language,tool.desc),t("en",tool.title),t("en",tool.desc)].some(text=>text.toLowerCase().includes(needle))));
  return <SafeAreaView edges={["top","left","right"]} style={[styles.safe,{backgroundColor:colors.background}]}>
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.page}>
      <Text accessibilityRole="header" style={[styles.title,{color:colors.text,textAlign:align,writingDirection:direction}]}>{t(language,"tools")}</Text>
      <TextInput accessibilityLabel={label("Search tools","جستجوی ابزارها")} placeholder={label("Search tools","جستجوی ابزارها")} placeholderTextColor={colors.muted}
        value={query} onChangeText={setQuery} style={[styles.search,{color:colors.text,backgroundColor:colors.surface,borderColor:colors.border,textAlign:align,writingDirection:direction}]}/>
      <View style={[styles.filters,{flexDirection:row}]}>
        {filters.map(([id,title])=><AnimatedPressable key={id} accessibilityRole="button" accessibilityState={{selected:filter===id}} onPress={()=>setFilter(id)}
          style={[styles.chip,{backgroundColor:filter===id?colors.primarySoft:colors.surface,borderColor:filter===id?colors.primary:colors.border}]}>
          <Text style={{color:colors.text,fontWeight:"700"}}>{title}</Text></AnimatedPressable>)}
      </View>
      {filter==="all"&&!needle&&state.recent.length>0&&<>
        <Text style={[styles.heading,{color:colors.text,textAlign:align}]}>{label("Recently used","اخیراً استفاده شده")}</Text>
        <View style={[styles.filters,{flexDirection:row}]}>{state.recent.map(id=>{const tool=tools.find(item=>item.id===id);return tool?<AnimatedPressable key={id} accessibilityRole="button" onPress={()=>open(id,tool.href)} style={[styles.chip,{backgroundColor:colors.surface,borderColor:colors.border}]}><Text style={{color:colors.text}}>{t(language,tool.title)}</Text></AnimatedPressable>:null})}</View>
      </>}
      <View style={[styles.grid,{flexDirection:row}]}>{visible.map(tool=><View key={tool.id} style={[styles.item,{width:width>=680?"48.8%":"100%"}]}>
        <ToolCard icon={tool.icon} title={t(language,tool.title)} subtitle={t(language,tool.desc)} theme={resolvedTheme} onPress={()=>open(tool.id,tool.href)}/>
        <AnimatedPressable accessibilityRole="button" accessibilityLabel={state.favorites.includes(tool.id)?label("Remove from favorites","حذف از علاقه‌مندی‌ها"):label("Add to favorites","افزودن به علاقه‌مندی‌ها")}
          accessibilityState={{selected:state.favorites.includes(tool.id)}} onPress={()=>toggleFavorite(tool.id)} style={[styles.star,{borderColor:colors.border,backgroundColor:colors.surface}]}>
          <Text style={{color:colors.primary,fontSize:19}}>{state.favorites.includes(tool.id)?"★":"☆"}</Text></AnimatedPressable>
      </View>)}</View>
      {!visible.length&&<Text style={[styles.heading,{color:colors.text,textAlign:align}]}>{label("No matching tools","ابزاری یافت نشد")}</Text>}
    </ScrollView>
  </SafeAreaView>
}
const styles=StyleSheet.create({
  safe:{flex:1},page:{padding:16,paddingBottom:24,gap:12},title:{fontSize:26,fontWeight:"800"},
  search:{borderWidth:1,borderRadius:14,paddingHorizontal:14,minHeight:48,fontSize:16},
  filters:{flexWrap:"wrap",gap:7},chip:{paddingHorizontal:12,paddingVertical:9,minHeight:48,borderRadius:12,borderWidth:1,justifyContent:"center"},
  heading:{fontSize:15,fontWeight:"800"},grid:{flexWrap:"wrap",gap:10},item:{flexDirection:"row",alignItems:"stretch",gap:6},
  star:{width:48,borderWidth:1,borderRadius:14,alignItems:"center",justifyContent:"center"}
});
