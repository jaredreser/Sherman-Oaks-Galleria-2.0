// A small, imagined animation office inside the Imperial Bank tower.
// Coordinates stay independent of district-plan so walking and rendering can
// import this description without a circular dependency.
const SCALE=.31;
const rect=(x,z,b,pad=0)=>x>=b[0]-pad&&x<=b[2]+pad&&z>=b[1]-pad&&z<=b[3]+pad;
// Keep the original asset layout together and move it into the bank's south
// ground-floor suite. Rendering, collision and discoveries share this transform.
export const animationStudioPoint=([x,z])=>[x-9.5,z-397];
const moveBounds=([w,n,e,s])=>[...animationStudioPoint([w,n]),...animationStudioPoint([e,s])];
const furniture=[
 {id:'reception',kind:'reception',p:[361,483],w:4.8,d:1.2,h:1.08},
 {id:'desk-west',kind:'desk',p:[361,450],w:2.8,d:1.15,h:.77},
 {id:'desk-middle',kind:'desk',p:[391,450],w:2.8,d:1.15,h:.77},
 {id:'desk-east',kind:'desk',p:[420,450],w:2.8,d:1.15,h:.77},
 {id:'chair-west',kind:'chair',p:[361,455.5],w:.64,d:.67,h:.98},
 {id:'chair-middle',kind:'chair',p:[391,455.5],w:.64,d:.67,h:.98},
 {id:'chair-east',kind:'chair',p:[420,455.5],w:.64,d:.67,h:.98},
 {id:'anvil',kind:'anvil',p:[352,466],w:1.65,d:1.2,h:1.16},
 {id:'supplies',kind:'shelf',p:[347,451],w:1.1,d:2.25,h:1.82},
 {id:'sofa',kind:'sofa',p:[431,483],w:3.4,d:1.05,h:.91},
 {id:'coffee-table',kind:'table',p:[431,476],w:1.75,d:.78,h:.44}
].map(o=>Object.freeze({...o,bounds:Object.freeze([o.p[0]-o.w/SCALE/2,o.p[1]-o.d/SCALE/2,o.p[0]+o.w/SCALE/2,o.p[1]+o.d/SCALE/2])}));

export const animationStudioLayout=Object.freeze({
 room:Object.freeze([341,439.5,447,495]),
 interior:Object.freeze([343.7,440.7,444.3,493.7]),
 backZ:439.5,frontZ:494.35,door:Object.freeze([384.5,398.5]),
 entrance:Object.freeze([391.5,500]),entry:Object.freeze([391.5,488]),
 labelPoint:Object.freeze([391.5,478]),
 acme:Object.freeze([352,466]),batman:Object.freeze([391,440.80]),
 furniture:Object.freeze(furniture)
});

const layout=animationStudioLayout;
export const animationStudio=Object.freeze({
 bounds:Object.freeze([324,3,445,98]),
 room:Object.freeze(moveBounds(layout.room)),
 interior:Object.freeze(moveBounds(layout.interior)),
 backZ:layout.backZ-397,frontZ:layout.frontZ-397,
 door:Object.freeze(layout.door.map(x=>x-9.5)),
 entrance:Object.freeze(animationStudioPoint(layout.entrance)),
 entry:Object.freeze(animationStudioPoint(layout.entry)),
 labelPoint:Object.freeze(animationStudioPoint(layout.labelPoint)),
 acme:Object.freeze(animationStudioPoint(layout.acme)),
 batman:Object.freeze(animationStudioPoint(layout.batman)),
 walls:Object.freeze([
  [324,3,445,43.7], [324,42.5,334.2,98], [434.8,42.5,445,98],
  [324,96.7,375,98], [389,96.7,445,98]
 ].map(Object.freeze)),
 furniture:Object.freeze(furniture.map(o=>Object.freeze({...o,
  p:Object.freeze(animationStudioPoint(o.p)),bounds:Object.freeze(moveBounds(o.bounds))
 })))
});

export const animationStudioStop=Object.freeze({
 id:'animation-studio',name:'Imperial Bank · Warner Bros. animation studio',
 level:0,height:0,p:animationStudio.entry,target:animationStudioPoint([391.5,442]),pitch:0,outdoor:false,shared:true
});

export const animationStudioDiscoveries=Object.freeze({
 acme:Object.freeze({id:'acme-anvil',name:'ACME anvil',p:animationStudioPoint([359,466]),target:animationStudio.acme,height:0,eras:['brick','photo','modern']}),
 batman:Object.freeze({id:'gotham-storyboards',name:'Gotham storyboards',p:animationStudioPoint([391.5,464]),target:animationStudio.batman,height:0,eras:['brick','photo','modern']})
});

export function insideAnimationStudio(x,z){
 return rect(x,z,animationStudio.interior)||rect(x,z,[375,96.7,389,98]);
}

export function animationStudioObstacle(x,z,margin=0){
 const pad=Math.max(0,margin)/SCALE;
 if(!rect(x,z,animationStudio.bounds,pad))return false;
 return animationStudio.walls.some(b=>rect(x,z,b,pad))||animationStudio.furniture.some(o=>rect(x,z,o.bounds,pad));
}

// undefined leaves other district surfaces in charge; null is a solid obstacle.
export function animationStudioHeight(x,z,previous=0,margin=0){
 if(!rect(x,z,animationStudio.bounds))return undefined;
 if(Math.abs(previous)>.34||animationStudioObstacle(x,z,margin))return null;
 return 0;
}
