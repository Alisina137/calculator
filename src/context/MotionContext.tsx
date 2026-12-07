import {createContext,useContext,useEffect,useState,type ReactNode} from "react";
import {AccessibilityInfo} from "react-native";
const MotionContext=createContext(false);
export function MotionProvider({children}:{children:ReactNode}){
 const [reduced,setReduced]=useState(false);
 useEffect(()=>{
  let active=true,changed=false;
  const subscription=AccessibilityInfo.addEventListener("reduceMotionChanged",value=>{changed=true;if(active)setReduced(value)});
  AccessibilityInfo.isReduceMotionEnabled().then(value=>{if(active&&!changed)setReduced(value)}).catch(()=>undefined);
  return ()=>{active=false;subscription.remove()};
 },[]);
 return <MotionContext.Provider value={reduced}>{children}</MotionContext.Provider>;
}
export function useReducedMotion(){return useContext(MotionContext);}
