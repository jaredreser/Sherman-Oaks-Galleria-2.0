// Programs are specific to this theater and Friday. Only transcribed showtimes are selectable.
export const fridayPrograms=[
 {date:'Friday, December 5, 1980',short:'DEC 5, 1980',films:[
  {name:'Flash Gordon',times:['12:30 pm','3:00 pm','5:30 pm','8:00 pm','10:15 pm']}],
  note:'Opening day. Pacific Four opened its first screen with Flash Gordon. The opening advertisement lists five performances.',
  source:'https://losangelestheatres.blogspot.com/2023/12/sherman-oaks-galleria.html',credit:'Opening advertisement · Los Angeles Theatres'},
 {date:'Friday, December 19, 1980',short:'DEC 19, 1980',films:[
  {name:'Seems Like Old Times'},{name:'Raging Bull'},{name:'The Formula'},{name:'Flash Gordon'}],
  note:'All four screens were open. These films are documented for this Friday. Showtimes are unconfirmed, so the souvenir carries the date only.',
  source:'https://secure-images.rarenewspapers.com/ebayimgs/8.80.2026/image029.jpg',credit:'December 19 newspaper advertisement',history:'https://losangelestheatres.blogspot.com/2023/12/sherman-oaks-galleria.html'},
 {date:'Friday, April 30, 1982',short:'APR 30, 1982',films:[
  {name:'Partners',times:['12:30 pm','2:40 pm','4:50 pm','7:00 pm','9:15 pm','11:25 pm']}],
  note:'The opening advertisement for Partners lists six performances at the Galleria. Its last screening began at 11:25 pm.',
  source:'https://archive.org/details/ucladailybruin88losa/page/n328/mode/1up',credit:'UCLA Daily Bruin · April 30, page 17'},
 {date:'Friday, May 28, 1982',short:'MAY 28, 1982',films:[
  {name:'The Road Warrior',times:['1:00 pm','3:00 pm','5:00 pm','7:00 pm','9:00 pm','11:00 pm']}],
  note:'The Daily Bruin advertisement lists a performance every two hours at the Sherman Oaks Pacific 4, from 1 pm through 11 pm.',
  source:'https://archive.org/details/ucladailybruin88losa/page/n649/mode/1up',credit:'UCLA Daily Bruin · May 28, page 8'}
];
export const archiveViews={
 'photo-north-stairs':{finish:'brick',label:'North stairs, 1981',note:'Look at the split stair, the round pier and the stacked balcony edges. The viewpoint is aligned to these landmarks.',alt:'The 1981 north court, with a split staircase, rounded white balconies and a glass roof.'},
 'photo-elevator-court':{finish:'photo',label:'Elevator court after renovation',note:'Use the elevator base and the Casual Corner sign upstairs to compare the views. The modeled escalators rise in the opposite direction from this angle.',alt:'The renovated elevator court, showing the steel lift tower, pale tile and Casual Corner above.'}
};
export function createVisits($,setShowboards){
 const dates=$('program-date'),films=$('program-film'),times=$('showtimes'),ticket=$('ticket');
 const fillSelect=(select,items)=>select.replaceChildren(...items.map(text=>{const opt=document.createElement('option');opt.textContent=text;return opt}));
 fillSelect(dates,fridayPrograms.map(p=>p.date));
 function program(){return fridayPrograms[dates.selectedIndex]}
 function film(){return program().films[films.selectedIndex]}
 function issue(time){
  $('ticket-film').textContent=film().name;$('ticket-date').textContent=program().date;
  $('ticket-time').textContent=time||'Date only';ticket.hidden=false;$('save-ticket').hidden=false;
  for(const b of times.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.time===(time||'')));
 }
 $('save-ticket').onclick=()=>{
  const card=document.createElement('canvas');card.width=880;card.height=300;
  const g=card.getContext('2d');g.fillStyle='#ecd19e';g.fillRect(0,0,880,300);
  g.strokeStyle='#8c6950';g.lineWidth=3;g.strokeRect(10,10,860,280);
  g.setLineDash([8,7]);g.beginPath();g.moveTo(645,10);g.lineTo(645,290);g.stroke();
  const ink=(text,x,y,font,width)=>{g.fillStyle='#5b2c25';g.font=font;g.fillText(text,x,y,width)};
  ink('PACIFIC THEATRES  ·  SHERMAN OAKS GALLERIA',38,66,'bold 21px Arial',580);
  ink(film().name,38,159,'bold 55px Georgia',577);
  ink(program().date,38,232,'27px Georgia',575);
  g.textAlign='center';ink('ADMIT ONE',755,74,'bold 23px Arial',190);
  ink($('ticket-time').textContent,755,162,'bold 32px Georgia',182);ink('SOUVENIR',755,232,'19px Arial',183);
  const a=document.createElement('a');a.href=card.toDataURL('image/png');a.download='Pacific-Four-'+film().name.replace(/[^a-z0-9]+/gi,'-')+'.png';a.click();
 };
 function chooseFilm(){
  const p=program(),f=film();ticket.hidden=true;$('save-ticket').hidden=true;times.replaceChildren();
  $('showtimes-label').textContent=f.times?'Choose a performance':'Souvenir admission';
  for(const t of f.times||['']){
   const b=document.createElement('button');b.textContent=t||'Issue dated ticket';b.dataset.time=t;
   b.setAttribute('aria-pressed','false');b.onclick=()=>issue(t);times.append(b);
  }
  setShowboards(p,f);
 }
 function chooseDate(){
  const p=program();fillSelect(films,p.films.map(f=>f.name));$('program-note').textContent=p.note;
  const link=$('program-source');link.href=p.source;link.textContent=p.credit;
  const history=$('program-history');history.hidden=!p.history;if(p.history)history.href=p.history;
  chooseFilm();
 }
 dates.onchange=chooseDate;films.onchange=chooseFilm;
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
  cinema(){if(!films.options.length)chooseDate();else setShowboards(program(),film())},
  reset(){pinned=false;pressing=false;showPhoto()},
  photo(id){
   const v=archiveViews[id],assets=$(id+'-files').dataset;
   $('model-photo').src=assets.model;$('model-photo').alt='Reconstructed view of '+v.label;
   $('archive-photo').src=assets.archive;$('archive-photo').alt=v.alt;$('photo-note').textContent=v.note;
   pinned=false;pressing=false;showPhoto();
  }
 };
}
