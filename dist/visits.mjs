import {cinemaPrograms,drawCinemaPoster} from './cinema-programs.mjs';
import {cinemaPosterFor,onCinemaPosterReady} from './cinema-poster-art.mjs';

export const archiveViews={
 'photo-north-stairs':{finish:'brick',label:'North stairs, 1981',note:'Look at the split stair, the round pier and the stacked balcony edges. The viewpoint is aligned to these landmarks.',alt:'The 1981 north court, with a split staircase, rounded white balconies and a glass roof.'},
 'photo-elevator-court':{finish:'photo',label:'Elevator court after renovation',note:'Use the elevator base and the Casual Corner sign upstairs to compare the views. The modeled escalators rise in the opposite direction from this angle.',alt:'The renovated elevator court, showing the steel lift tower, pale tile and Casual Corner above.'}
};
export function createVisits($,setShowboards){
 const films=$('program-film'),times=$('showtimes'),ticket=$('ticket'),poster=$('program-poster');
 let program=null;
 const film=()=>program.films[films.selectedIndex];
 function issue(time){
  const selected=film();
  $('ticket-film').textContent=selected.name;
  $('ticket-date').textContent=program.era+' retrospective · Screen '+selected.screen+' · Simulated showing';
  $('ticket-time').textContent=time;ticket.hidden=false;$('save-ticket').hidden=false;
  for(const button of times.querySelectorAll('button'))button.setAttribute('aria-pressed',String(button.dataset.time===time));
 }
 $('save-ticket').onclick=()=>{
  const selected=film(),card=document.createElement('canvas');card.width=880;card.height=300;
  const g=card.getContext('2d');g.fillStyle='#ecd19e';g.fillRect(0,0,880,300);
  g.strokeStyle='#8c6950';g.lineWidth=3;g.strokeRect(10,10,860,280);
  g.setLineDash([8,7]);g.beginPath();g.moveTo(645,10);g.lineTo(645,290);g.stroke();
  function ink(text,x,y,size,font,width){
   do{g.font='bold '+size+'px '+font}while(g.measureText(text).width>width && --size>10);
   g.fillStyle='#5b2c25';g.fillText(text,x,y);
  }
  ink('PACIFIC THEATRES  ·  SHERMAN OAKS GALLERIA',38,58,20,'sans-serif',580);
  ink(selected.name,38,143,51,'Georgia, serif',577);
  ink(program.era+' retrospective  ·  Screen '+selected.screen,38,206,25,'Georgia, serif',575);
  ink('SIMULATED SHOWING',38,251,17,'sans-serif',575);
  g.textAlign='center';ink('ADMIT ONE',755,74,23,'sans-serif',190);
  ink($('ticket-time').textContent,755,162,32,'Georgia, serif',182);ink('SOUVENIR',755,232,19,'sans-serif',183);
  const a=document.createElement('a');a.href=card.toDataURL('image/png');a.download='Pacific-Four-'+selected.id+'.png';a.click();
 };
 function paintPoster(){
  const selected=film();
  drawCinemaPoster(poster.getContext('2d'),poster.width,poster.height,selected);
  poster.setAttribute('aria-label',(cinemaPosterFor(selected)?'Original theatrical poster':'Illustrated feature poster')+' for '+selected.name+' ('+selected.year+')');
 }
 function chooseFilm(){
  const selected=film();
  ticket.hidden=true;$('save-ticket').hidden=true;
  $('program-film-note').textContent=selected.blurb;
  $('showtimes-label').textContent='Simulated showtimes · Screen '+selected.screen;
  paintPoster();
  times.replaceChildren(...selected.times.map(time=>{
   const button=document.createElement('button');button.type='button';button.textContent=time;button.dataset.time=time;
   button.setAttribute('aria-pressed','false');button.onclick=()=>issue(time);return button;
  }));
  setShowboards(program,selected);
 }
 function setFinish(finish){
  const next=cinemaPrograms[finish];
  if(!next)return;
  if(program===next){setShowboards(program,film());return}
  program=next;
  $('program-note').textContent=program.era+' retrospective';
  films.replaceChildren(...program.films.map(f=>{
   const opt=document.createElement('option');opt.textContent=f.name+' ('+f.year+')';opt.value=f.id;return opt;
  }));
  films.selectedIndex=0;chooseFilm();
 }
 films.onchange=chooseFilm;
 // Refresh only the art when loading finishes, preserving an issued ticket,
 // selected time and whichever film the player chose while the image loaded.
 onCinemaPosterReady(()=>{if(program)paintPoster()});
 let pinned=false,pressing=false;
 const hold=$('photo-hold'),pin=$('photo-toggle');
 function showPhoto(){
  const show=pinned||pressing;
  $('archive-photo').hidden=!show;$('model-photo').style.visibility=show?'hidden':'visible';
  $('photo-state').textContent=show?'Archival photograph':'Reconstruction';
  pin.setAttribute('aria-pressed',String(pinned));pin.textContent=pinned?'Show reconstruction':'Keep photograph open';
 }
 function released(){pressing=false;showPhoto()}
 hold.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();hold.focus();hold.setPointerCapture(e.pointerId);pressing=true;showPhoto()};
 hold.onpointerup=released;hold.onpointercancel=released;hold.onlostpointercapture=released;hold.onblur=released;
 hold.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();pressing=true;showPhoto()}};
 hold.onkeyup=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();released()}};
 pin.onclick=()=>{pinned=!pinned;showPhoto()};
 window.addEventListener('blur',released);
 return {
  setFinish,
  cinema(){if(!program)setFinish('photo')},
  reset(){pinned=false;pressing=false;showPhoto()},
  photo(id){
   const v=archiveViews[id],assets=$(id+'-files').dataset;
   $('model-photo').src=assets.model;$('model-photo').alt='Reconstructed view of '+v.label;
   $('archive-photo').src=assets.archive;$('archive-photo').alt=v.alt;$('photo-note').textContent=v.note;
   pinned=false;pressing=false;showPhoto();
  }
 };
}
