/* Locally reviewed editorial copy, shared by the public and preview views. */
(function(root){
 let request,almanacRequest;
 function load(){
  if(!request)request=fetch('./data/editorial-profiles.json?v=20261221-holiday-copy-r1')
   .then(response=>{if(!response.ok)throw Error('Editorial catalog unavailable');return response.json();})
   .then(data=>data.entries||[]).catch(()=>{request=null;return [];});
  return request;
 }
 function normalized(value){return String(value||'').normalize('NFC').trim().toLocaleLowerCase('cs');}
 async function name(value,country){
  const entries=await load();
  return entries.find(entry=>entry.kind==='name'&&entry.country===country&&normalized(entry.title)===normalized(value))||null;
 }
 async function events(day,events,country){
  const entries=await load(),date=String(day).slice(5);
  return events.map(item=>entries.find(entry=>entry.kind==='event'&&entry.country===country&&(!entry.monthDay||entry.monthDay===date)&&normalized(item.name)===normalized(entry.matchName))).filter(Boolean);
 }
 async function almanac(day,country){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(String(day)))return [];
  if(!almanacRequest)almanacRequest=fetch('./data/almanac.json?v=20261221-christmas-review-r1')
   .then(response=>{if(!response.ok)throw Error('Almanac unavailable');return response.json();})
   .then(data=>data.entries||[]).catch(()=>{almanacRequest=null;return [];});
  const entries=await almanacRequest,date=day.slice(5);
  return entries.filter(entry=>entry.country===country&&entry.monthDay===date);
 }
 function asProfile(entry){
  if(!entry)return null;
  return {lead:entry.kind==='name'?(entry.country==='sk'?'Pôvod a význam mena':'Původ a význam jména'):entry.title,
   text:entry.sentences.join(' '),sentences:entry.sentences,extra:'',
   url:entry.sources[0].url,title:entry.sources[0].title,
   sources:entry.sources,originalCopy:true};
 }
 root.EduvizeEditorialCatalog=Object.freeze({load,name,events,almanac,asProfile});
})(window);
