import * as T from './vendor/three.module.min.js';

// Original counter graphics, including the paper goods and the cheese and pepperoni pie surfaces.
const cells={
  pizzaMenu:[4,4,504,220], citrusMenu:[516,4,504,220],
  pepperoni:[4,236,244,244], cheese:[256,236,244,244], cup:[512,236,508,244],
  liner:[4,492,304,208], ticket:[316,492,112,208],
  pizzaTile:[438,492,278,208], citrusTile:[724,492,296,208],
  pizzaFront:[4,712,504,120], citrusFront:[516,712,504,120],
  oven:[4,846,236,126], tinyMenu:[246,846,240,126], hopper:[4,980,238,40]
};
const swatches={
  paper:'#f6e9ce', red:'#9b3725', walnut:'#714636', dark:'#443a31',
  gold:'#e4a34e', orange:'#e67828', tangerine:'#f4a13e', green:'#52694c', dough:'#ca803b',
  crumb:'#eeb75d', drink:'#f1a32d', ceramic:'#ecd7af', gasket:'#72665b'
};
Object.keys(swatches).forEach((key,i)=>{cells[key]=[504+(i%8)*57,855+Math.floor(i/8)*62,51,51]});

function fill(g,color,x,y,w,h){
  g.fillStyle=color;g.fillRect(x,y,w,h);
}
function circle(g,color,x,y,r){
  g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
}
function rule(g,color,x1,y1,x2,y2,weight){
  g.strokeStyle=color;g.lineWidth=weight;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();
}
function type(g,word,x,y,font,color,width,align='center'){
  g.font=font;g.textAlign=align;g.textBaseline='middle';g.fillStyle=color;g.fillText(word,x,y,width);
}
function checker(g,x,y,w,h,step){
  fill(g,'#f8ecd2',x,y,w,h);
  for(let row=0;row<2;row++){
    for(let cx=x+row*step;cx<x+w;cx+=step*2){
      fill(g,'#ac3f2b',cx,y+row*h/2,Math.min(step,x+w-cx),h/2);
    }
  }
}
function orangeWheel(g,x,y,r){
  circle(g,'#cc5125',x,y,r);
  circle(g,'#f3b849',x,y,r*.93);
  circle(g,'#ffefb7',x,y,r*.81);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    g.fillStyle=i%3===0?'#f99726':'#e8791b';
    g.beginPath();g.moveTo(x+Math.cos(a+.39)*r*.13,y+Math.sin(a+.39)*r*.13);
    g.arc(x,y,r*.73,a+.038,a+.75);g.closePath();g.fill();
  }
}
function pepper(g,x,y,r){
  circle(g,'#8e3424',x,y,r);circle(g,'#b74428',x-r*.02,y-r*.07,r*.89);
  for(const [dx,dy,rr] of [[-.31,-.36,.13],[.31,.16,.16],[-.25,.39,.1],[.42,-.31,.08]]){
    circle(g,'#e18c56',x+dx*r,y+dy*r,r*rr);
  }
}
function drawPie(g,w,h,topping){
  const cx=w/2,cy=h/2,r=w*.495;
  fill(g,'#c78646',0,0,w,h);
  let seed=topping?355:343;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  function edge(radius,color,waviness){
    g.fillStyle=color;g.beginPath();
    for(let i=0;i<=64;i++){
      const a=i*Math.PI/32,t=radius+waviness*(Math.sin(a*9)+.5*Math.cos(a*15));
      const x=cx+t*Math.cos(a),y=cy+t*Math.sin(a);
      if(i)g.lineTo(x,y);else g.moveTo(x,y);
    }
    g.fill();
  }
  edge(r,'#c07b37',1.3);edge(r*.973,'#e8a958',1.8);
  edge(r*.915,'#a53f24',2.6);edge(r*.875,'#edb656',3.2);
  for(let k=0;k<335;k++){
    const a=rand()*Math.PI*2,d=Math.sqrt(rand())*r*.985;
    const px=cx+Math.cos(a)*d,py=cy+Math.sin(a)*d;
    g.fillStyle=d>r*.90?(k%4?'#f1c27b':'#9e5f32'):['#e8a845','#f7cd77','#d98d3b','#cc772e','#eca83e'][k%5];
    g.beginPath();g.ellipse(px,py,1+rand()*(d>r*.90?4:6.5),.7+rand()*2.4,a,0,Math.PI*2);g.fill();
  }
  if(topping){
    for(const [count,radius,phase] of [[13,.74,.18],[8,.47,.58],[3,.20,-.35]]){
      for(let i=0;i<count;i++){
        const a=(i+phase)*Math.PI*2/count;
        pepper(g,cx+Math.cos(a)*radius*r,cy+Math.sin(a)*radius*r,7.5+rand()*2.3);
      }
    }
  }
  for(let k=0;k<100;k++){
    const a=rand()*Math.PI*2,d=Math.sqrt(rand())*r*.84;
    fill(g,k%2?'#885a30':'#76743d',cx+Math.cos(a)*d,cy+Math.sin(a)*d,1.2,2.2);
  }
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    rule(g,'rgba(115,60,23,.47)',cx,cy,cx+.978*r*Math.cos(a),cy+.978*r*Math.sin(a),1.25);
  }
}
function atlasMaterial(material){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=1024;
  const g=canvas.getContext('2d');
  const art=(key,fn)=>{
    const [x,y,w,h]=cells[key];
    g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();fn(w,h);g.restore();
  };
  art('pizzaMenu',(w,h)=>{
    fill(g,'#5b3327',0,0,w,h);fill(g,'#e5be7d',5,5,w-10,h-10);fill(g,'#f3e2b9',9,9,w-18,h-18);
    checker(g,10,12,w-20,10,9);checker(g,10,h-22,w-20,10,9);
    type(g,'PERRY’S  PIZZA',w/2+2,57,'bold 57px Georgia, serif','#8b613a',w-54);
    type(g,'PERRY’S  PIZZA',w/2,54,'bold 57px Georgia, serif','#842e22',w-54);
    fill(g,'#8c3728',27,86,w-54,28);
    type(g,'B Y   T H E   S L I C E',w/2,100,'bold 18px Arial, sans-serif','#fff0bf',w-82);
    for(const [i,word] of ['CHEESE','PEPPERONI','COMBINATION'].entries()){
      const x=(i+.5)*w/3;
      if(i)rule(g,'#ab835c',i*w/3,124,i*w/3,184,1.5);
      type(g,word,x,152,'bold 19px Arial, sans-serif','#55372d',w/3-12);
      rule(g,'#ae583a',x-16,175,x+16,175,2);
    }
  });
  art('citrusMenu',(w,h)=>{
    fill(g,'#6e3426',0,0,w,h);fill(g,'#eed2a0',6,6,w-12,h-12);fill(g,'#fcdf91',11,11,w-22,h-22);
    for(const [i,c] of ['#e8ae37','#e5842e','#c85227'].entries())fill(g,c,12,16+i*12,w-24,12);
    orangeWheel(g,90,118,65);
    type(g,'Orange',298,92,'bold italic 65px Georgia, serif','#8a3824',229);
    type(g,'Julius',306,146,'bold italic 73px Georgia, serif','#923523',210);
    fill(g,'#9b4226',15,h-44,w-30,29);
    type(g,'F R O S T Y   O R A N G E   D R I N K',w/2,h-29,'bold 17px Arial, sans-serif','#fff2bf',w-55);
  });
  art('pepperoni',(w,h)=>drawPie(g,w,h,true));
  art('cheese',(w,h)=>drawPie(g,w,h,false));
  art('cup',(w,h)=>{
    fill(g,'#f8e5b3',0,0,w,h);
    for(const [y,ht,c] of [[10,10,'#cd5627'],[23,9,'#e79331'],[35,7,'#edbb48'],[155,12,'#f4ae36'],[170,20,'#ee892e'],[193,23,'#db5e27'],[222,7,'#b64b25']]){
      fill(g,c,0,y,w,ht);
    }
    for(const x of [0,w/2,w]){
      g.save();g.translate(x,0);
      type(g,'Orange',0,73,'bold italic 36px Georgia, serif','#954326',132);
      type(g,'Julius',0,111,'bold italic 45px Georgia, serif','#a84427',116);
      rule(g,'#df792b',-33,136,33,136,3);g.restore();
    }
  });
  art('liner',(w,h)=>{
    fill(g,'#f5e7c7',0,0,w,h);checker(g,0,0,w,19,12);checker(g,0,h-19,w,19,12);
    g.strokeStyle='#ad5844';g.lineWidth=2.5;g.strokeRect(13,26,w-26,h-52);
    type(g,'Perry’s',w/2,80,'bold italic 53px Georgia, serif','#a94a35',w-34);
    type(g,'P I Z Z A',w/2,128,'bold 33px Georgia, serif','#a94a35',w-35);
  });
  art('ticket',(w,h)=>{
    fill(g,'#fcf1d7',0,0,w,h);
    type(g,'PERRY’S',w/2,30,'bold 20px monospace','#625344',w-12);
    type(g,'ORDER',w/2,57,'16px monospace','#625344',w-12);
    rule(g,'#938373',10,72,w-10,72,2);
    type(g,'1 SLICE',10,97,'15px monospace','#594d40',w-15,'left');
    type(g,'THANK YOU',w/2,151,'bold 15px monospace','#625344',w-14);
    for(let i=0;i<9;i++)fill(g,'#b2a48e',5+i*13,h-12,6,2);
  });
  for(const key of ['pizzaTile','citrusTile'])art(key,(w,h)=>{
    fill(g,key==='pizzaTile'?'#796a52':'#a98255',0,0,w,h);
    const cols=4,rows=8;
    for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
      const dx=w/cols,dz=h/rows;
      const colors=key==='pizzaTile'?['#e1ca9f','#ead4af','#e3cda7']:row===4?['#dc8742','#e0954f','#dd8b40']:['#f0d7a2','#ead29d','#efdba8'];
      fill(g,colors[(row*7+col*11)%3],col*dx+1,row*dz+1,dx-1.8,dz-1.8);
      fill(g,'rgba(255,254,217,.38)',col*dx+2,row*dz+2,dx-3,1.2);
    }
  });
  art('pizzaFront',(w,h)=>{
    fill(g,'#925442',0,0,w,h);
    for(let x=0;x<w;x+=21){fill(g,'#ad6950',x+3,0,3,h);fill(g,'#663e32',x+18,0,3,h)}
    fill(g,'#e3bf7c',9,18,w-18,h-36);fill(g,'#8a362a',14,23,w-28,h-46);
    type(g,'PERRY’S   •   PIZZA',w/2,h/2,'bold 38px Georgia, serif','#ffe5aa',w-55);
  });
  art('citrusFront',(w,h)=>{
    fill(g,'#e9ab58',0,0,w,h);
    for(const [y,ht,c] of [[10,13,'#db792e'],[28,20,'#c75428'],[57,6,'#f3d183'],[82,15,'#dc792d']])fill(g,c,0,y,w,ht);
  });
  art('oven',(w,h)=>{
    fill(g,'#817e74',0,0,w,h);fill(g,'#ada99a',6,8,w-12,h-16);
    fill(g,'#4c443c',14,18,w-28,72);fill(g,'#362e29',19,22,w-38,49);
    rule(g,'#d9c6a5',23,77,w-23,77,4);
    for(const x of [25,49,73,97])circle(g,'#4f4840',x,106,5);
    for(let x=w-70;x<w-20;x+=8)rule(g,'#625d53',x,99,x,114,2);
  });
  art('tinyMenu',(w,h)=>{
    fill(g,'#782f25',0,0,w,h);fill(g,'#f5e3bb',4,4,w-8,h-8);checker(g,5,6,w-10,12,8);
    type(g,'BY THE',w/2,47,'bold 29px Arial, sans-serif','#8e3d29',w-15);
    type(g,'SLICE',w/2,91,'bold 52px Georgia, serif','#8e3d29',w-19);
  });
  art('hopper',(w,h)=>{
    const glass=g.createLinearGradient(0,0,w,0);
    glass.addColorStop(0,'#b6ae92');glass.addColorStop(.12,'#f8e8ba');glass.addColorStop(.72,'#f5e5b5');glass.addColorStop(1,'#bdae8b');
    fill(g,glass,0,0,w,h);
    const juice=g.createLinearGradient(0,0,w,0);
    juice.addColorStop(0,'#c87c27');juice.addColorStop(.17,'#efa338');juice.addColorStop(.64,'#e79931');juice.addColorStop(1,'#c67724');
    fill(g,juice,6,6,w-12,h-7);fill(g,'#f8d081',6,6,w-12,1.3);
    fill(g,'rgba(255,243,195,.55)',25,2,6,h-5);fill(g,'rgba(255,243,195,.27)',36,2,3,h-5);
    for(let i=0;i<4;i++)fill(g,'#976e40',w-37,10+i*6,i%2?12:20,.8);
  });
  for(const [key,color] of Object.entries(swatches))art(key,(w,h)=>fill(g,color,0,0,w,h));
  const map=new T.CanvasTexture(canvas);map.name='Food counters · menus, cups, pizza and paper';map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
  return material('food counter print',0xffffff,{map,roughness:.73,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.16});
}

// A unit radius pie or slice. Mapping the top to the same complete pie keeps toppings on cut edges.
function sector(start,end,art){
  const positions=[],uvs=[];
  function face(a,b,c,cell,coords){
    const [x,y,w,h]=cells[cell];
    for(const [i,p] of [a,b,c].entries()){
      positions.push(...p);const [u,v]=coords[i];
      uvs.push((x+2+u*(w-4))/1024,1-(y+2+v*(h-4))/1024);
    }
  }
  const sideUV=[[.5,.5],[.5,.5],[.5,.5]],steps=Math.ceil((end-start)*8);
  for(let i=0;i<steps;i++){
    const a=start+(end-start)*i/steps,b=start+(end-start)*(i+1)/steps;
    const p=[Math.cos(a),.5,Math.sin(a)],q=[Math.cos(b),.5,Math.sin(b)];
    const pa=[p[0],-.5,p[2]],qa=[q[0],-.5,q[2]];
    face([0,.5,0],q,p,art,[[.5,.5],[(1+q[0])/2,(1+q[2])/2],[(1+p[0])/2,(1+p[2])/2]]);
    face(p,q,qa,'dough',sideUV);face(p,qa,pa,'dough',sideUV);
    if(i===0){face([0,.5,0],p,pa,'crumb',sideUV);face([0,.5,0],pa,[0,-.5,0],'crumb',sideUV)}
    if(i===steps-1){face([0,.5,0],qa,q,'crumb',sideUV);face([0,.5,0],[0,-.5,0],qa,'crumb',sideUV)}
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));geo.computeVertexNormals();
  return geo;
}

export function createFoodCounterDetails({at,add,material,trim}){
  const print=atlasMaterial(material),metal=trim||material('food counter stainless',0xb5b3aa,{roughness:.33,metalness:.48});
  const cache=new Map(), up=new T.Vector3(0,1,0), flat=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-Math.PI/2);
  function geometry(kind,key){
    const tag=kind+'/'+key;
    if(cache.has(tag))return cache.get(tag);
    let g;
    if(kind==='pie'||kind==='slice'){
      g=kind==='pie'?sector(Math.PI*.40,Math.PI*2.15,key):sector(Math.PI*.15,Math.PI*.40,key);
    }else{
      if(kind==='box')g=new T.BoxGeometry();
      if(kind==='face')g=new T.PlaneGeometry();
      if(kind==='disk')g=new T.CylinderGeometry(.5,.5,1,28);
      if(kind==='cup')g=new T.CylinderGeometry(.5,.355,1,24,1,true);
      if(kind==='fruit')g=new T.SphereGeometry(.5,10,6);
      if(key){
        const [x,y,w,h]=cells[key],uv=g.attributes.uv;
        for(let i=0;i<uv.count;i++)uv.setXY(i,(x+2+uv.getX(i)*(w-4))/1024,1-(y+2+(1-uv.getY(i))*(h-4))/1024);
      }
    }
    cache.set(tag,g);return g;
  }
  return function drawFoodCounter(id,point,w,base,windows){
    if(id!==343&&id!==355)return false;
    const citrus=id===343;
    for(const [index,[lo,hi]] of windows.entries()){
      const width=(hi-lo)*w;
      if(width<.30)continue;
      // Every serving bay follows the selected public face, including Julius.
      const anchor=(u,d)=>point(lo+(hi-lo)*u,d);
      const origin=anchor(0,0),end=anchor(1,0);
      const yaw=-Math.atan2(end[1]-origin[1],end[0]-origin[0]);
      const orientation=new T.Quaternion().setFromAxisAngle(up,yaw);
      // x is in metres along the counter, d is measured from its public edge.
      function place(kind,key,x,d,y,sx,sy,sz,turn=0,horizontal=false){
        const rotation=orientation.clone();
        if(turn)rotation.multiply(new T.Quaternion().setFromAxisAngle(up,turn));
        if(horizontal)rotation.multiply(flat);
        add(geometry(kind,key),key?print:metal,at(anchor(.5+x/width,d),base+y),rotation,new T.Vector3(sx,sy,sz));
      }
      const block=(key,x,d,y,sx,sy,sz)=>place('box',key,x,d,y,sx,sy,sz);
      const face=(key,x,d,y,sx,sy)=>place('face',key,x,d,y,sx,sy,1);
      const disc=(key,x,d,y,diam,h)=>place('disk',key,x,d,y,diam,h,diam);
      const paper=(key,x,d,y,sx,sz,turn=0)=>place('face',key,x,d,y,sx,sz,1,turn,true);
      const inset=.035,span=width-2*inset;
      block(citrus?'ceramic':'walnut',0,-.735,1.62,span,3.22,.070);
      const bays=citrus?7:1;
      for(let j=0;j<bays;j++)face(citrus?'citrusTile':'pizzaTile',(j+.5-bays/2)*span/bays,-.696,1.97,span/bays,1.96);
      block(citrus?'orange':'walnut',0,-.405,.493,span,.965,.590);
      const fronts=citrus?4:1;
      for(let j=0;j<fronts;j++)face(citrus?'citrusFront':'pizzaFront',(j+.5-fronts/2)*span/fronts,-.107,.59,span/fronts-.023,citrus?.48:.37);
      block(null,0,-.397,.994,span+.014,.061,.663);
      block('paper',0,-.393,1.031,span+.017,.023,.650);
      if(citrus){
        // Two serving bays keep the full-size drinks clear of the central entry.
        const compact=span<4.6,fruitCenter=compact?Math.min(.90,span/2-.30):1.965;
        const cup=(x,d,height,turn=0,straw=true)=>{
          const diameter=height*.62;
          place('cup','cup',x,d,1.043+height/2,diameter,height,diameter,turn);
          disc('paper',x,d,1.045+height,diameter*1.045,.015);
          disc('ceramic',x,d,1.055+height,diameter*.88,.008);
          if(straw){
            const length=height*.57;
            disc('red',x+.013,d,1.06+height+length/2,.009,length);
            disc('paper',x+.013,d,1.06+height+length*.63,.0094,.022);
          }
        };
        const menuW=Math.min(3.1,span*.55);
        block('dark',0,-.650,2.28,menuW+.064,1.02,.076);
        face('citrusMenu',0,-.609,2.28,menuW,.957);
        const blenders=compact?[-span*.40,-span*.22]:[-span*.355,-span*.265];
        for(const x of blenders){
          block('gasket',x,-.44,1.151,.37,.216,.36);
          block(null,x,-.452,1.255,.39,.044,.372);
          block('drink',x,-.477,1.483,.324,.406,.30);
          face('hopper',x,-.323,1.483,.320,.399);
          block('tangerine',x,-.458,1.685,.326,.035,.306);
          block('paper',x,-.47,1.724,.357,.055,.332);
          block('dark',x,-.47,1.766,.074,.032,.063);
          block(null,x,-.280,1.355,.050,.071,.124);
          block('dark',x,-.238,1.313,.045,.068,.037);
          block(null,x,-.280,1.075,.21,.026,.13);
        }
        const drinks=compact?
          [[-.74,-.165,.205,.18],[-.49,-.175,.229,-.19],[-.24,-.165,.18,.2],[.01,-.175,.226,-.16],[.26,-.165,.184,.33]]:
          [[-.66,-.22,.205,.18],[-.46,-.38,.229,-.19],[-.28,-.235,.18,.2],[.53,-.29,.226,-.16],[.77,-.36,.184,.33]];
        for(const args of drinks)cup(...args);
        // The rolled rims on each nested cup remain visible above its sleeve.
        const stacks=compact?[[.20,-.45,7],[.41,-.43,5]]:[[1.12,-.45,7],[1.37,-.43,5]];
        for(const [x,d,n] of stacks){
          place('cup','cup',x,d,1.15,.149,.214,.149,-.38);
          for(let j=0;j<n;j++)disc('paper',x,d,1.254+j*.012,.15,.008);
        }
        for(const [x,d,dy] of [[1.84,-.43,0],[1.97,-.39,0],[2.09,-.44,0],[1.89,-.50,.076],[2.03,-.51,.08]]){
          place('fruit','tangerine',fruitCenter+x-1.965,d,1.13+dy,.137,.134,.139);
        }
        block('green',fruitCenter,-.452,1.07,.57,.054,.30);
      }else{
        const large=width>.96,openEdge=index===0?1:-1;
        if(large){
          if(index===0){
            const menuW=span-.055;
            block('dark',0,-.649,2.14,menuW+.018,.683,.078);
            face('pizzaMenu',0,-.608,2.14,menuW,.657);
          }else{
            face('oven',0,-.691,1.89,Math.min(.87,span-.04),.48);
          }
        }else{
          face(index===0?'tinyMenu':'oven',0,-.690,1.89,span-.035,.34);
        }
        const pieX=large?-.21*openEdge:0,d=-.395;
        const diameter=large?.49:.429;
        disc(null,pieX,d,1.052,diameter+.048,.020);
        disc('gasket',pieX,d,1.065,diameter+.025,.008);
        disc(null,pieX,d,1.072,diameter+.013,.009);
        const art=index===0?'pepperoni':'cheese',radius=diameter*.472;
        place('pie',art,pieX,d,1.096,radius,.039,radius,.35);
        if(large){
          const x=.25*openEdge;
          block('red',x,-.4,1.06,.389,.032,.396);
          paper('liner',x,-.4,1.078,.366,.369,-.045);
          place('slice',art,x-.052,-.465,1.10,radius*.98,.038,radius*.98,-.40);
          paper('ticket',x+.075,-.252,1.08,.077,.151,.10);
        } else {
          // A pamphlet-sized pick-up check rests on the front lip.
          paper('ticket',-.15*openEdge,-.164,1.045,.076,.145,.10);
        }
      }
    }
    return true;
  };
}
