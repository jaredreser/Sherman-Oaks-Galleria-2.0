// Original display illustrations and small objects for the two interpretive
// alcove shops. They represent period product categories, not exact SKUs.
function art(paint){return(g,w,h)=>{
 g.save();g.scale(w/160,h/160);g.fillStyle='#eee7d6';g.fillRect(0,0,160,160);
 const box=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const oval=(c,x,y,rx,ry)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill()};
 paint({g,box,oval});g.restore();
}};
function sunglasses(name,frame,lens,sport=false){return {
 name,detail:sport?'Curved sports frames with smoke-tinted lenses.':'Classic frames with dark tinted lenses and folding arms.',size:[.39,.17,.13],
 art:art(({g,box,oval})=>{
  box('#d5ccba',15,133,130,4);box(frame,72,75,16,6);
  for(const x of [46,114]){
   oval(frame,x,83,sport?31:29,sport?19:27);oval(lens,x,83,sport?26:24,sport?14:22);
   box('#ffffff66',x-13,72,18,3);box(frame,x<80?14:142,72,4,24);
  }
  g.fillStyle='#3c4549';g.textAlign='center';g.font='bold 12px Arial';g.fillText(sport?'SPORT FRAMES':'CLASSIC SUNGLASSES',80,29,146);
 }),
 model:({box,oval})=>{
  box(0,.018,0,.40,.036,.15,'#e4ddce');
  box(0,.115,.025,.048,.012,.018,frame);
  for(const x of [-.10,.10]){
   oval(x,.105,.025,.091,sport?.052:.076,.019,frame);
   oval(x,.105,.045,.076,sport?.039:.060,.006,lens);
   box(x<0?-.187:.187,.112,-.025,.012,.015,.125,frame);
   box(x-.022,.123,.052,.040,.008,.002,'#b9d4d3');
  }
 }
}};
export const sunglassStock=Object.freeze([
 sunglasses('Gold aviator sunglasses','#bca262','#3b4d45'),
 sunglasses('Black acetate sunglasses','#27272b','#3f434b'),
 sunglasses('Wraparound sport sunglasses','#bb4841','#315968',true)
]);
export const engravedGiftStock=Object.freeze([
 {name:'Engraved silver picture frame',detail:'A silver-tone frame with a small personalized dedication plate.',size:[.29,.32,.07],
  art:art(({g,box})=>{
   box('#736d63',34,30,94,108);box('#d8dad5',29,25,94,108);box('#8c958f',38,34,76,77);box('#c3b4a2',44,40,64,65);
   box('#eee8d5',39,116,74,11);g.fillStyle='#5e5550';g.font='8px Georgia';g.textAlign='center';g.fillText('A SPECIAL MEMORY',76,124,69);
  }),
  model:({box})=>{
   box(0,.16,0,.28,.32,.035,'#c5c8c5');box(0,.175,.022,.23,.24,.008,'#b6a58c');
   box(0,.173,.029,.19,.20,.004,'#dad2bf');box(0,.034,.024,.22,.026,.009,'#e0d5b6');
   box(0,.033,.030,.14,.004,.003,'#706357');box(0,.023,-.025,.22,.04,.11,'#5e5147');
  }},
 {name:'Brass presentation clock',detail:'A brass desk clock with a cream dial and engraved base.',size:[.28,.30,.12],
  art:art(({g,box,oval})=>{
   box('#8c6e42',34,123,92,13);oval('#b99c58',80,78,47,49);oval('#f6efd8',80,78,39,41);
   g.strokeStyle='#4b4031';g.lineWidth=2;g.beginPath();g.moveTo(80,50);g.lineTo(80,78);g.lineTo(101,86);g.stroke();
   for(let k=0;k<12;k++){const a=k*Math.PI/6;oval('#625844',80+32*Math.sin(a),78+34*Math.cos(a),1.4,1.4)}
   box('#d6bf80',49,125,62,8);
  }),
  model:({box,oval})=>{
   box(0,.023,0,.28,.046,.12,'#8d713e');oval(0,.165,0,.125,.135,.046,'#bc9c55');
   oval(0,.165,.047,.104,.113,.005,'#efe5c8');box(0,.191,.055,.009,.061,.006,'#4a4135');
   box(.033,.164,.055,.066,.009,.006,'#4a4135');box(0,.024,.064,.19,.024,.006,'#d6bf80');
  }}
]);
