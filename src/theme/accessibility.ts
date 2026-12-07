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
