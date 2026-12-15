// iPadOS may report the desktop Mac user agent.
export function isAppleTouchDevice(nav){
 return /iPhone|iPad|iPod/.test(nav?.userAgent||'')||
  (nav?.maxTouchPoints>1&&/Mac/.test((nav?.platform||'')+' '+(nav?.userAgent||'')));
}
export const compact=isAppleTouchDevice(globalThis.navigator);
export function paintCanvas(w,h,draw){
 const c=document.createElement('canvas'),scale=compact&&w*h>=65536?.5:1;
 c.width=Math.ceil(w*scale);c.height=Math.ceil(h*scale);
 const g=c.getContext('2d');
 if(scale!==1)g.scale(c.width/w,c.height/h);
 draw(g,w,h);return c;
}

// A killed tab cannot report context loss. Track only the short startup
// interval, and clear it on normal navigation or a stable first frame.
export function launchGuard(storage,now=Date.now){
 const key='galleria-3d-start-v1';
 let token;
 function read(){try{return storage()?.getItem(key)}catch{return null}}
 return {
  interrupted(){
   const value=read(),age=now()-Number(value);
   return !!value&&age>=0&&age<120000;
  },
  begin(){token=String(now());try{storage()?.setItem(key,token)}catch{}},
  clear(){try{if(read()===token)storage()?.removeItem(key)}catch{}}
 };
}
