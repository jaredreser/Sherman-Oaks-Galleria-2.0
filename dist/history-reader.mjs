import {galleriaHistory} from './galleria-history.mjs';

// The long-form history is ordinary text, created only when a visitor opens it.
// Chapter jumps stay inside the reader so the walking-view bookmark is preserved.
const rendered=new WeakSet();

export function renderHistory(container){
 if(rendered.has(container))return;
 const doc=container.ownerDocument;
 const make=(tag,className,text)=>{
  const node=doc.createElement(tag);
  if(className)node.className=className;
  if(text!==undefined)node.textContent=text;
  return node;
 };
 const sourceMap=new Map(galleriaHistory.sources.map((source,index)=>[source.id,{...source,number:index+1}]));
 function citations(parent,ids=[]){
  const references=[...new Set(ids)].map(id=>sourceMap.get(id)).filter(Boolean);
  if(!references.length)return;
  const group=make('span','history-citations');
  group.setAttribute('aria-label','Sources');
  for(const source of references){
   const link=make('a','history-citation','['+source.number+']');
   link.href=source.url;link.target='_blank';link.rel='noopener noreferrer';
   link.setAttribute('aria-label','Source '+source.number+': '+source.label+' (opens in a new tab)');
   link.title=source.label;group.append(link);
  }
  parent.append(doc.createTextNode(' '),group);
 }
 function jump(target){
  const dialog=container.closest('dialog');
  if(dialog){
   const header=dialog.querySelector('.panel-head');
   const top=target.getBoundingClientRect().top-dialog.getBoundingClientRect().top+dialog.scrollTop-(header?.offsetHeight||0)-30;
   dialog.scrollTo({top:Math.max(0,top),behavior:'auto'});
  }else target.scrollIntoView({block:'start',behavior:'auto'});
  target.focus({preventScroll:true});
 }
 const article=make('article','history-article');article.setAttribute('aria-labelledby','history-article-title');
 const header=make('header','history-introduction');
 const title=make('h3','history-title',galleriaHistory.title);title.id='history-article-title';title.tabIndex=-1;
 header.append(make('p','history-reading-time',galleriaHistory.readingTime),title,
  make('p','history-deck',galleriaHistory.subtitle));
 article.append(header);

 const contents=make('nav','history-contents');contents.setAttribute('aria-label','History chapters');
 const disclosure=make('details'),contentsHeading=make('summary','','Explore the story');contentsHeading.id='history-contents-title';
 disclosure.append(contentsHeading);contents.append(disclosure);
 const contentsList=make('div','history-chapter-links');disclosure.append(contentsList);article.append(contents);
 const addJump=(label,target)=>{
  const button=make('button','history-jump',label);button.type='button';button.onclick=()=>{disclosure.open=false;jump(target)};contentsList.append(button);
 };

 const timelineSection=make('section','history-timeline-section');
 const timelineTitle=make('h4','history-section-title','At a glance');timelineTitle.id='history-timeline-title';timelineTitle.tabIndex=-1;
 timelineSection.setAttribute('aria-labelledby',timelineTitle.id);timelineSection.append(timelineTitle);
 const timeline=make('dl','history-timeline');timeline.id='galleria-timeline';
 for(const event of galleriaHistory.timeline){
  const date=make('dt','',event.date),description=make('dd','',event.text);
  citations(description,event.sources);timeline.append(date,description);
 }
 timelineSection.append(timeline);article.append(timelineSection);addJump('Timeline',timelineTitle);

 for(const chapter of galleriaHistory.sections){
  const section=make('section','history-chapter');
  const heading=make('h4','history-section-title',chapter.title);heading.id='history-chapter-'+chapter.id;heading.tabIndex=-1;
  section.setAttribute('aria-labelledby',heading.id);section.append(heading);
  for(const paragraph of chapter.paragraphs){
   const body=make('p','',paragraph.text);citations(body,paragraph.sources);section.append(body);
  }
  article.append(section);addJump(chapter.title,heading);
 }

 const sources=make('section','history-source-section');
 const sourcesTitle=make('h4','history-section-title','Sources and further reading');sourcesTitle.id='history-source-title';sourcesTitle.tabIndex=-1;
 sources.setAttribute('aria-labelledby',sourcesTitle.id);sources.append(sourcesTitle,
  make('p','history-source-intro','The numbered links throughout this history open the original sources in a new tab.'));
 const sourceList=make('ol','history-source-list');
 for(const source of galleriaHistory.sources){
  const item=make('li');item.id='history-source-'+source.id;
  const link=make('a','',source.label);link.href=source.url;link.target='_blank';link.rel='noopener noreferrer';
  item.append(link);if(source.note)item.append(make('p','history-source-note',source.note));sourceList.append(item);
 }
 sources.append(sourceList);article.append(sources);addJump('Sources',sourcesTitle);
 const back=make('button','history-back-top','Back to the beginning');back.type='button';
 back.onclick=()=>{
  const dialog=container.closest('dialog');
  if(dialog)dialog.scrollTo({top:0,behavior:'auto'});else title.scrollIntoView({block:'start',behavior:'auto'});
  title.focus({preventScroll:true});
 };
 article.append(back);container.replaceChildren(article);rendered.add(container);
}
