import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {test} from 'node:test';

class Element {
 constructor(tag='div'){this.tagName=tag;this.className='';this.children=[];this.value='';this.dataset={};this.classList={add(){},remove(){},contains:name=>name==='calendar-reading'};}
 get textContent(){return this.children.length?this.children.map(child=>child.textContent).join(''):this.value;}
 set textContent(value){this.value=String(value);this.children=[];}
 append(child){this.children.push(child);this.value='';}
 replaceChildren(...children){this.children=children;this.value='';}
 querySelector(selector){const name=selector.slice(1);return this.children.find(child=>child.className===name)||null;}
 closest(){return null;}
}

test('multiple names retain their text while each gains its own row in narrow output',()=>{
 const host=new Element();host.id='names';host.textContent='Vratislav, Vratislava';
 const card=new Element();
 const body={classList:{contains:name=>name==='calendar-reading'},dataset:{holidaysNarrow:'true',holidaysWide:'false'}};
 const document={body,fonts:{ready:new Promise(()=>{})},addEventListener(){},createElement:tag=>new Element(tag),getElementById:id=>id==='names'?host:id==='names-card'?card:null,querySelectorAll:()=>[]};
 const window={addEventListener(){},EduvizeOutputModes:{mode:()=> 'nsp',isInteractive:()=>false},EduvizeHolidaysLayout:{geometry:()=>({width:872,height:1672})}};
 runInNewContext(readFileSync(new URL('../name-profiles.js',import.meta.url),'utf8'),{window,document,requestAnimationFrame(){}});
 window.EduvizeNameProfiles.bindInteractiveNames();
 assert.equal(host.textContent,'Vratislav, Vratislava');
 assert.deepEqual(host.children.map(child=>child.className),['calendar-name-item','calendar-name-separator','calendar-name-item']);
});
