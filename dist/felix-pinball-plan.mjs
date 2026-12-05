// Shared original table layout for physics, Canvas artwork, and the 3D display.
// Coordinates use a420×720 playfield with y increasing toward the drain.
const point=p=>Object.freeze(p);
const wall=(a,b,kind='rail')=>Object.freeze({a:point(a),b:point(b),kind});
export const pinballTable=Object.freeze({
 width:420,height:720,ballRadius:8,gravity:540,
 launch:Object.freeze({x:383,y:665,speed:865}),
 walls:Object.freeze([
  wall([28,108],[76,45]),wall([76,45],[350,45]),wall([350,45],[400,106]),
  wall([400,106],[400,702]),wall([400,702],[366,702]),
  wall([366,166],[366,702],'launcher'),
  wall([28,108],[28,648]),wall([28,648],[72,705]),
  wall([42,568],[102,620],'return'),wall([352,568],[292,620],'return')
 ]),
 bumpers:Object.freeze([
  Object.freeze({id:'left-bumper',x:130,y:242,radius:25,points:100}),
  Object.freeze({id:'right-bumper',x:266,y:242,radius:25,points:100}),
  Object.freeze({id:'bag-bumper',x:198,y:326,radius:29,points:150})
 ]),
 slings:Object.freeze([
  Object.freeze({id:'left-sling',points:Object.freeze([[59,489],[105,558],[59,579]].map(point)),value:30}),
  Object.freeze({id:'right-sling',points:Object.freeze([[337,489],[291,558],[337,579]].map(point)),value:30})
 ]),
 targets:Object.freeze([
  [81,152,'F'],[134,119,'E'],[198,105,'L'],[262,119,'I'],[315,152,'X']
 ].map(([x,y,letter],i)=>Object.freeze({id:'letter-'+i,x,y,letter,radius:12,points:50}))),
 flippers:Object.freeze([
  Object.freeze({id:'left',pivot:point([120,624]),length:62,radius:7,rest:.42,active:-.52}),
  Object.freeze({id:'right',pivot:point([274,624]),length:62,radius:7,rest:Math.PI-.42,active:Math.PI+.52})
 ])
});
