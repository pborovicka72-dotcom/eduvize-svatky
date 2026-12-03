/* Locally reviewed editorial copy, shared by the public and preview views. */
(function(root){
 let request;
 function load(){
  if(!request)request=fetch('./data/editorial-profiles.json?v=20261203-3')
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
  return entries.filter(entry=>entry.kind==='event'&&entry.country===country&&(!entry.monthDay||entry.monthDay===date)&&events.some(item=>normalized(item.name)===normalized(entry.matchName)));
 }
 function asProfile(entry){
  if(!entry)return null;
  return {lead:entry.kind==='name'?(entry.country==='sk'?'Pôvod a význam mena':'Původ a význam jména'):entry.title,
   text:entry.sentences.join(' '),sentences:entry.sentences,extra:'',
   url:entry.sources[0].url,title:entry.sources[0].title,
   sources:entry.sources,originalCopy:true};
 }
 root.EduvizeEditorialCatalog=Object.freeze({load,name,events,asProfile});
})(window);
