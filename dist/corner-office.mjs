import {cornerOffice as office} from './corner-office-plan.mjs';

const SCALE=.31;
const outline=([w,n,e,s])=>[[w,n],[e,n],[e,s],[w,s]];

// Reuses the exterior's materials and draws no signs, artwork or studio props.
// Upper floors continue to be drawn by the exterior office-shell builder.
export function buildCornerOffice({box,panel,shape,white,dark,bronze,curb,glow=white}){
 const slab=(bounds,top,h,mat)=>{
  const[w,n,e,s]=bounds;
  box([(w+e)/2,(n+s)/2],top-h/2,(e-w)*SCALE,h,(s-n)*SCALE,mat);
 };
 const [dw,de]=office.door,front=office.frontZ,wallHeight=3.34;
 // Closed service space north of the retained lobby, matching the old shell.
 slab([344,323,444,office.backZ],3.63,3.63*.98,dark);
 shape(outline([341,office.backZ,447,495]),[],.002,curb);
 slab([341,office.backZ,447,495],3.43,.09,white);
 slab([341,office.backZ,343.7,495],wallHeight,wallHeight,white);
 slab([444.3,office.backZ,447,495],wallHeight,wallHeight,white);
 slab([341,office.backZ,447,440.7],wallHeight,wallHeight,white);
 const b=office.interior;
 for(const[a,c]of[[[b[0],b[1]],[b[2],b[1]]],[[b[0],b[1]],[b[0],b[3]]],[[b[2],b[1]],[b[2],b[3]]]])
  panel(a,c,.10,.20,.05,bronze);
 // Recessed dark glazing remains on either side of the smaller doorway.
 for(const[w,e]of[[343.7,dw],[de,444.3]]){
  panel([w,front],[e,front],wallHeight/2,wallHeight,.403,dark);
  panel([w,front],[e,front],.12,.24,.43,white);
  for(let x=w+6;x<e;x+=11)box([x,front],wallHeight/2,.06,wallHeight,.44,bronze);
 }
 // Keep the full 1.86 m opening clear between the jambs, with no door leaf.
 const frameWidth=.07,offset=frameWidth/SCALE/2;
 for(const x of[dw-offset,de+offset])box([x,front],office.doorHeight/2,frameWidth,office.doorHeight,.46,bronze);
 const header=wallHeight-office.doorHeight;
 panel([dw,front],[de,front],office.doorHeight+header/2,header,.403,dark);
 panel([dw,front],[de,front],office.doorHeight+.035,.07,.46,bronze);
 // A level threshold and a few static ceiling fixtures keep the empty lobby legible.
 shape(outline([dw,492.3,de,495]),[],.004,curb);
 for(const z of[451,477])for(const x of[359,391,423]){
  box([x,z],3.32,1.8,.055,.32,bronze);
  box([x,z],3.282,1.68,.015,.25,glow);
 }
 return {entrance:office.entrance,interior:office.interior};
}
