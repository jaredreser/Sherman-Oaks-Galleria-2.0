import {gridMetres} from './district-plan.mjs';
import {deloreanStop} from './delorean.mjs';
import {shoppingStops,shoppingSolids} from './film-shopping.mjs';
import {phoneStops,phoneSolids} from './film-phones.mjs';
import {curioStops,curioSolids} from './film-curios.mjs';
import {reflectionStops,reflectionSolids} from './film-reflections.mjs';
import {tempestStop,tempestSolids} from './film-tempest.mjs';
import {protectorStop} from './protector-display.mjs';

export const publicPhones=phoneStops.find(p=>!p.film);
const commando=phoneStops.filter(p=>p.film);
export const movieStops=[
 ...commando,...shoppingStops,...curioStops,
 {...deloreanStop,film:'Back to the Future',where:'Ventura curb · Galleria'},
 ...reflectionStops,{...tempestStop,film:'Night of the Comet',where:'Pacific Four lobby'},
 {...protectorStop,name:'Protector 101',film:'Chopping Mall',where:'Incredible Machine'}
];
export const movieById=new Map(movieStops.map(p=>[p.id,p]));
const footprints=[...phoneSolids,...shoppingSolids,...curioSolids,...reflectionSolids,...tempestSolids].map(item=>({
 ...item,cos:Math.cos(item.yaw||0),sin:Math.sin(item.yaw||0),reach:(Math.hypot(item.w,item.d)/2+.18)/gridMetres
}));
export function filmObstacle(x,z,y,finish){
 for(const s of footprints){
  if(Math.abs(y-s.y)>.35||(s.finish&&s.finish!==finish))continue;
  const dx=x-s.p[0],dz=z-s.p[1];
  if(Math.abs(dx)>s.reach||Math.abs(dz)>s.reach)continue;
  if(Math.abs((dx*s.cos-dz*s.sin)*gridMetres)<s.w/2+.10&&
     Math.abs((dz*s.cos+dx*s.sin)*gridMetres)<s.d/2+.10)return true;
 }
 return false;
}

export function fillMovieDirectory(list,go){
 list.replaceChildren();
 for(const title of new Set(movieStops.map(p=>p.film))){
  const section=document.createElement('section'),heading=document.createElement('h3');
  heading.textContent=title;section.append(heading);
  if(['Back to the Future','Terminator 2','Night of the Comet'].includes(title)){
   const tag=document.createElement('small');tag.textContent='Crossover tribute';heading.append(tag);
  }
  for(const p of movieStops.filter(p=>p.film===title)){
   const button=document.createElement('button'),where=document.createElement('small');
   button.type='button';where.textContent=p.where+(p.finish==='photo'?' · 1990s':p.finish==='brick'?' · 1980s':'');
   button.append(document.createTextNode(p.name),where);button.onclick=()=>go(p);section.append(button);
  }
  list.append(section);
 }
}
