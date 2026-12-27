import test from 'node:test';import assert from 'node:assert/strict';import {mount,until,root} from './app-fixture.mjs';import {readFileSync} from 'node:fs';import * as catalog from '../js/catalog.js';
const q=x=>'?q='+encodeURIComponent(x),jump='#drinkQuestionJump',note='#profileMenuAvailability';
test('unique historical drink availability is a dated evidence gap, never current discontinuation or out-of-stock',async()=>{
 for(const [name,id,date] of [['Plymouth Gin','plymouth-gin','2026-09-06'],['Pimp Chalice','pimp-chalice','2026-09-07']]){
  const u=await mount(q('Is '+name+' available?'));try{const b=u.$(jump);assert.equal(b.hidden,false);assert.equal(b.dataset.drink,id);assert.match(b.textContent,/Not found on retrieved menu/i);assert.ok(b.textContent.includes(date));assert.match(b.textContent,/not confirmed discontinuation.*stock or service not confirmed/i);assert.doesNotMatch(b.textContent,/out of stock|currently unavailable|discontinued/i);
   b.click();await until(()=>u.win.document.activeElement.id==='profileMenuAvailability');assert.match(u.$(note).textContent,/Not found on retrieved menu.*not confirmed discontinuation/is);assert.equal(u.$(note).querySelector('a').getAttribute('href'),'https://voodoobayou.com/menu/');assert.equal(u.$('[data-menu-availability-qualifier]'),null);u.click('.profile-back');await until(()=>u.win.document.activeElement===u.$(jump));
  }finally{u.close();}
 }
});
test('historical availability can clear just menu filter explicitly, but other direct questions never infer historical availability',async()=>{
 const u=await mount(q('Is Plymouth Gin limited?')+'&menu=listed&family=Spirit');try{assert.equal(u.$(jump).hidden,true);assert.equal(u.$('#drinkQuestionFilterRecovery').dataset.filter,'menu');u.click('#drinkQuestionFilterRecovery');assert.equal(u.$(jump).dataset.drink,'plymouth-gin');assert.equal(new URL(u.win.location.href).searchParams.get('family'),'Spirit');assert.match(u.$(jump).textContent,/not found on retrieved menu/i);assert.doesNotMatch(u.$(jump).textContent,/limited-availability marker recorded/);}finally{u.close();}
 const v=await mount(q('How strong is Plymouth Gin?'));try{assert.equal(v.$(jump).hidden,true);}finally{v.close();}
 const w=await mount(q('Is Plymouth available?'));try{assert.equal(w.$(jump).hidden,true);}finally{w.close();}
});
test('availability-specific identity lookup rejects collision across current and historical, aliases and duplicates are scoped',()=>{
 const es=catalog.normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));assert.equal(typeof catalog.resolveExactAvailabilityDrink,'function');
 const found=catalog.resolveExactAvailabilityDrink(es,'plymouth gin');assert.equal(found.id,'plymouth-gin');assert.equal(catalog.resolveExactListedDrink(es,'plymouth gin'),null);
 const historical=es.filter(e=>e.menu?.status==='not-found'&&!e.duplicateOf);assert.equal(historical.length,6);for(const e of historical){const name=catalog.normalizeText(e.name);assert.equal(catalog.resolveExactAvailabilityDrink(es,name),e);assert.equal(catalog.resolveExactListedDrink(es,name),null);}
 const a={id:'current',name:'First',aliases:['shared'],menu:{status:'listed'}},b={id:'historical',name:'Old',aliases:['shared'],menu:{status:'not-found'}},dupe={id:'duplicate',name:'Duplicate',duplicateOf:'current',menu:{status:'listed'}};
 assert.equal(catalog.resolveExactAvailabilityDrink([a,b,dupe],'shared'),null);assert.equal(catalog.resolveExactAvailabilityDrink([a,b,dupe],'old'),b);assert.equal(catalog.resolveExactAvailabilityDrink([a,b,dupe],'duplicate'),null);
});
test('same-tab historical evidence inspection reload retains exact source-note focus',async()=>{
 const u=await mount(q('Is Plymouth Gin available?'));const backRoute=u.win.location.search;let route,initialHistory,initialBackEntry;
 try{u.click(jump);await until(()=>u.win.document.activeElement.id==='profileMenuAvailability');route=u.win.location.search;initialHistory=structuredClone(u.win.history.state);u.win.history.back();await until(()=>!u.$('#profileLayer').classList.contains('is-open'));initialBackEntry={route:backRoute,state:structuredClone(u.win.history.state)};}finally{u.close();}
 const v=await mount(route,{initialHistory,initialBackEntry});try{await until(()=>v.win.document.activeElement.id==='profileMenuAvailability');assert.match(v.$(note).textContent,/Not found on retrieved menu/i);v.click('.profile-back');await until(()=>v.win.document.activeElement===v.$(jump));}finally{v.close();}
});
