import { router, type Href } from "expo-router";
import { useRef, useState } from "react";
import { Modal, ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ToolCard } from "@/components/ToolCard";
import { AnimatedPressable } from "@/components/AnimatedPressable";
import { useAppPreferences } from "@/context/AppPreferencesContext";
import { useReducedMotion } from "@/context/MotionContext";
import { useToolsWorkspace } from "@/context/ToolsWorkspaceContext";
import { t } from "@/i18n/translations";
import { colorsFor } from "@/theme/colors";
import { rowDirection, textAlignment, textDirection } from "@/i18n/languages";
import { tools, toolGroups, type ToolGroup } from "@/tools/toolCatalog";
import type { ToolId } from "@/tools/toolsWorkspace";

export default function ToolsScreen(){
  const {language,resolvedTheme}=useAppPreferences();
  const {recordTool}=useToolsWorkspace();
  const reduced=useReducedMotion();
  const {width}=useWindowDimensions();
  const [filter,setFilter]=useState<ToolGroup>("everyday");
  const [pickerOpen,setPickerOpen]=useState(false);
  const scroll=useRef<ScrollView>(null);
  const colors=colorsFor(resolvedTheme);
  const row=rowDirection(language),align=textAlignment(language),direction=textDirection(language);
  const label=(en:string,fa:string)=>language==="fa"?fa:en;
  const titles:Record<ToolGroup,string>={everyday:t(language,"everydayTools"),finance:label("Finance","مالی"),dates:label("Date & time","تاریخ و زمان")};
  const chooseLabel=label("Select a tool","انتخاب ابزار");
  const changeGroup=(group:ToolGroup)=>{
    setFilter(group);
    scroll.current?.scrollTo({y:0,animated:false});
  };
  const open=(id:ToolId,href:Href)=>{
    setPickerOpen(false);
    recordTool(id);
    router.push(href);
  };
  const visible=tools.filter(tool=>tool.group===filter);
  return <SafeAreaView edges={["top","left","right"]} style={[styles.safe,{backgroundColor:colors.background}]}>
    {/* Only cards scroll. Header, selector and categories stay visible. */}
    <View style={[styles.fixedHeader,{backgroundColor:colors.background,borderBottomColor:colors.border}]}>
      <Text accessibilityRole="header" style={[styles.title,{color:colors.text,textAlign:align,writingDirection:direction}]}>{t(language,"tools")}</Text>
      <AnimatedPressable accessibilityRole="button" accessibilityLabel={chooseLabel} accessibilityState={{expanded:pickerOpen}}
        onPress={()=>setPickerOpen(true)} style={({pressed})=>[styles.select,{flexDirection:row,backgroundColor:pressed?colors.primarySoft:colors.surface,borderColor:pickerOpen||pressed?colors.primary:colors.border}]}>
        <Text style={[styles.selectText,{color:colors.text,textAlign:align,writingDirection:direction}]}>{chooseLabel}</Text>
        <Text style={[styles.chevron,{color:colors.muted}]}>⌄</Text>
      </AnimatedPressable>
      <View accessibilityRole="tablist" style={[styles.filters,{flexDirection:row}]}>
        {toolGroups.map(id=><AnimatedPressable key={id} accessibilityRole="tab" accessibilityState={{selected:filter===id}} onPress={()=>changeGroup(id)}
          style={[styles.chip,{backgroundColor:filter===id?colors.primarySoft:colors.surface,borderColor:filter===id?colors.primary:colors.border}]}>
          <Text style={[styles.chipText,{color:filter===id?colors.accentText:colors.text,writingDirection:direction}]}>{titles[id]}</Text>
        </AnimatedPressable>)}
      </View>
    </View>
    <ScrollView ref={scroll} style={styles.scroll} contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
      <View style={[styles.grid,{flexDirection:row}]}>{visible.map(tool=><View key={tool.id} style={[styles.item,{width:width>=680?"48.8%":"100%"}]}>
        <ToolCard icon={tool.icon} title={t(language,tool.title)} subtitle={t(language,tool.desc)} theme={resolvedTheme} onPress={()=>open(tool.id,tool.href)}/>
      </View>)}</View>
    </ScrollView>
    <Modal transparent visible={pickerOpen} animationType={reduced?"none":"fade"} onRequestClose={()=>setPickerOpen(false)}>
      <View style={styles.overlay}>
        <View accessibilityViewIsModal style={[styles.modal,{backgroundColor:colors.surface,borderColor:colors.border}]}>
          <View style={[styles.modalHeader,{flexDirection:row}]}>
            <Text accessibilityRole="header" style={[styles.modalTitle,{color:colors.text,textAlign:align,writingDirection:direction}]}>{chooseLabel}</Text>
            <AnimatedPressable accessibilityRole="button" accessibilityLabel={t(language,"cancel")} onPress={()=>setPickerOpen(false)} style={styles.close}>
              <Text style={[styles.closeText,{color:colors.muted}]}>×</Text>
            </AnimatedPressable>
          </View>
          <ScrollView style={styles.modalList} contentContainerStyle={styles.modalContent}>
            {toolGroups.map(group=><View key={group} style={styles.modalGroup}>
              <Text accessibilityRole="header" style={[styles.groupLabel,{color:colors.muted,textAlign:align,writingDirection:direction}]}>{titles[group]}</Text>
              {tools.filter(tool=>tool.group===group).map(tool=><AnimatedPressable key={tool.id} accessibilityRole="button" accessibilityLabel={t(language,tool.title)} onPress={()=>open(tool.id,tool.href)}
                style={({pressed})=>[styles.select,{flexDirection:row,backgroundColor:pressed?colors.primarySoft:colors.background,borderColor:pressed?colors.primary:colors.border}]}>
                <Text style={[styles.selectText,{color:colors.text,textAlign:align,writingDirection:direction}]}>{t(language,tool.title)}</Text>
              </AnimatedPressable>)}
            </View>)}
          </ScrollView>
        </View>
      </View>
    </Modal>
  </SafeAreaView>;
}
const styles=StyleSheet.create({
  safe:{flex:1},scroll:{flex:1},fixedHeader:{paddingHorizontal:16,paddingTop:8,paddingBottom:12,gap:10,borderBottomWidth:1,zIndex:2},
  title:{fontSize:26,fontWeight:"800"},page:{padding:16,paddingBottom:24},
  select:{minHeight:48,borderWidth:1,borderRadius:15,paddingHorizontal:14,paddingVertical:8,alignItems:"center",justifyContent:"space-between",gap:8},
  selectText:{flex:1,fontSize:15,fontWeight:"700"},chevron:{fontSize:22,fontWeight:"700"},
  filters:{gap:6,alignItems:"stretch"},chip:{flex:1,minHeight:48,paddingHorizontal:5,paddingVertical:8,borderWidth:1,borderRadius:12,justifyContent:"center",alignItems:"center"},
  chipText:{fontSize:13,fontWeight:"700",textAlign:"center"},grid:{flexWrap:"wrap",gap:12},item:{flexDirection:"row",alignItems:"stretch"},
  overlay:{flex:1,backgroundColor:"rgba(0,0,0,0.42)",padding:20,justifyContent:"center",alignItems:"center"},
  modal:{width:"100%",maxWidth:440,maxHeight:"80%",borderWidth:1,borderRadius:24,padding:16,gap:8},modalHeader:{alignItems:"center",gap:8},
  modalTitle:{flex:1,fontSize:18,fontWeight:"800"},close:{width:44,height:44,alignItems:"center",justifyContent:"center"},closeText:{fontSize:30,lineHeight:32},
  modalList:{flexGrow:0,flexShrink:1},modalContent:{gap:12,paddingBottom:4},modalGroup:{gap:6},groupLabel:{fontSize:13,fontWeight:"800",marginTop:4}
});
