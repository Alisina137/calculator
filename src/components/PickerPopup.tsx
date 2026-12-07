import type { ReactNode } from "react";
import { Modal, Pressable, StyleSheet, View } from "react-native";
import { SymbolView } from "expo-symbols";
import { useReducedMotion } from "@/context/MotionContext";
import { colorsFor } from "@/theme/colors";
import type { ResolvedTheme } from "@/context/AppPreferencesContext";

// The backdrop is a sibling behind the dialog, not a pressable ancestor.
// Taps inside, including blank card space, never dismiss or pass through.
export function PickerPopup({visible,onClose,children}:{visible:boolean;onClose:()=>void;children:ReactNode}){
  const reduced=useReducedMotion();
  return <Modal transparent visible={visible} animationType={reduced?"none":"fade"} onRequestClose={onClose}>
    <View style={styles.overlay}>
      <Pressable style={StyleSheet.absoluteFillObject} onPress={onClose} accessible={false} importantForAccessibility="no" />
      {children}
    </View>
  </Modal>;
}
export function SelectChevron({theme,open=false}:{theme:ResolvedTheme;open?:boolean}){
  const colors=colorsFor(theme);
  return <View pointerEvents="none" accessible={false} importantForAccessibility="no-hide-descendants" style={[styles.chevron,{backgroundColor:colors.primarySoft}]}>
    <SymbolView name={open?{ios:"chevron.up",android:"expand_less",web:"expand_less"}:{ios:"chevron.down",android:"expand_more",web:"expand_more"}} size={22} tintColor={colors.accentText}/>
  </View>;
}
const styles=StyleSheet.create({
  overlay:{flex:1,backgroundColor:"rgba(0,0,0,0.42)",padding:20,justifyContent:"center",alignItems:"center"},
  chevron:{width:30,height:30,borderRadius:9,alignItems:"center",justifyContent:"center",flexShrink:0}
});
