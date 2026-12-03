/* Name medallions are an optional part of Holidays, never a separate app. */
(function(root){
 const curated={
 Svatoslav:{lead:'Slovanské jméno',text:'Svatoslav je mužské křestní jméno slovanského původu. Vykládá se jako „silou silný“. Další variantou je Světoslav; ženským protějškem je Svatoslava.',extra:'V českém kalendáři má svátek 3. prosince.',url:'https://cs.wikipedia.org/wiki/Svatoslav_(jméno)',title:'Wikipedie – Svatoslav (jméno)'},
 Svatoslava:{lead:'Slovanské jméno',text:'Svatoslava je ženským protějškem slovanského jména Svatoslav. Obě podoby mají v českém kalendáři svátek 3. prosince.',extra:'',url:'https://cs.wikipedia.org/wiki/Svatoslav_(jméno)',title:'Wikipedie – Svatoslav (jméno)',fixed:true,sharedWith:'Svatoslav'},
 Xenie:{lead:'Jméno řeckého původu',text:'Xenie je ženské křestní jméno řeckého původu. Jeho význam se vykládá jako „pohostinná“ nebo „milující hosty“. V českém kalendáři připadá svátek na 27. listopadu.',extra:'Domácí podoby jsou například Xeňa, Xena, Xenka, Xený a Xenuše. V jiných jazycích se používají i podoby Xénia, Ksenia, Oksana či Xenia.',url:'https://cs.wikipedia.org/wiki/Xenie_(jméno)',title:'Wikipedie – Xenie'},
 Jan:{lead:'Krátké jméno s dlouhou historií',text:'Jan pochází z hebrejského jména Jóchanán. Jeho význam se obvykle překládá jako „Hospodin je milostivý“.',extra:'Domácí podoby: Honza, Honzík, Jenda a Jeník.',url:'https://cs.wiktionary.org/wiki/Jan',title:'Wikislovník – Jan'},
 Hubert:{lead:'Jméno spojené s bystrou myslí',text:'Hubert má germánské kořeny. Původní podoba Hugberaht spojuje výrazy pro mysl a jas či zářivost. Význam se proto vykládá jako člověk jasné mysli nebo duchaplný.',extra:'Ve světě: italsky Uberto, španělsky Huberto.',url:'https://cs.wikipedia.org/wiki/Hubert',title:'Wikipedie – Hubert'},
 Tereza:{lead:'Jméno s více výklady původu',text:'Tereza je jméno řeckého původu, jeho přesný význam však není jednoznačný. Jeden z výkladů ho spojuje se sklizní, jiný s létem.',extra:'Další podoby: Terezie, Teresa a Theresa.',url:'https://cs.wikipedia.org/wiki/Tereza',title:'Wikipedie – Tereza'}
 };

 const eventArticles={
 '01-01':'Nový rok','01-16':'Jan Palach','01-27':'Mezinárodní den památky obětí holokaustu',
 '03-08':'Mezinárodní den žen','03-28':'Den učitelů','04-22':'Den Země','05-01':'Svátek práce',
 '05-08':'Den vítězství','06-01':'Mezinárodní den dětí','07-05':'Cyril a Metoděj','07-06':'Jan Hus',
 '08-21':'Invaze vojsk Varšavské smlouvy do Československa','09-28':'Den české státnosti','10-28':'Den vzniku samostatného československého státu',
 '11-02':'Dušičky','11-11':'Den válečných veteránů','11-17':'Den boje za svobodu a demokracii a Mezinárodní den studentstva',
 '12-24':'Štědrý den','12-25':'Narození Páně','12-26':'Svatý Štěpán'
 };
 function eventProfile(day,events,options={}){
  const monthDay=day.slice(5),joined=events.map(e=>e.name).join(' ');
  if(options.holidays!==false){
   if(/^12-2[456]$/.test(monthDay))return {lead:events[0]?.name||'Vánoce',text:monthDay==='12-24'?'Štědrý den je v českém prostředí spojený se slavnostní večeří, vánočním stromkem a nadělováním dárků. V křesťanské tradici předchází oslavě narození Ježíše Krista.':monthDay==='12-25'?'První svátek vánoční připomíná v křesťanské tradici narození Ježíše Krista. Vánoce jsou zároveň časem rodinných setkání, koled a vánočních zvyků.':'Druhý svátek vánoční je spojený se svatým Štěpánem. K vánočnímu období patří koledování, návštěvy blízkých a společné rodinné chvíle.',extra:'',url:'https://cs.wikipedia.org/wiki/Vánoce',title:'Wikipedie – Vánoce'};
   const [y,m,d]=day.split('-').map(Number),a=y%19,b=Math.floor(y/100),c=y%100,h=(19*a+b-Math.floor(b/4)-Math.floor((b-Math.floor((b+8)/25)+1)/3)+15)%30,l=(32+2*(b%4)+2*Math.floor(c/4)-h-c%4)%7,q=Math.floor((a+11*h+22*l)/451),em=Math.floor((h+l-7*q+114)/31),ed=(h+l-7*q+114)%31+1;
   const delta=Math.round((Date.UTC(y,m-1,d)-Date.UTC(y,em-1,ed))/86400000);
   if([-2,0,1].includes(delta)||/velikono|veľkono|velký pátek|veľký piatok/i.test(joined))return {lead:events[0]?.name||'Velikonoční neděle',text:delta===-2?'Velký pátek připomíná v křesťanské tradici ukřižování a smrt Ježíše Krista. Je součástí velikonočního období, které vrcholí oslavou jeho zmrtvýchvstání.':delta===1?'Velikonoční pondělí je v českém prostředí spojené s pomlázkou, koledováním a zdobenými vejci. Tyto lidové zvyky doprovázejí křesťanskou oslavu zmrtvýchvstání Ježíše Krista.':'Velikonoce jsou nejvýznamnějšími křesťanskými svátky a připomínají zmrtvýchvstání Ježíše Krista. Jejich datum je pohyblivé; v lidových tradicích je provázejí vejce a další symboly jara.',extra:'',url:'https://cs.wikipedia.org/wiki/Velikonoce',title:'Wikipedie – Velikonoce'};
  }
  return null;
 }
 const controllers=new Set();const pending=new Map();let sequence=0,currentKey='',current=null,box,controls,queued=false,pageIndex=0;
 function normalize(s){return String(s).normalize('NFC').trim();}
 function names(value){return [...new Set(String(value||'').split(/[,;/•]|\s+a\s+/u).map(normalize).filter(n=>/^[\p{L} -]{2,40}$/u.test(n)))];}
 function shorten(text,max){if(text.length<=max)return text;const part=text.slice(0,max),end=part.lastIndexOf(' ');return part.slice(0,end>0?end:max).replace(/[,;:]$/,'')+'…';}
 function clean(text){return text.replace(/\[[^\]]*\]/g,'').replace(/\s+/g,' ').trim();}
 function sourceCopy(paragraphs,max=2400){
  const parts=paragraphs.map(clean).filter(text=>text.length>30&&!/následující tabulka|četnost jména|statistik[ay] jména|graf (ukazuje|zobrazuje)/iu.test(text)),result=[];
  for(const part of parts){
   const remaining=max-result.join(' ').length;
   if(remaining<80)break;
   result.push(part.length<=remaining?part:shorten(part,remaining));
   if(part.length>remaining)break;
  }
  return result.join(' ');
 }
 function extract(html,kind){
  const doc=new DOMParser().parseFromString(html,'text/html');
  doc.querySelectorAll('sup,table,.mw-editsection,.navbox,.reference').forEach(e=>e.remove());
  if(kind==='wiktionary'){
   const headings=[...doc.querySelectorAll('h2,h3,h4,h5')];let czech=false;
   for(const heading of headings){
    if(heading.tagName==='H2')czech=/^čeština$/i.test(clean(heading.textContent));
    if(!czech||!/^etymologie$/i.test(clean(heading.textContent)))continue;
    const parent=heading.parentElement.matches('.mw-heading')?heading.parentElement:heading;
    let n=parent.nextElementSibling,parts=[];
    while(n&&!n.matches('h2,h3,h4,h5,.mw-heading')){if(n.matches('p'))parts.push(clean(n.textContent));n=n.nextElementSibling;}
    const text=sourceCopy(parts,2200);if(text.length>30)return text;
   }
   // Some name entries omit etymology but still give a definition and familiar forms.
   let definition='',variants='';czech=false;
   for(const heading of headings){
    if(heading.tagName==='H2')czech=/^čeština$/i.test(clean(heading.textContent));
    if(!czech)continue;
    const section=clean(heading.textContent).toLowerCase();
    if(section!=='význam'&&section!=='synonyma')continue;
    const parent=heading.parentElement.matches('.mw-heading')?heading.parentElement:heading;
    let next=parent.nextElementSibling;
    while(next&&!next.matches('h2,h3,h4,h5,.mw-heading')){
     if(next.matches('ol,ul')){
      const items=[...next.querySelectorAll(':scope > li')].map(item=>clean(item.textContent)).filter(Boolean);
      if(section==='význam'&&!definition)definition=items[0]||'';
      if(section==='synonyma'&&!variants)variants=items[0]||'';
     }
     next=next.nextElementSibling;
    }
   }
   if(/křestní jméno/i.test(definition))return ['Jde o '+definition.replace(/^([Žž]enské|[Mm]užské)/u,match=>match.toLowerCase())+'.',variants?'Domácí podoby: '+variants.replace(/\([^)]*\)/g,'').replace(/\s+/g,' ').replace(/^,\s*|,\s*$/g,'').trim()+'.':''].filter(Boolean).join(' ');
  }else{
   const paragraphs=[...doc.querySelectorAll('.mw-parser-output > p,.mw-parser-output > section > p')].map(p=>p.textContent);
   const first=paragraphs.findIndex(t=>/\bjméno\b/iu.test(t)&&/původ|odvoz|pocház|význam/iu.test(t));
   return first<0?'':sourceCopy(paragraphs.slice(first,first+4),2200);
  }
  return '';
 }
 async function request(name,kind){
  const host=kind==='wiktionary'?'cs.wiktionary.org':'cs.wikipedia.org';
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),6000);controllers.add(controller);
  try{
   const url=new URL('https://'+host+'/w/api.php');url.search=new URLSearchParams({action:'parse',page:name,prop:'text|revid',format:'json',origin:'*',redirects:'1',disableeditsection:'1'});
   const response=await fetch(url,{signal:controller.signal});if(!response.ok)return null;
   const data=await response.json();if(!data.parse?.text?.['*'])return null;
   const text=kind==='event'?extractEvent(data.parse.text['*']):extract(data.parse.text['*'],kind);if(!text)return null;
   return {lead:text.startsWith('Jde o ')?'O jménu':'Původ a význam jména',text,extra:'',url:'https://'+host+'/w/index.php?title='+encodeURIComponent(data.parse.title)+'&oldid='+data.parse.revid,title:(kind==='wiktionary'?'Wikislovník':'Wikipedie')+' – '+data.parse.title};
  }catch{return null;}finally{controllers.delete(controller);clearTimeout(timer);}
 }
 function extractEvent(html){const doc=new DOMParser().parseFromString(html,'text/html');doc.querySelectorAll('sup,table,.mw-editsection,.navbox,.reference,.hatnote').forEach(e=>e.remove());return sourceCopy([...doc.querySelectorAll('.mw-parser-output > p,.mw-parser-output > section > p')].map(e=>e.textContent).filter(t=>clean(t).length>70).slice(0,4),2400);}
 async function lookup(name,kind='name'){
  const lookupKey=kind+':'+name;
  if(pending.has(lookupKey))return pending.get(lookupKey);
  const task=(async()=>{
   if(kind==='name'){
    const editorial=await root.EduvizeEditorialCatalog?.name(name,currentCountry);
    if(editorial)return root.EduvizeEditorialCatalog.asProfile(editorial);
   }
   const key='eduvize-calendar-profile-v4:'+lookupKey;
   const fallback=kind==='name'?curated[name]:null;
   if(fallback?.fixed)return fallback;
   try{const saved=JSON.parse(localStorage.getItem(key)||'null');if(saved&&Date.now()-saved.time<30*86400000&&saved.data?.url?.startsWith('https://cs.')&&saved.data.text)return saved.data;}catch{}
   const article=fallback?.url?.includes('cs.wikipedia.org/wiki/')?decodeURIComponent(fallback.url.split('/wiki/')[1]):name;
   // A bare name can be a disambiguation page (Svatoslav) while its name
   // article lives under "(jméno)". Try that article before the bare title.
   const data=kind==='event'?await request(name,'event'):
    fallback?await request(article,'wikipedia')||fallback:
    await request(name+' (jméno)','wikipedia')||await request(name,'wikipedia')||await request(name,'wiktionary');
   const selected=fallback&&data&&data!==fallback&&data.text.length<([fallback.text,fallback.extra].filter(Boolean).join(' ').length+80)?fallback:data;
   if(selected&&selected!==fallback)try{localStorage.setItem(key,JSON.stringify({time:Date.now(),data:selected}));}catch{}
   return selected;
  })();pending.set(lookupKey,task);return task;
 }
 function node(tag,cls,text){const el=document.createElement(tag);el.className=cls;if(text)el.textContent=text;return el;}

 const isWeb=()=>root.EduvizeOutputModes?.mode?.()==='web';
 function updateHeader(activeProfile=null){
  const title=document.querySelector('.holiday-feature-title'),label=document.querySelector('.holiday-feature-label');
  const publicHoliday=currentEvents.some(e=>e.type==='public'&&e.day_off);
  if(title)title.textContent=activeProfile?.kind==='event'?activeProfile.lead:activeProfile?.kind==='name'?(current.length===1&&currentNames.length>1?currentNames.join(', '):activeProfile.lead.split(' · ')[0]):publicHoliday&&current[0]?.kind==='event'?current[0].lead:currentNames.length?currentNames.join(', '):current[0]?.lead||'';
  if(label){label.textContent=publicHoliday&&activeProfile?.kind==='event'?'':activeProfile?.kind==='event'?(currentCountry==='sk'?'Dnešná pripomienka':'Dnešní připomínka'):currentNames.length?(currentCountry==='sk'?'Dnes oslavuje':'Dnes slaví'):(currentCountry==='sk'?'Dnešná pripomienka':'Dnešní připomínka');label.hidden=!label.textContent;}
  root.EduvizeHolidayArt?.fit();
 }

 function showPage(index){
  if(!box||!current?.length)return;
  pageIndex=(index+current.length)%current.length;
  [...box.children].forEach((entry,i)=>{entry.hidden=i!==pageIndex;});
  if(controls){controls.hidden=current.length<2;controls.querySelector('span').textContent=(pageIndex+1)+' / '+current.length;}
  updateHeader(current[pageIndex]);
 }
 function ensureControls(host){
  if(controls)return;
  controls=node('nav','calendar-detail-controls');controls.setAttribute('aria-label','Další jména a svátky');
  const previous=node('button','','← Předchozí'),count=node('span','','1 / 1'),next=node('button','','Další →');
  previous.type=next.type='button';previous.addEventListener('click',()=>showPage(pageIndex-1));next.addEventListener('click',()=>showPage(pageIndex+1));
  controls.append(previous,count,next);controls.hidden=true;host.append(controls);
 }

 // Keep each description on one screen. Shrink only 15%, then shorten the copy.
 function fitDescription(copy,full,sentences){
  const setText=value=>{copy.textContent=value;root.EduvizeTypography?.apply(copy);};
  copy.style.removeProperty('font-size');
  setText(full);
  const base=parseFloat(getComputedStyle(copy).fontSize);
  const fits=()=>copy.scrollHeight<=copy.clientHeight+1&&copy.scrollWidth<=copy.clientWidth+1;
  if(fits())return full;
  const minimum=Math.min(base,Math.max(20,base*.85));
  copy.style.fontSize=minimum+'px';
  if(fits()){
   let low=minimum,high=base;
   for(let i=0;i<10;i++){const mid=(low+high)/2;copy.style.fontSize=mid+'px';if(fits())low=mid;else high=mid;}
   copy.style.fontSize=low+'px';
   return full;
  }
  if(sentences?.length){
   let count=0;
   for(let i=1;i<=sentences.length;i++){
    setText(sentences.slice(0,i).join(' '));
    if(!fits())break;
    count=i;
   }
   if(count){const selected=sentences.slice(0,count).join(' ');setText(selected);return selected;}
  }
  const words=full.trim().split(/\s+/u);
  let low=0,high=words.length;
  const excerpt=n=>{
   const selected=words.slice(0,n);
   while(selected.length&&(/^[\p{L}]$/u.test(selected.at(-1))||/^\d{1,2}\.$/u.test(selected.at(-1))))selected.pop();
   return selected.join(' ').replace(/[,;:]$/u,'')+'…';
  };
  while(low<high){const mid=Math.ceil((low+high)/2);setText(excerpt(mid));if(fits())low=mid;else high=mid-1;}
  let result=excerpt(low);
  // Prefer a complete sentence when it uses most of the available space.
  const sentence=words.slice(0,low).join(' ').match(/^([\s\S]*[.!?])\s/u)?.[1];
  if(sentence&&sentence.length>=result.length*.75)result=sentence;
  setText(result);
  return result;
 }

 function fit(){
  queued=false;if(!box||!current)return;
  const web=isWeb(),host=document.getElementById('upcoming');
  host.classList.remove('calendar-side-details','calendar-tile-details');
  document.body.classList.add('calendar-reading');root.EduvizeOutputHeader?.update();
  document.body.classList.toggle('calendar-reading-web',web);
  host.classList.remove('hidden');box.hidden=false;
  box.style.setProperty('--name-profile-count',String(web?current.length:1));
  document.body.classList.toggle('calendar-short-reading',box.getBoundingClientRect().height<120);
  const dayCards=[...document.querySelectorAll('#upcoming-grid>.upcoming-day')];
  dayCards.forEach(e=>e.hidden=false);
  const heading=host.querySelector('.section-heading'),grid=document.getElementById('upcoming-grid');
  heading.hidden=dayCards.length===0;grid.hidden=dayCards.length===0;
  host.classList.toggle('calendar-reading-only',dayCards.length===0);
  const text=heading.querySelector('h2');
  text.textContent=root.EduvizeCalendarCopy.daysHeading(dayCards.length,currentCountry);
  host.setAttribute('aria-label',dayCards.length?text.textContent:'O dnešním dni');
  document.getElementById('names-card').classList.add('hidden');
  document.getElementById('holiday-card').classList.add('hidden');
  updateHeader();
  ensureControls(host);controls.hidden=web||current.length<2;
  const featureTitle=document.querySelector('.holiday-feature-title')?.textContent.trim();
  if(!web)[...box.children].forEach(entry=>{entry.hidden=true;});
  [...box.children].forEach((entry,i)=>{
   entry.hidden=false;
   const copy=entry.querySelector('.name-profile-text'),profile=current[i];
   const cardTitle=entry.querySelector('.name-profile-heading');
   const subject=cardTitle.dataset.subject;
   const repeated=profile.kind==='event'&&!!featureTitle&&subject===featureTitle;
   cardTitle.textContent=repeated?(currentEvents.some(e=>e.type==='public'&&e.day_off)?(currentCountry==='sk'?'O sviatku':'O svátku'):(currentCountry==='sk'?'Význam dňa':'Význam dne')):cardTitle.dataset.heading;
   entry.setAttribute('aria-label',subject);
   const full=[profile.text,profile.extra].filter(Boolean).join(' ');
   copy.textContent=full;
   entry.classList.toggle('name-profile-short',!web&&entry.clientHeight<150);
   if(!web)fitDescription(copy,full,profile.sentences);else root.EduvizeTypography?.apply(copy);
   if(!web)entry.hidden=true;
  });
  if(!web)showPage(Math.min(pageIndex,current.length-1));
 }
 function schedule(){if(!queued){queued=true;requestAnimationFrame(fit);}}
 function draw(profiles){
  const host=document.getElementById('upcoming');
  if(!box){box=node('div','calendar-details');box.setAttribute('aria-label','Původ jména a význam dne');host.prepend(box);new ResizeObserver(schedule).observe(host);}
  current=profiles;box.replaceChildren();pageIndex=Math.min(pageIndex,profiles.length-1);
  for(const profile of profiles){
   const entry=node('section','name-profile'),copy=node('div','name-profile-copy');
   const [name,...description]=profile.lead.split(' · ');
   const heading=node('h3','name-profile-heading',profile.kind==='name'?(description.join(' · ')||(currentCountry==='sk'?'Pôvod a význam':'Původ a význam')):profile.lead),text=node('p','name-profile-text',profile.text);
   heading.dataset.subject=profile.kind==='name'?name:profile.lead;
   heading.dataset.heading=heading.textContent.trim();
   const footer=node('div','name-profile-footer'),source=node('div','name-profile-source');source.dataset.eduSourceDetails='';
   if(profile.originalCopy){
    source.append(document.createTextNode('Zdroje faktů: '));
    profile.sources.forEach((item,index)=>{
     if(index)source.append(document.createTextNode(' · '));
     const link=node('a','',item.title);link.href=item.url;link.target='_blank';link.rel='noopener noreferrer';source.append(link);
    });
   }else{
    source.append(document.createTextNode('Zpracováno podle '));
    const link=node('a','',profile.title);link.href=profile.url;link.target='_blank';link.rel='noopener noreferrer';
    const license=node('a','','CC BY-SA 4.0');license.href='https://creativecommons.org/licenses/by-sa/4.0/';license.target='_blank';license.rel='noopener noreferrer';
    source.append(link,document.createTextNode(' · upraveno · '),license);
   }
   footer.append(source);copy.append(heading,text,footer);
   const art=node('div','name-profile-art');art.setAttribute('aria-hidden','true');
   if(profile.kind==='event'&&root.EduvizeHolidayArt)art.innerHTML=root.EduvizeHolidayArt.svg(root.EduvizeHolidayArt.motif(currentDay,profile.lead,currentEvents)||18);
   else art.innerHTML='<svg viewBox="0 0 240 240" fill="none" stroke="currentColor" stroke-width="5" aria-hidden="true"><circle cx="120" cy="120" r="96" opacity=".12"/><rect x="53" y="102" width="134" height="88" rx="10"/><path d="M43 80h154v35H43zM120 80v110M120 80C62 80 69 25 99 42c14 8 21 38 21 38Zm0 0c58 0 51-55 21-38-14 8-21 38-21 38Z"/></svg>';
   entry.append(copy,art);box.append(entry);
  }
  schedule();
 }
 let currentCountry='cz',currentDay='',currentEvents=[],currentNames=[];
 async function present(value,enabled,day='',events=[],options={}){
  const host=document.getElementById('upcoming');
  currentCountry=options.country||'cz';currentDay=day;currentEvents=events;currentNames=names(value);
  const key=JSON.stringify([value,enabled,day,events.map(e=>e.name),options.country,options.holidays,options.significant]);
  if(key===currentKey){schedule();return;}currentKey=key;const ticket=++sequence;current=null;if(box)box.hidden=true;
  if(!enabled){document.body.classList.remove('calendar-reading','calendar-reading-web');return;}
  const profiles=[],event=eventProfile(day,events,options);
  const editorialEvents=events.length?(await root.EduvizeEditorialCatalog?.events(day,events,currentCountry)||[]):[];
  if(ticket!==sequence)return;
  if(editorialEvents.length){
   for(const item of editorialEvents)profiles.push({...root.EduvizeEditorialCatalog.asProfile(item),lead:item.matchName,kind:'event'});
   draw(profiles);
  }
  else if(event){profiles.push({...event,kind:'event'});draw(profiles);}
  else if(events.length){
   const article=eventArticles[day.slice(5)]||events[0].name;
   const data=await lookup(article,'event');if(ticket!==sequence)return;
   if(data)profiles.push({...data,lead:events[0].name,kind:'event'});
  }else if(day.slice(5)==='11-02'&&options.significant!==false){
   const data=await lookup('Dušičky','event');if(ticket!==sequence)return;
   if(data)profiles.push({...data,lead:'Památka zesnulých',kind:'event'});
  }
  if(profiles.length)draw(profiles);
  // Show known names at once, then enrich source copy without delaying the other cards.
  const profileNames=currentNames;
  for(const name of profileNames)if(curated[name])profiles.push({...curated[name],lead:name+' · '+curated[name].lead,kind:'name'});
  if(profiles.length)draw(profiles);
  await Promise.all([
   ...profileNames.map(async name=>{
    const data=await lookup(name);if(ticket!==sequence||!data)return;
    const entry={...data,lead:name+' · '+data.lead,kind:'name'};
    const index=profiles.findIndex(profile=>profile.kind==='name'&&profile.lead.startsWith(name+' · '));
    if(index<0)profiles.push(entry);else profiles[index]=entry;
    draw(profiles);
   }),
   ...(event&&!editorialEvents.length?[(async()=>{
    const article=eventArticles[day.slice(5)]||event.lead,data=await lookup(article,'event');
    if(ticket===sequence&&data&&data.text.length>event.text.length+80){profiles[0]={...profiles[0],text:data.text,extra:'',url:data.url,title:data.title};draw(profiles);}
   })()]:[])
  ]);
 }
 root.addEventListener('resize',schedule);document.fonts?.ready.then(schedule);
 function clear(){for(const c of controllers)c.abort();controllers.clear();pending.clear();++sequence;currentKey=null;current=null;pageIndex=0;if(box)box.hidden=true;if(controls)controls.hidden=true;document.body.classList.remove("calendar-reading","calendar-reading-web","calendar-short-reading");}
 root.EduvizeNameProfiles=Object.freeze({clear,present,names,extract,extractEvent,eventProfile,shorten});
})(window);
