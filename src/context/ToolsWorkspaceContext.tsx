import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { emptyWorkspace, normalizeWorkspace, pairKey, uniqueRecent, type ToolsWorkspace, type ToolId, type UnitPair } from "@/tools/toolsWorkspace";
const KEY="calculator.tools.v1";
type WorkspaceContext = { state: ToolsWorkspace; hydrated: boolean; update: (fn:(s:ToolsWorkspace)=>ToolsWorkspace)=>void };
const Context=createContext<WorkspaceContext|null>(null);
export function ToolsWorkspaceProvider({children}:{children:ReactNode}) {
  const [state,setState]=useState(emptyWorkspace);
  const [hydrated,setHydrated]=useState(false);
  const ref=useRef(emptyWorkspace);
  const writes=useRef<Promise<void>>(Promise.resolve());
  const pending=useRef<((s:ToolsWorkspace)=>ToolsWorkspace)[]>([]);
  const ready=useRef(false);
  useEffect(()=>{
    let active=true;
    AsyncStorage.getItem(KEY).then(raw=>raw?normalizeWorkspace(JSON.parse(raw)):emptyWorkspace).catch(()=>emptyWorkspace).then(restored=>{
      if(!active)return;
      const next=pending.current.reduce((s,fn)=>fn(s),restored);
      pending.current=[];ref.current=next;ready.current=true;setState(next);setHydrated(true);
      writes.current=writes.current.then(()=>AsyncStorage.setItem(KEY,JSON.stringify(next))).catch(()=>undefined);
    });
    return ()=>{active=false;};
  },[]);
  const update=(fn:(s:ToolsWorkspace)=>ToolsWorkspace)=>{
    if(!ready.current) pending.current.push(fn);
    const next=fn(ref.current);ref.current=next;setState(next);
    if(ready.current) writes.current=writes.current.then(()=>AsyncStorage.setItem(KEY,JSON.stringify(next))).catch(()=>undefined);
  };
  return <Context.Provider value={{state,hydrated,update}}>{children}</Context.Provider>;
}
export function useToolsWorkspace(){
  const ctx=useContext(Context);
  if(!ctx)throw new Error("ToolsWorkspaceProvider missing");
  const {state,update,hydrated}=ctx;
  return {state,hydrated,clearWorkspace:()=>update(()=>emptyWorkspace),
    recordTool:(id:ToolId)=>update(s=>({...s,recent:uniqueRecent(s.recent,id,x=>x,5)})),
    toggleFavorite:(id:ToolId)=>update(s=>({...s,favorites:s.favorites.includes(id)?s.favorites.filter(x=>x!==id):[...s.favorites,id]})),
    recordPair:(pair:UnitPair)=>update(s=>({...s,recentPairs:uniqueRecent(s.recentPairs,pair,pairKey)})),
    togglePair:(pair:UnitPair)=>update(s=>({...s,favoritePairs:s.favoritePairs.some(x=>pairKey(x)===pairKey(pair))?s.favoritePairs.filter(x=>pairKey(x)!==pairKey(pair)):uniqueRecent(s.favoritePairs,pair,pairKey,20)})),
    setDrafts:(patch:Record<string,string>)=>update(s=>({...s,drafts:{...s.drafts,...patch}}))
  };
}
export function useToolDraft<T extends string>(key:string,fallback:T,allowed?:readonly T[]):[T,(value:T)=>void]{
  const {state,setDrafts}=useToolsWorkspace();
  const saved=state.drafts[key];
  const value=typeof saved==="string"&&(!allowed||allowed.includes(saved as T))?saved as T:fallback;
  return [value,(next:T)=>setDrafts({[key]:next.slice(0,1024)})];
}
