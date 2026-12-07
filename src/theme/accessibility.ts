export function contrastRatio(a:string,b:string):number{
 const lum=(hex:string)=>{
  if(!/^#[0-9a-f]{6}$/i.test(hex))throw new Error("Expected six-digit RGB");
  const channels=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(c=>c<=0.04045?c/12.92:((c+0.055)/1.055)**2.4);
  return channels[0]*0.2126+channels[1]*0.7152+channels[2]*0.0722;
 };
 const x=lum(a),y=lum(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05);
}
// Width-driven portrait keys remain at their chosen proportions on normal phones.
// Constrain unusually short screens without changing the mathematical layout.
export function portraitKeySize(width:number,height:number,top:number,bottom:number):number{
 const available=height-top-bottom-64-44-120-34-48-16;
 return Math.max(44,Math.floor(Math.min((width-32)*0.185,available/5)));
}

// Six aligned rows (utility + five keys) use the remaining landscape area.
// Short devices retain the original 34dp minimum with scrolling as fallback.
export function landscapeKeyHeight(height:number,top:number,bottom:number):number{
 const available=height-top-bottom-86-10-18-30-4;
 return Math.max(34,Math.min(48,Math.floor(available/6)));
}


// Approved scientific landscape split, excluding the inter-panel gutter.
export const landscapePanelRatio = {scientific:45,standard:55} as const;
export const landscapeKeypadInsets = {pagePadding:8,contentPadding:8,gutter:10} as const;

// viewportWidth is the measured ScrollView width, already inside the safe area
// and page padding. Subtract the content padding and gutter only once.
export function landscapePanelWidths(viewportWidth:number){
 const available=Math.max(0,viewportWidth-2*landscapeKeypadInsets.contentPadding-landscapeKeypadInsets.gutter);
 const scientific=available*landscapePanelRatio.scientific/100;
 return {scientific,standard:available-scientific,available};
}

// Keep the five scientific rows compact, starting at the same height as
// the right utility row and ending at the same height as the numeric keypad.
// Inset only the memory controls, not the mode toggle or numeric keypad.
export function landscapePanelSpacing(viewportWidth:number,keyHeight:number){
  const rightWidth=landscapePanelWidths(viewportWidth).standard;
  return {
    scientificGap:(keyHeight+5*6)/4,
    memoryInset:Math.max(0,Math.min(28,Math.floor(rightWidth*0.08),Math.floor((rightWidth-220)*0.5)))
  };
}

// The mode toggle occupies the exact same fourth column as division.
// Four equal key widths plus three gaps fill the measured standard panel.
export const landscapeStandardKeyGap = 10;
export function landscapeStandardKeyWidth(panelWidth:number):number{
 return Math.max(0,(panelWidth-3*landscapeStandardKeyGap)/4);
}
