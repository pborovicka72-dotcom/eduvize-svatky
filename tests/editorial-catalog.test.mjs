import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const catalog=JSON.parse(fs.readFileSync(new URL('../data/editorial-profiles.json',import.meta.url),'utf8'));
const calendar=JSON.parse(fs.readFileSync(new URL('../calendar.json',import.meta.url),'utf8'));
assert.equal(catalog.schemaVersion,1);
const ids=new Set();
for(const entry of catalog.entries){
 assert.ok(!ids.has(entry.id),entry.id);ids.add(entry.id);
 assert.equal(entry.country,'cz');
 assert.ok(entry.sentences.length>=6,entry.id);
 assert.ok(entry.sentences.every(sentence=>/[.!?]$/.test(sentence)),entry.id);
 assert.ok(entry.sentences.join(' ').length>=300,entry.id);
 assert.ok(entry.sources.every(source=>source.title&&source.url.startsWith('https://')),entry.id);
 assert.ok(!/Následující tabulka uvádí četnost jména/i.test(entry.sentences.join(' ')),entry.id);
 if(entry.kind==='name'){
  assert.ok(Object.values(calendar.cz).some(day=>day.nameday.split(/[,;/]/).map(s=>s.trim()).includes(entry.relatedTo||entry.title)),entry.id);
 }else{
  assert.ok(Object.entries(calendar.cz).some(([day,value])=>(!entry.monthDay||day.endsWith(entry.monthDay))&&value.holidays.some(event=>event.name===entry.matchName)),entry.id);
 }
}
let reads=0;
const scope={fetch:async()=>{reads++;return {ok:true,json:async()=>catalog};}};
scope.window=scope;
vm.runInNewContext(fs.readFileSync(new URL('../editorial-catalog.js',import.meta.url),'utf8'),scope);
const api=scope.EduvizeEditorialCatalog;
assert.equal((await api.name(' xenie ','cz')).title,'Xenie');
assert.equal((await api.name('Xenie','sk')),null);
assert.equal((await api.events('2026-05-08',[{name:'Den vítězství'}],'cz'))[0].title,'Den vítězství');
assert.equal((await api.events('2026-05-08',[{name:'Jiný svátek'}],'cz')).length,0);
assert.equal(reads,1);
assert.equal(api.asProfile(await api.name('Xenie','cz')).sentences.length,7);
console.log(`Editorial catalog: ${catalog.entries.length} verified entries, calendar matches, single fetch`);
