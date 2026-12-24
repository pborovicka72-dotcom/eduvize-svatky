/* Name medallions are an optional part of Holidays, never a separate app. */
(function(root){
 const curated={
 Svatoslav:{lead:'Slovanské jméno',text:'Svatoslav je mužské křestní jméno slovanského původu. Vykládá se jako „silou silný“. Další variantou je Světoslav; ženským protějškem je Svatoslava.',extra:'',url:'https://cs.wikipedia.org/wiki/Svatoslav_(jméno)',title:'Wikipedie – Svatoslav (jméno)'},
 Svatoslava:{lead:'Slovanské jméno',text:'Svatoslava je ženským protějškem slovanského jména Svatoslav. Obě podoby sdílejí slovanský původ.',extra:'',url:'https://cs.wikipedia.org/wiki/Svatoslav_(jméno)',title:'Wikipedie – Svatoslav (jméno)',fixed:true,sharedWith:'Svatoslav'},
 Xenie:{lead:'Jméno řeckého původu',text:'Xenie je ženské křestní jméno řeckého původu. Jeho význam se vykládá jako „pohostinná“ nebo „milující hosty“.',extra:'Domácí podoby jsou například Xeňa, Xena, Xenka, Xený a Xenuše. V jiných jazycích se používají i podoby Xénia, Ksenia, Oksana či Xenia.',url:'https://cs.wikipedia.org/wiki/Xenie_(jméno)',title:'Wikipedie – Xenie'},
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
 const pending=new Map();let sequence=0,currentKey='',current=null,box,controls,queued=false,pageIndex=0,pagerTimer=null,currentPageSeconds=12,currentAlmanac=[];
 function normalize(s){return String(s).normalize('NFC').trim();}
 function displayTitle(s){return String(s||'').replace(/;\s*/g,' | ');}
 function names(value){return [...new Set(String(value||'').split(/[,;/•]|\s+a\s+/u).map(normalize).filter(n=>/^[\p{L} -]{2,40}$/u.test(n)))];}
 function renderNameList(host,entries,interactive=false,day=''){
  host.replaceChildren();
  entries.forEach((name,index)=>{
   if(index)host.append(node('span','calendar-name-separator',', '));
   const item=node('span','calendar-name-item');
   if(interactive){
    const button=node('button','calendar-name-button',name);button.type='button';button.setAttribute('aria-label','Zobrazit původ a význam jména '+name);
    button.addEventListener('click',()=>showName(name,entries,day));item.append(button);
   }else item.textContent=name;
   host.append(item);
  });
 }
 async function lookup(name,kind='name'){
  const lookupKey=currentCountry+':'+kind+':'+name;
  if(pending.has(lookupKey))return pending.get(lookupKey);
  const task=(async()=>{
   if(kind!=='name')return null;
   const editorial=await root.EduvizeEditorialCatalog?.name(name,currentCountry);
   return editorial?root.EduvizeEditorialCatalog.asProfile(editorial):curated[name]||null;
  })();pending.set(lookupKey,task);return task;
 }
 function node(tag,cls,text){const el=document.createElement(tag);el.className=cls;if(text)el.textContent=text;return el;}

 const isWeb=()=>root.EduvizeOutputModes?.mode?.()==='web';
 function canBrowseNames(width,height,interactive){return interactive===true&&Number.isFinite(width)&&Number.isFinite(height)&&Math.min(width,height)>=720;}
 const isInteractive=()=>{const {width,height}=root.EduvizeHolidaysLayout.geometry();return canBrowseNames(width,height,root.EduvizeOutputModes?.isInteractive?.());};
 let selectedName='',selectedNames=[],selectedHeadline='',selectedDay='',selectedAlmanac=[],selectedEvents=[],selectedEventPublic=false,selectedProfiles=null,selectionToken=0,todayProfiles=[],priorView=null;
 function backToToday(){
  ++selectionToken;selectedName='';selectedNames=[];selectedHeadline='';selectedDay='';selectedAlmanac=[];selectedEvents=[];selectedEventPublic=false;selectedProfiles=null;pageIndex=0;
  if(todayProfiles.length){priorView=null;draw(todayProfiles);return;}
  current=null;if(box)box.hidden=true;if(controls)controls.hidden=true;
  document.body.classList.remove('calendar-reading','calendar-reading-web','calendar-short-reading');
  if(priorView){
   document.getElementById('names-card').classList.toggle('hidden',priorView.namesHidden);
   document.getElementById('holiday-card').classList.toggle('hidden',priorView.holidayHidden);
   document.querySelector('.holiday-feature-title').textContent=priorView.title;
   const label=document.querySelector('.holiday-feature-label');label.textContent=priorView.label;label.hidden=priorView.labelHidden;
   document.getElementById('upcoming').classList.toggle('hidden',priorView.upcomingHidden);
  }
  priorView=null;root.EduvizeHolidayArt?.fit();
 }
 function cardEvents(card){
  const title=card?.querySelector('.upcoming-event')?.textContent.trim();
  if(!title)return [];
  const isPublic=card.classList.contains('is-public-holiday');
  return title.split(/\s*•\s*/u).map(name=>({name,type:isPublic?'public':card.classList.contains('is-state-holiday')?'state':'significant',day_off:isPublic}));
 }
 function dayPages(nameProfiles,eventProfiles,almanac){
  return (nameProfiles.length?nameProfiles:[null]).map(name=>({kind:'day',events:eventProfiles,name,almanac}));
 }
 function showName(name,group,day=currentDay){
  const card=[...document.querySelectorAll('#upcoming-grid > .upcoming-day')].find((item,index)=>upcomingDay(index)===day);
  void showDay(day,group,day===currentDay?currentEvents:cardEvents(card),name);
 }
 async function showDay(day,group,events=[],initialName=''){
  if(!isInteractive())return;
  const groupNames=names(Array.isArray(group)?group.join(', '):group||'');
  const eventTitle=events.map(event=>event.name).join(' · ');
  if(!groupNames.length&&!events.length)return;
  if(!todayProfiles.length&&!priorView){
   const label=document.querySelector('.holiday-feature-label');
   priorView={namesHidden:document.getElementById('names-card').classList.contains('hidden'),holidayHidden:document.getElementById('holiday-card').classList.contains('hidden'),upcomingHidden:document.getElementById('upcoming').classList.contains('hidden'),title:document.querySelector('.holiday-feature-title')?.textContent||'',label:label?.textContent||'',labelHidden:label?.hidden||false};
  }
  const ticket=++selectionToken;
  selectedName=initialName||groupNames[0]||eventTitle;selectedNames=groupNames;selectedHeadline=eventTitle||groupNames.join(', ');selectedDay=day;selectedAlmanac=[];selectedEvents=events;selectedEventPublic=events.some(event=>event.type==='public'&&event.day_off);selectedProfiles=null;pageIndex=Math.max(0,groupNames.indexOf(initialName));
  const namesTask=Promise.all(groupNames.map(async subject=>{
   let data;
   try{data=await lookup(subject);}catch{}
   data=data||curated[subject]||{};
   return {...data,kind:'name',lead:subject+' · '+(data.lead||'Původ a význam'),text:data.text||'Informace o tomto jméně zatím nejsou k dispozici.',extra:data.extra||'',url:data.url||'',title:data.title||''};
  }));
  const almanacTask=day===currentDay?Promise.resolve(currentAlmanac):(root.EduvizeEditorialCatalog?.almanac(day,currentCountry)||Promise.resolve([])).catch(()=>[]);
  const eventsTask=events.length?(root.EduvizeEditorialCatalog?.events(day,events,currentCountry)||Promise.resolve([])).catch(()=>[]):Promise.resolve([]);
  const [nameProfiles,almanac,articles]=await Promise.all([namesTask,almanacTask,eventsTask]);
  if(ticket!==selectionToken)return;
  const eventProfiles=events.map(event=>{
   const article=(articles||[]).find(item=>item.matchName===event.name);
   const data=article?root.EduvizeEditorialCatalog.asProfile(article):eventProfile(day,[event],{holidays:true})||{};
   return {...data,kind:'event',lead:event.name,text:data.text||'Podrobnější informace o tomto dni zatím nejsou k dispozici.'};
  });
  selectedAlmanac=almanac||[];
  selectedProfiles=dayPages(nameProfiles,eventProfiles,selectedAlmanac);
  draw(todayProfiles);
 }
 function upcomingDay(index){
  const [year,month,day]=currentDay.split('-').map(Number);
  const date=new Date(Date.UTC(year,month-1,day+index+1));
  return date.toISOString().slice(0,10);
 }
 async function showUpcomingEvent(card){
  if(!isInteractive())return;
  const index=[...document.querySelectorAll('#upcoming-grid > .upcoming-day')].indexOf(card);
  if(index<0)return;
  const day=upcomingDay(index);
  await showDay(day,names(card.querySelector('.upcoming-name')?.textContent),cardEvents(card));
 }
 function bindInteractiveNames(){
  if(!isInteractive()&&selectedName)backToToday();
  for(const host of [document.getElementById('names'),...document.querySelectorAll('#upcoming-grid .upcoming-name')]){
   if(!host)continue;
   if(!isInteractive()){
    const stacked=document.body.classList.contains('calendar-reading')&&(document.body.dataset.holidaysNarrow==='true'||document.body.dataset.holidaysWide==='true');
    if(stacked&&(!host.querySelector('.calendar-name-item')||host.querySelector('.calendar-name-button'))){
     const entries=names(host.textContent);if(entries.length)renderNameList(host,entries);
    }else if(!stacked&&host.querySelector('.calendar-name-item'))host.replaceChildren(document.createTextNode(host.textContent));
    const card=host.id==='names'?document.getElementById('names-card'):host.closest('.upcoming-day');
    card?.classList.remove('calendar-name-clickable');
    continue;
   }
   const entries=names(host.textContent);if(!entries.length)continue;
   const card=host.id==='names'?document.getElementById('names-card'):host.closest('.upcoming-day');
   const day=host.id==='names'?currentDay:upcomingDay([...document.querySelectorAll('#upcoming-grid > .upcoming-day')].indexOf(card));
   if(card){
    card.classList.add('calendar-name-clickable');
    if(!card.dataset.nameClickBound){
     card.dataset.nameClickBound='1';
     card.addEventListener('click',event=>{
      // Individual buttons keep their own name when several share a card.
      if(event.target?.closest?.('button,a'))return;
      const group=names(host.textContent),first=group[0];
      const liveDay=host.id==='names'?currentDay:upcomingDay([...document.querySelectorAll('#upcoming-grid > .upcoming-day')].indexOf(card));
      if(card.querySelector('.upcoming-event'))void showUpcomingEvent(card);
      else if(first)showName(first,group,liveDay);
     });
    }
   }
   if(host.querySelector('.calendar-name-button'))continue;
   host.dataset.nameButtons='1';renderNameList(host,entries,true,day);
  }
  for(const card of document.querySelectorAll('#upcoming-grid > .upcoming-day')){
   const event=card.querySelector('.upcoming-event');
   if(!event)continue;
   if(!isInteractive()){
    event.querySelector('.upcoming-event-button')?.replaceWith(document.createTextNode(event.textContent));
    card.classList.remove('calendar-event-clickable');
    continue;
   }
   if(!event.querySelector('.upcoming-event-button')){
    const button=node('button','upcoming-event-button',event.textContent);
    button.type='button';button.setAttribute('aria-label','Zobrazit význam dne '+event.textContent);
    button.addEventListener('click',()=>showUpcomingEvent(card));
    event.replaceChildren(button);
   }
   card.classList.add('calendar-event-clickable');
   if(!card.querySelector('.upcoming-name .calendar-name-button')&&!card.dataset.eventClickBound){
    card.dataset.eventClickBound='1';
    card.addEventListener('click',click=>{if(!click.target.closest('button,a'))showUpcomingEvent(card);});
   }
  }
  const holidayCard=document.getElementById('holiday-card');
  if(holidayCard&&!holidayCard.dataset.dayClickBound){
   holidayCard.dataset.dayClickBound='1';
   holidayCard.addEventListener('click',()=>{if(isInteractive())void showDay(currentDay,currentNames,currentEvents);});
  }
  syncPager();
 }
 function updateHeader(){
  const title=document.querySelector('.holiday-feature-title'),label=document.querySelector('.holiday-feature-label');
  const publicHoliday=currentEvents.some(e=>e.type==='public'&&e.day_off);
  const eventTitle=currentEvents.map(event=>event.name).join(' · ');
  const headline=selectedHeadline|| (selectedNames.length?selectedNames.join(', '):((publicHoliday||!currentNames.length)&&eventTitle?eventTitle:currentNames.join(', ')||eventTitle||current?.[0]?.lead||''));
  const heading=displayTitle(headline);
  const headlineNames=selectedNames.length?selectedNames:!publicHoliday&&currentNames.length&&headline===currentNames.join(', ')?currentNames:null;
  if(title&&(title.textContent!==heading||Boolean(title.dataset.nameList)!==Boolean(headlineNames)||Boolean(headlineNames)&&!title.querySelector('.calendar-name-item'))){
   if(headlineNames){renderNameList(title,headlineNames);title.dataset.nameList='true';}
   else{title.textContent=heading;delete title.dataset.nameList;}
  }
  if(label){const caption=selectedName?'':publicHoliday?'':currentNames.length?(currentCountry==='sk'?'Dnes oslavuje':'Dnes slaví'):(currentCountry==='sk'?'Dnešná pripomienka':'Dnešní připomínka');if(label.textContent!==caption)label.textContent=caption;label.hidden=!caption;}
  root.EduvizeHolidayArt?.fit();
 }

 function showPage(index){
  if(!box||!current?.length)return;
  pageIndex=(index+current.length)%current.length;
  const entries=[...box.querySelectorAll(':scope > .name-profile')];
  entries.forEach((entry,i)=>{entry.hidden=i!==pageIndex;});
  const active=entries[pageIndex];
  if(controls&&active){
   controls.querySelector('span').textContent=(pageIndex+1)+' / '+current.length;
   updateControls();
  }
 }
 function pageAt(time,seconds,count){
  return count>0?Math.floor(time/(seconds*1000))%count:0;
 }
 function syncPage(){
  if(document.hidden||isWeb()||isInteractive()||!current?.length)return;
  const index=pageAt(Date.now(),currentPageSeconds,current.length);
  if(index!==pageIndex)showPage(index);
 }
 function syncPager(){
  if(pagerTimer){pagerTimer();pagerTimer=null;}
  if(isWeb()||isInteractive()||!current||current.length<2)return;
  syncPage();
  let timeout;
  const tick=()=>{
   syncPage();
   const period=currentPageSeconds*1000;
   timeout=setTimeout(tick,period-Date.now()%period+20);
  };
  const period=currentPageSeconds*1000;
  timeout=setTimeout(tick,period-Date.now()%period+20);
  pagerTimer=()=>clearTimeout(timeout);
 }
 function ensureControls(){
  if(controls)return;
  controls=node('nav','calendar-detail-controls edu-pagination edu-segment-footer');controls.setAttribute('aria-label','Další jména a svátky');
  const back=node('button','edu-pagination-button name-profile-return',currentCountry==='sk'?'← Späť na dnešok':'← Zpět na dnešek');
  const previous=node('button','edu-pagination-button','← Předchozí'),count=node('span','edu-pagination-status','1 / 1'),next=node('button','edu-pagination-button','Další →');
  back.type=previous.type=next.type='button';
  back.addEventListener('click',backToToday);
  previous.addEventListener('click',()=>showPage(pageIndex-1));next.addEventListener('click',()=>showPage(pageIndex+1));
  controls.append(back,previous,count,next);controls.hidden=true;box.append(controls);
 }
 function updateControls(){
  if(!controls)return;
  const paged=(!isWeb()||Boolean(selectedName))&&current?.length>1,interactive=isInteractive();
  // The shared web output hides automatic .edu-pagination. A selected name
  // uses manual navigation and must remain visible in interactive web mode.
  controls.classList.toggle('edu-pagination',!isWeb()||!selectedName);
  controls.hidden=!paged&&!selectedName;
  controls.querySelector('.name-profile-return').hidden=!selectedName||!interactive;
  controls.querySelectorAll('.edu-pagination-button:not(.name-profile-return)').forEach(button=>{button.hidden=!paged||!interactive;});
  controls.querySelector('.edu-pagination-status').hidden=!paged;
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

 // The holiday copy has priority. Fit the almanac into the space left above
 // the card footer (which also reserves room for the page counter).
 function fitAlmanac(entry,almanac,licenseFooter,limit,syncLicenses){
  const items=[...almanac.querySelectorAll('.calendar-almanac-item')];
  const style=getComputedStyle(entry);
  const bottom=entry.getBoundingClientRect().bottom-parseFloat(style.paddingBottom)-parseFloat(style.borderBottomWidth)-2;
  almanac.hidden=false;
  items.forEach(item=>{
   item.hidden=true;
   const text=item.querySelector('.calendar-almanac-text');
   if(text){text.dataset.fullText??=text.textContent;text.textContent=text.dataset.fullText;text.style.removeProperty('display');}
  });
  const overflows=item=>{
   const last=licenseFooter&&!licenseFooter.hidden?licenseFooter:item;
   const margin=last===item?parseFloat(getComputedStyle(item).marginBottom)||0:0;
   return last.getBoundingClientRect().bottom+margin>bottom;
  };
  let visible=0;
  for(const item of items.slice(0,limit)){
   item.hidden=false;syncLicenses();
   if(overflows(item)){
    const text=item.querySelector('.calendar-almanac-text');
    if(text){
     const words=text.dataset.fullText.trim().split(/\s+/u).filter(Boolean);
     const excerpt=count=>count?words.slice(0,count).join(' ')+(count<words.length?'…':''):'';
     let low=0,high=words.length;
     while(low<high){
      const mid=Math.ceil((low+high)/2);
      text.textContent=excerpt(mid);text.style.display=mid?'':'none';
      if(overflows(item))high=mid-1;else low=mid;
     }
     text.textContent=excerpt(low);text.style.display=low?'':'none';
    }
    if(overflows(item)){item.hidden=true;syncLicenses();}
    else visible++;
    break;
   }
   visible++;
  }
  if(!visible)almanac.hidden=true;
  syncLicenses();
 }

 function fit(){
  queued=false;if(!box||!current)return;
  const web=isWeb(),host=document.getElementById('upcoming');
  host.classList.remove('calendar-side-details','calendar-tile-details');
  document.body.classList.add('calendar-reading');root.EduvizeOutputHeader?.update();
  document.body.classList.toggle('calendar-reading-web',web);
  host.classList.remove('hidden');box.hidden=false;
  box.style.setProperty('--name-profile-count',String(web&&!selectedName?current.length:1));
  document.body.classList.toggle('calendar-short-reading',box.clientHeight<120);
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
  ensureControls();
  updateControls();
  const featureTitle=document.querySelector('.holiday-feature-title')?.textContent.trim();
  const entries=[...box.querySelectorAll(':scope > .name-profile')];
  if(!web)entries.forEach(entry=>{entry.hidden=true;});
  entries.forEach((entry,i)=>{
   entry.hidden=false;
   const copy=entry.querySelector('.name-profile-text'),profile=current[i];
   if(profile.kind==='day'){
    const almanac=entry.querySelector('.calendar-almanac');
    const licenseFooter=entry.querySelector('.calendar-almanac-footer');
    if(almanac)almanac.hidden=false;
    if(licenseFooter)licenseFooter.hidden=false;
    for(const text of entry.querySelectorAll('.name-profile-text'))root.EduvizeTypography?.apply(text);
    if(!web)entry.hidden=true;
    return;
   }
   const cardTitle=entry.querySelector('.name-profile-heading');
   const subject=cardTitle.dataset.subject;
   const repeated=profile.kind==='event'&&!!featureTitle&&!(selectedName&&selectedEvents.length>1)&&(displayTitle(subject)===featureTitle||selectedEvents.some(event=>event.name===subject)||currentEvents.some(event=>event.name.split(';').some(part=>part.trim()===subject)));
   cardTitle.textContent=repeated?(selectedEventPublic||currentEvents.some(e=>e.type==='public'&&e.day_off)?(currentCountry==='sk'?'O sviatku':'O svátku'):(currentCountry==='sk'?'Význam dňa':'Význam dne')):cardTitle.dataset.heading;
   entry.setAttribute('aria-label',subject);
   const full=[profile.text,profile.extra].filter(Boolean).join(' ');
   copy.textContent=full;
   entry.classList.toggle('name-profile-short',!web&&entry.clientHeight<150);
   const almanac=entry.querySelector('.calendar-almanac');
   const licenseFooter=entry.querySelector('.calendar-almanac-footer');
   const showAlmanac=!!almanac&&(web||(entry.clientWidth>=800&&entry.clientHeight>=400));
   if(almanac)almanac.hidden=true;
   if(licenseFooter)licenseFooter.hidden=true;
   const syncLicenses=()=>{
    if(!licenseFooter)return;
    const visible=new Set([...almanac.querySelectorAll('.calendar-almanac-item:not([hidden])')].map(item=>item.dataset.license).filter(Boolean));
    licenseFooter.hidden=almanac.hidden||visible.size===0;
    for(const label of licenseFooter.querySelectorAll('[data-license]'))label.hidden=!visible.has(label.dataset.license);
   };
   if(!web){
    const fitted=fitDescription(copy,full,profile.sentences);
    // Keep the approved name medallion intact; use only the room left below it.
    if(showAlmanac&&fitted===full){
     const limit=entry.clientHeight>=700?3:entry.clientHeight>=480?2:1;
     fitAlmanac(entry,almanac,licenseFooter,limit,syncLicenses);
    }
   }else{
    root.EduvizeTypography?.apply(copy);
    if(showAlmanac){almanac.hidden=false;syncLicenses();}
   }
   if(!web)entry.hidden=true;
  });
  if(!web||selectedName)showPage(Math.min(pageIndex,current.length-1));
 }
 function schedule(){if(!queued){queued=true;requestAnimationFrame(fit);}}
 function appendAlmanac(copy,facts){
  if(!facts.length)return;
  const almanac=node('aside','calendar-almanac');almanac.hidden=true;almanac.setAttribute('aria-label','Kalendárium dne');
  almanac.append(node('h4','calendar-almanac-heading','Kalendárium dne'));
  const licenses=new Set();
  for(const fact of facts){
   const item=node('div','calendar-almanac-item');
   if(fact.source.license){item.dataset.license=fact.source.license;licenses.add(fact.source.license);}
   const label=node('div','calendar-almanac-label');
   label.append(node('strong','calendar-almanac-year',String(fact.year??Number((selectedDay||currentDay).slice(0,4)))));
   label.append(node('strong','calendar-almanac-title',fact.title));
   item.append(label,node('p','calendar-almanac-text',fact.text));
   almanac.append(item);
  }
  copy.append(almanac);
  if(licenses.size){
   const footer=node('footer','calendar-almanac-footer');footer.hidden=true;
   for(const label of licenses){const license=node('span','',`Wikipedie · ${label}`);license.dataset.license=label;footer.append(license);}
   copy.append(footer);
  }
 }
 function draw(profiles){
  const host=document.getElementById('upcoming');
  if(!box){box=node('div','calendar-details');box.setAttribute('aria-label','Původ jména a význam dne');host.prepend(box);new ResizeObserver(schedule).observe(host);}
  if(!selectedName)todayProfiles=[...profiles];current=selectedProfiles||profiles;box.replaceChildren();pageIndex=Math.min(pageIndex,current.length-1);syncPager();
  controls=null;
  for(const profile of current){
   if(profile.kind==='day'){
    const entry=node('section','name-profile name-profile-day'),copy=node('div','name-profile-copy');
    for(const event of profile.events){
     const title=profile.events.length>1?event.lead:selectedEventPublic?(currentCountry==='sk'?'O sviatku':'O svátku'):(currentCountry==='sk'?'Význam dňa':'Význam dne');
     copy.append(node('h3','name-profile-heading',title),node('p','name-profile-text',[event.text,event.extra].filter(Boolean).join(' ')));
    }
    if(profile.name){const name=profile.name.lead.split(' · ')[0];copy.append(node('h3','name-profile-heading',(currentCountry==='sk'?'Pôvod a význam mena ':'Původ a význam jména ')+name),node('p','name-profile-text',[profile.name.text,profile.name.extra].filter(Boolean).join(' ')));}
    appendAlmanac(copy,profile.almanac);
    entry.append(copy);box.append(entry);
    continue;
   }
   const entry=node('section','name-profile'),copy=node('div','name-profile-copy');
   const [name,...description]=profile.lead.split(' · ');
   const heading=node('h3','name-profile-heading',profile.kind==='name'?(currentCountry==='sk'?'Pôvod a význam':'Původ a význam'):profile.lead),text=node('p','name-profile-text',profile.text);
   heading.dataset.subject=profile.kind==='name'?name:profile.lead;
   heading.dataset.heading=heading.textContent.trim();
   copy.append(heading,text);
   appendAlmanac(copy,selectedName?selectedAlmanac:currentAlmanac);
   const art=node('div','name-profile-art');art.setAttribute('aria-hidden','true');
   if(profile.kind==='event'&&root.EduvizeHolidayArt)art.innerHTML=root.EduvizeHolidayArt.svg(root.EduvizeHolidayArt.motif(selectedDay||currentDay,profile.lead,selectedEvents.length?selectedEvents:currentEvents)||0);
   else art.innerHTML='<svg viewBox="0 0 240 240" fill="none" stroke="currentColor" stroke-width="5" aria-hidden="true"><circle cx="120" cy="120" r="96" opacity=".12"/><rect x="53" y="102" width="134" height="88" rx="10"/><path d="M43 80h154v35H43zM120 80v110M120 80C62 80 69 25 99 42c14 8 21 38 21 38Zm0 0c58 0 51-55 21-38-14 8-21 38-21 38Z"/></svg>';
   entry.append(copy,art);box.append(entry);
  }
  schedule();
 }
 let currentCountry='cz',currentDay='',currentEvents=[],currentNames=[];
 async function present(value,enabled,day='',events=[],options={}){
  const host=document.getElementById('upcoming');
  currentCountry=options.country||'cz';currentDay=day;currentEvents=events;currentNames=names(value);
   const seconds=Number(options.pageSeconds);currentPageSeconds=Number.isInteger(seconds)&&seconds>=3&&seconds<=120?seconds:12;
  const key=JSON.stringify([value,enabled,day,events.map(e=>e.name),options.country,options.holidays,options.significant,currentPageSeconds]);
  if(key===currentKey){schedule();return;}currentKey=key;const ticket=++sequence;++selectionToken;current=null;selectedName='';selectedNames=[];selectedHeadline='';selectedDay='';selectedAlmanac=[];selectedEvents=[];selectedEventPublic=false;selectedProfiles=null;todayProfiles=[];currentAlmanac=[];priorView=null;if(pagerTimer){pagerTimer();pagerTimer=null;}if(box)box.hidden=true;
  if(!enabled){document.body.classList.remove('calendar-reading','calendar-reading-web');return;}
  const profiles=[],event=eventProfile(day,events,options);
  const editorialEvents=events.length?(await root.EduvizeEditorialCatalog?.events(day,events,currentCountry)||[]):[];
  if(ticket!==sequence)return;
  if(editorialEvents.length){
   for(const item of editorialEvents)profiles.push({...root.EduvizeEditorialCatalog.asProfile(item),lead:item.matchName,kind:'event'});
  }else if(event){profiles.push({...event,kind:'event'});}
  else if(events.length){
   const article=eventArticles[day.slice(5)]||events[0].name;
   const data=await lookup(article,'event');if(ticket!==sequence)return;
   if(data)profiles.push({...data,lead:events[0].name,kind:'event'});
  }else if(day.slice(5)==='11-02'&&options.significant!==false){
   const data=await lookup('Dušičky','event');if(ticket!==sequence)return;
   if(data)profiles.push({...data,lead:'Památka zesnulých',kind:'event'});
  }
  // Resolve all subjects before painting, so an arriving article cannot replace the
  // visible header or description halfway through the first screen.
  const profileNames=currentNames.filter(name=>!curated[name]?.sharedWith||!currentNames.includes(curated[name].sharedWith));
  for(const name of profileNames)if(curated[name])profiles.push({...curated[name],lead:name+' · '+curated[name].lead,kind:'name'});
  const almanacTask=root.EduvizeEditorialCatalog?.almanac(day,currentCountry)||Promise.resolve([]);
  await Promise.all([
   ...profileNames.map(async name=>{
    const data=await lookup(name);if(ticket!==sequence||!data)return;
    const entry={...data,lead:name+' · '+data.lead,kind:'name'};
    const index=profiles.findIndex(profile=>profile.kind==='name'&&profile.lead.startsWith(name+' · '));
    if(index<0)profiles.push(entry);else profiles[index]=entry;
   }),
   ...(event&&!editorialEvents.length?[(async()=>{
    const article=eventArticles[day.slice(5)]||event.lead,data=await lookup(article,'event');
    if(ticket===sequence&&data&&data.text.length>event.text.length+80){profiles[0]={...profiles[0],text:data.text,extra:'',url:data.url,title:data.title};}
   })()]:[])
  ]);
  if(ticket!==sequence)return;
  currentAlmanac=await almanacTask;if(ticket!==sequence)return;
  if(profiles.length)draw(profiles);
  else document.body.classList.remove('calendar-reading','calendar-reading-web','calendar-short-reading');
 }
 root.addEventListener('resize',()=>{requestAnimationFrame(bindInteractiveNames);schedule();});
 document.addEventListener('visibilitychange',syncPage);
 document.fonts?.ready.then(schedule);
 function clear(){pending.clear();++sequence;++selectionToken;currentKey=null;current=null;pageIndex=0;currentPageSeconds=12;selectedName='';selectedNames=[];selectedHeadline='';selectedDay='';selectedAlmanac=[];selectedEvents=[];selectedEventPublic=false;selectedProfiles=null;todayProfiles=[];currentAlmanac=[];priorView=null;if(pagerTimer){pagerTimer();pagerTimer=null;}if(box)box.hidden=true;if(controls)controls.hidden=true;document.body.classList.remove("calendar-reading","calendar-reading-web","calendar-short-reading");}
 root.EduvizeNameProfiles=Object.freeze({clear,present,names,eventProfile,bindInteractiveNames,canBrowseNames,pageAt,dayPages});
})(window);
