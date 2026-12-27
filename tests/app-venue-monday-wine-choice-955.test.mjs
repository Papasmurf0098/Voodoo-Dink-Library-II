import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
function clock(ui,date){const Real=ui.win.Date;let now=date;ui.win.Date=class extends Real{constructor(...args){super(...(args.length?args:[now]));}};return value=>now=value;}
function submit(ui,words){const f=ui.$('#searchInput');f.value=words;f.dispatchEvent(new ui.win.Event('input',{bubbles:true}));ui.$('#librarySearch').dispatchEvent(new ui.win.Event('submit',{bubbles:true,cancelable:true}));}
const jump='#menuSectionQueryJump';
test('Monday drink question includes separate exact selected-bottle wine roster as well as Bourbon Bash reference',async()=>{
 const ui=await mount('?family=Wine');try{
  clock(ui,'2026-12-28T17:00:00Z');const words="What are today's drink specials?";submit(ui,words);const origin=ui.win.location.href;
  assert.match(ui.$('#venueDayQueryJump').textContent,/Monday.*Bourbon Bash.*3 source rows/);
  assert.equal(ui.$(jump).hidden,false);assert.match(ui.$(jump).textContent,/Recorded Monday.*wine special.*11 profiles.*confirm current service/i);
  assert.equal(ui.win.document.activeElement.id,'venueDayQueryJump');ui.click(jump);assert.equal(ui.$('#resultCount').textContent,'11 profiles');assert.equal(ui.$('#menuSectionSelect').value,'monday-wines');assert.match(ui.$('#menuSectionScope').textContent,/50% off selected bottles/i);assert.equal(ui.$('[data-card-id="chalk-hill"]'),null);
  ui.click('#menuSectionQueryReturn');await until(()=>ui.win.location.href===origin);await until(()=>ui.win.document.activeElement.id==='menuSectionQueryJump');assert.equal(ui.$('#searchInput').value,words);assert.equal(new URL(ui.win.location.href).searchParams.get('family'),'Wine');
 }finally{ui.close();}
});
test('a new venue day refreshes the Monday wine choice in either direction without ever activating stale Monday roster',async()=>{
 const ui=await mount('?family=Wine');try{
  const set=clock(ui,'2026-12-27T17:00:00Z');submit(ui,"Today's specials");assert.equal(ui.$(jump).hidden,true);const origin=ui.win.location.href;set('2026-12-28T05:05:00Z');ui.win.document.dispatchEvent(new ui.win.Event('visibilitychange'));assert.equal(ui.$(jump).hidden,false);
  set('2026-12-29T05:05:00Z');ui.click(jump);assert.equal(ui.win.location.href,origin);assert.equal(ui.$(jump).hidden,true);assert.match(ui.$('#venueDayQueryJump').textContent,/Tuesday.*Fat Tuesday/);assert.match(ui.$('#foodProgramQueryJump').textContent,/Tuesday.*Fat Tuesday/);assert.equal(ui.$('#menuSectionSelect').value,'');
 }finally{ui.close();}
});
test('food-only day query and incompatible beverage filters never advertise an unreviewed wine roster',async()=>{
 for(const [route,words] of [['?family=Wine',"Today's food specials"],['?family=Cocktail',"Today's drink specials"],['?scope=favorites',"Today's specials"]]){
  const ui=await mount(route);try{clock(ui,'2026-12-28T17:00:00Z');submit(ui,words);assert.equal(ui.$(jump).hidden,true);}finally{ui.close();}
 }
});
