/* Published v1 only. Identity, licence, style and revision polling belong to the shared runtime. */
(function(root){'use strict';
const $=id=>document.getElementById(id),main=document.querySelector('main'),status=$('publication-status');
let generation=0;
let cfg=null,metrics=null,active=false,timer=null,fetchController=null,calendarPromise=null,hasRendered=false;
function stop(){++generation;active=false;clearInterval(timer);timer=null;fetchController?.abort();calendarPromise=null;root.EduvizeNameProfiles.clear();}
async function calendarDay(country,date){
 if(!active)throw Error('Stopped');
 if(!calendarPromise)calendarPromise=fetch('./calendar.json',{cache:'no-cache',signal:fetchController.signal}).then(r=>{if(!r.ok)throw Error('Calendar unavailable');return r.json()}).catch(e=>{calendarPromise=null;throw e;});
 const all=await calendarPromise,data=all[country]?.[date];if(!data)throw Error('Calendar date unavailable');return data;
}
let displayPolicy=null;
function layout(){
 const web=cfg.viewMode==='web';
 if(web){document.body.classList.remove('ev-modern');document.body.dataset.segmentLayout='web';displayPolicy={upcomingDays:6,columns:3,minFont:12};}
 else {displayPolicy=window.EduvizeHolidaysLayout.apply(document.body,cfg,metrics.geometry.width,metrics.geometry.height);}
}

function localDate(){return new Date(new Date().toLocaleString('en-US',{timeZone:'Europe/Prague'}));}
async function update(){
 const ticket=generation,now=localDate(),day=root.EduvizeHolidaysRender.iso(now),next=new Date(now);
 next.setDate(next.getDate()+1);
 try{
  const data=await calendarDay(cfg.country,day);if(!active||ticket!==generation)return;
  let tomorrow='';
  if(cfg.tomorrow&&displayPolicy.upcomingDays===0){try{const nextDay=await calendarDay(cfg.country,root.EduvizeHolidaysRender.iso(next));tomorrow=nextDay.nameday_status==='unavailable'?'':(cfg.country==='sk'?'Zajtra: ':'Zítra: ')+(nextDay.nameday||'—');}catch{}}
  if(!active||ticket!==generation)return;
  const rendered=root.EduvizeHolidaysRender.renderDay(now,data,tomorrow,cfg,displayPolicy);
  hasRendered=true;
  await root.EduvizeHolidaysRender.renderUpcoming(now,cfg,displayPolicy,calendarDay,()=>active&&ticket===generation);
  if(!active||ticket!==generation)return;
  await root.EduvizeNameProfiles.present(rendered.hasNameday?data.nameday:'',cfg.nameDetails,rendered.day,rendered.events,cfg);
  if(!active||ticket!==generation)return;
  root.EduvizeNameProfiles.bindInteractiveNames();
 }catch{
  if(!active||ticket!==generation)return;
  $('calendar-status').hidden=false;
  $('calendar-status').textContent='Kalendář se nepodařilo načíst. Zkusíme to znovu při další aktualizaci.';
  if(!hasRendered){$('names-card').classList.add('hidden');$('holiday-card').classList.add('hidden');$('upcoming').classList.add('hidden');}
 }
}

function fitUpcomingText(){window.EduvizeHolidaysLayout.fit(document.body,displayPolicy?.minFont||12);}





function size(){
 if(!metrics||!cfg)return;
 window.EduvizeHolidaysLayout.applyPublished(main,cfg.viewMode,metrics);
 layout();
}
root.EduvizeHolidaysLayout.observe(document.body,()=>displayPolicy?.minFont||12);
root.addEventListener('resize',()=>{if(active){size();window.EduvizeHolidayArt.fit();window.EduvizeHolidaysLayout.fit(document.body,displayPolicy?.minFont||12);}});
try{root.EduvizeOutputRuntime.start({appId:'holidays',
 async render(snapshot,m,{signal}){
  stop();metrics=m;cfg={...snapshot.payload,viewMode:snapshot.presentation.mode};
  active=true;fetchController=new AbortController();signal.addEventListener('abort',stop,{once:true});
  main.hidden=false;status.hidden=true;size();await update();
  // The header artwork and card text depend on measured font and segment sizes.
  // Finish their queued layout work while the published page is still hidden.
  await Promise.race([
   (async()=>{if(document.fonts?.ready)await document.fonts.ready;await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));})(),
   new Promise(resolve=>setTimeout(resolve,700))
  ]);
  if(!active||signal.aborted)return;
  window.EduvizeHolidayArt.fit();
  window.EduvizeHolidaysLayout.fit(document.body,displayPolicy?.minFont||12);
  if(active)timer=setInterval(()=>{calendarPromise=null;update();},60000);
 },
 onReady(){document.documentElement.removeAttribute('data-edu-output-loading');},
 clear(){stop();main.hidden=true;status.hidden=false;status.textContent='Výstup není dostupný.';document.documentElement.removeAttribute('data-edu-output-loading');},
 onError(){if(!active){status.hidden=false;status.textContent='Výstup se nepodařilo ověřit. Zkusíme to znovu.';document.documentElement.removeAttribute('data-edu-output-loading');}}
});}catch{stop();main.hidden=true;status.hidden=false;status.textContent='Výstup není dostupný.';document.documentElement.removeAttribute('data-edu-output-loading');}
})(window);
