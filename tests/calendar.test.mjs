import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const admin=fs.readFileSync(new URL('../config.html',import.meta.url),'utf8');
const loader=html.slice(html.indexOf('let calendarPromise;'),html.indexOf('</script>',html.indexOf('let calendarPromise;')));
let requests=0;const records={cz:{'2026-10-30':{nameday:'Tadeáš',holidays:[]}}};
const scope={fetch:async()=>{requests++;if(requests===1)throw Error('offline');return {ok:true,json:async()=>records}}};
vm.runInNewContext(loader,scope);
await assert.rejects(scope.calendarDay('cz','2026-10-30'));
const [one,two]=await Promise.all([scope.calendarDay('cz','2026-10-30'),scope.calendarDay('cz','2026-10-30')]);assert.equal(one,two);assert.equal(one.nameday,'Tadeáš');assert.equal(requests,2);
await assert.rejects(scope.calendarDay('cz','2099-01-01'));
assert.ok(!html.includes('window.fetch='));assert.ok(!html.includes('<style'));assert.ok(html.includes('design-system/holidays-visual.css?v='));assert.ok(admin.includes('id="saveSettings"'));
console.log('Calendar retries failed loads, shares successful loads, reports missing dates, and uses external shared styling.');

// Namedays and calendar observances must not replace each other.
const calendar=JSON.parse(fs.readFileSync(new URL('../calendar.json',import.meta.url),'utf8'));
for(const [date,entry] of Object.entries(calendar.cz).filter(([date])=>date.endsWith('-11-02'))){assert.equal(entry.nameday,'Tobiáš',date);assert.ok(entry.nameday_source);assert.ok(entry.holidays.some(e=>/Dušičky/.test(e.name)&&!e.day_off));}
console.log('November 2 contains Tobias separately from All Souls Day in every supported year.');

// The Czech and Slovak calendars observe the same Western Easter dates.
for (const [czech, slovak] of [
  ['Velký pátek', 'Veľký piatok'],
  ['Velikonoční pondělí', 'Veľkonočný pondelok'],
]) {
  const dates = country => Object.entries(calendar[country])
    .filter(([, day]) => day.holidays.some(holiday => holiday.name === (country === 'cz' ? czech : slovak)))
    .map(([date]) => date).sort();
  assert.deepEqual(dates('sk'), dates('cz'), `${slovak} must match ${czech}`);
}
console.log('Slovak and Czech Good Friday and Easter Monday align in every supported year.');

// Compute Western Easter independently, so matching two equally wrong calendars cannot pass.
function easterSunday(year) {
 const a=year%19,b=Math.floor(year/100),c=year%100,d=Math.floor(b/4),e=b%4;
 const f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3);
 const h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4;
 const l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451);
 const month=Math.floor((h+l-7*m+114)/31),day=(h+l-7*m+114)%31+1;
 return Date.UTC(year,month-1,day);
}
for (const year of Array.from({length:11},(_,index)=>2025+index)) {
 const sunday=easterSunday(year);
 for (const [offset,czech,slovak] of [
  [-2,'Velký pátek','Veľký piatok'],[1,'Velikonoční pondělí','Veľkonočný pondelok']
 ]) {
  const date=new Date(sunday+offset*86400000).toISOString().slice(0,10);
  assert.ok(calendar.cz[date].holidays.some(holiday=>holiday.name===czech),date);
  assert.ok(calendar.sk[date].holidays.some(holiday=>holiday.name===slovak),date);
 }
}
console.log('Both calendars match independently computed Western Easter dates for 2025–2035.');
