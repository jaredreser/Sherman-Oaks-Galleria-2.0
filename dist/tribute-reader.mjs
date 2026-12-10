import {valleyTributes} from './valley-tributes.mjs';

const eraLabels={brick:'1980s',photo:'1990s',modern:'2000s',wilderness:'1880s'};
export function createTributeReader($,progress,open,onRead=()=>{}){
 const guide=$('tribute-list'),button=$('tribute-action');
 let near=null,selected=null;
 function show(t){selected=t;open('tribute');onRead(t)}
 function updatePrompt(t,inVehicle){
  near=t;button.hidden=!t;
  if(!t)return;
  const key=inVehicle?'I':'Space',label='Read about '+t.title+' · '+key;
  if(button.textContent!==label){
   button.textContent=label;button.setAttribute('aria-keyshortcuts',inVehicle?'I':'Space I');
  }
 }
 function openNearby(){if(near)show(near)}
 function renderGuide(){
  const found=valleyTributes.filter(t=>progress.has('eggs',t.discovery)).length;
  $('tribute-count').textContent=found+' of '+valleyTributes.length+' found';
  guide.replaceChildren(...valleyTributes.map(t=>{
   const row=document.createElement('li'),seen=progress.has('eggs',t.discovery);
   const text=document.createElement(seen?'button':'span');
   if(seen){text.type='button';text.textContent=t.title;text.onclick=()=>show(t)}
   else text.textContent=t.clue;
   const era=document.createElement('small');era.textContent=t.eras.map(id=>eraLabels[id]).join(' · ');
   row.append(text,era);return row;
  }));
 }
 $('tribute-guide').addEventListener('toggle',()=>{if($('tribute-guide').open)renderGuide()});
 function renderCard(){
  $('panel-title').textContent=selected.title;
  $('panel-kicker').textContent=selected.connection;
  $('tribute-story').textContent=selected.body;
  const link=$('tribute-source');link.href=selected.source.url;link.textContent=selected.source.label;
  const extras=$('tribute-extra-sources');
  if(extras)extras.replaceChildren(...(selected.sources||[]).slice(1).map(source=>{
   const a=extras.ownerDocument.createElement('a');a.href=source.url;a.textContent=source.label;
   a.target='_blank';a.rel='noopener noreferrer';return a;
  }));
 }
 return {updatePrompt,renderGuide,renderCard,openNearby,near:()=>near};
}
