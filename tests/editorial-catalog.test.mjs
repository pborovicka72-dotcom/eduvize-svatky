import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const catalog=JSON.parse(fs.readFileSync(new URL('../data/editorial-profiles.json',import.meta.url),'utf8'));
const calendar=JSON.parse(fs.readFileSync(new URL('../calendar.json',import.meta.url),'utf8'));
const almanac=JSON.parse(fs.readFileSync(new URL('../data/almanac.json',import.meta.url),'utf8'));
assert.equal(almanac.schemaVersion,1);
const almanacIds=new Set();
const almanacDates=new Set();
for(const entry of almanac.entries){
 assert.ok(!almanacIds.has(entry.id),entry.id);almanacIds.add(entry.id);
 assert.match(entry.monthDay,/^\d{2}-\d{2}$/);
 almanacDates.add(entry.monthDay);
 assert.ok(Object.keys(calendar[entry.country]||{}).some(day=>day.endsWith(entry.monthDay)),entry.id);
 assert.ok(['event','birth','death','observance'].includes(entry.kind),entry.id);
 assert.ok(['cz','world'].includes(entry.scope),entry.id);
 assert.ok(entry.kind==='observance'?entry.year===null:Number.isInteger(entry.year)&&entry.year>0,entry.id);
 assert.ok(entry.title&&/[.!?][”"']?$/.test(entry.text),entry.id);
 assert.ok(entry.source.title&&entry.source.url.startsWith('https://'),entry.id);
 if(entry.source.license){
  assert.equal(entry.source.license,'CC BY-SA 4.0',entry.id);
  assert.equal(entry.source.licenseUrl,'https://creativecommons.org/licenses/by-sa/4.0/',entry.id);
 }
}
const leapYearDates=Array.from({length:366},(_,index)=>new Date(Date.UTC(2024,0,index+1)).toISOString().slice(5,10));
assert.deepEqual([...almanacDates].sort(),leapYearDates.sort(),'every date including 29 February needs a historical fact');
assert.ok(almanac.entries.some(entry=>entry.monthDay==='12-04'&&entry.scope==='cz'));
assert.ok(almanac.entries.some(entry=>entry.monthDay==='12-04'&&entry.kind==='birth'));
assert.ok(almanac.entries.some(entry=>entry.monthDay==='03-08'&&entry.title.includes('Petrohradě')));
assert.ok(almanac.entries.some(entry=>entry.monthDay==='11-17'&&entry.year===1939));
assert.ok(almanac.entries.some(entry=>entry.monthDay==='11-17'&&entry.year===1989));
assert.ok(almanac.entries.filter(entry=>entry.kind==='observance').length>=25);
assert.ok(almanac.entries.some(entry=>entry.monthDay==='12-24'&&entry.year===1818&&entry.title.includes('Tichá noc')));
assert.ok(almanac.entries.some(entry=>entry.monthDay==='12-25'&&entry.year===800));
assert.ok(almanac.entries.some(entry=>entry.monthDay==='12-25'&&entry.year===1991));
assert.ok(almanac.entries.some(entry=>entry.monthDay==='12-26'&&entry.year===2004));
assert.equal(catalog.schemaVersion,1);
const ids=new Set();
for(const entry of catalog.entries){
 assert.ok(!ids.has(entry.id),entry.id);ids.add(entry.id);
 assert.ok(['cz','sk'].includes(entry.country),entry.id);
 assert.ok(entry.sentences.length>=(entry.kind==='name'?5:6),entry.id);
 assert.ok(entry.sentences.every(sentence=>/[.!?]$/.test(sentence)),entry.id);
 assert.ok(entry.sentences.join(' ').length>=(entry.kind==='name'?240:300),entry.id);
 assert.ok(entry.sources.every(source=>source.title&&source.url.startsWith('https://')),entry.id);
 assert.ok(!/Následující tabulka uvádí četnost jména/i.test(entry.sentences.join(' ')),entry.id);
 if(entry.kind==='name'){
  assert.ok(!entry.sentences.some(sentence=>/\b(jmeniny|meniny)\b/i.test(sentence)),`${entry.id}: calendar date is already visible`);
  assert.ok(Object.values(calendar[entry.country]).some(day=>day.nameday.split(/[,;/]/).map(s=>s.trim()).includes(entry.relatedTo||entry.title)),entry.id);
 }else{
  assert.ok(entry.sentences.join(' ').length>=400,`${entry.id}: holiday text is too short`);
  assert.ok(Object.entries(calendar[entry.country]).some(([day,value])=>(!entry.monthDay||day.endsWith(entry.monthDay))&&value.holidays.some(event=>event.name===entry.matchName)),entry.id);
 }
}
for (const country of ['cz', 'sk']) {
 const calendarNames = new Set(Object.values(calendar[country]).flatMap(day => day.nameday.split(',').map(name => name.trim()).filter(Boolean)));
 const authoredNamedays = new Set(catalog.entries.filter(entry => entry.country === country && entry.kind === 'name').map(entry => entry.title));
 assert.deepEqual(authoredNamedays, calendarNames, `${country}: every nameday needs its own text`);
 const eventNames = new Set(Object.values(calendar[country]).flatMap(day => day.holidays.map(event => event.name)));
 const authoredNames = new Set(catalog.entries.filter(entry => entry.country === country && entry.kind === 'event').map(entry => entry.matchName));
 assert.deepEqual(authoredNames, eventNames, `${country}: every calendar event needs its own text`);
}
let reads=0;
const scope={fetch:async url=>{reads++;return {ok:true,json:async()=>url.includes('almanac.json')?almanac:catalog};}};
scope.window=scope;
vm.runInNewContext(fs.readFileSync(new URL('../editorial-catalog.js',import.meta.url),'utf8'),scope);
const api=scope.EduvizeEditorialCatalog;
assert.equal((await api.name(' xenie ','cz')).title,'Xenie');
assert.equal((await api.name('Xenie','sk')),null);
assert.equal((await api.events('2026-05-08',[{name:'Den vítězství'}],'cz'))[0].title,'Den vítězství');
assert.equal((await api.events('2026-05-08',[{name:'Jiný svátek'}],'cz')).length,0);
for(const country of ['cz','sk'])for(const [day,value] of Object.entries(calendar[country])){
 if(!value.holidays.length)continue;
 const articles=await api.events(day,value.holidays,country);
 assert.deepEqual(articles.map(article=>article.matchName),value.holidays.map(event=>event.name),`${country} ${day}: each event must show its own description`);
}
assert.equal(reads,1);
assert.equal((await api.almanac('2026-12-04','cz')).length,3);
assert.equal((await api.almanac('2027-12-04','cz')).length,3);
assert.ok((await api.almanac('2026-12-05','cz')).length>=1);
assert.equal((await api.almanac('2026-12-04','sk')).length,0);
assert.equal(reads,2);
assert.equal(api.asProfile(await api.name('Xenie','cz')).sentences.length,7);
assert.equal(api.asProfile({kind:'name',country:'sk',sentences:['Text.'],sources:[{url:'https://example.com',title:'Zdroj'}]}).lead,'Pôvod a význam mena');
console.log(`Editorial catalog: ${catalog.entries.length} source-linked entries, calendar matches, single fetch`);
