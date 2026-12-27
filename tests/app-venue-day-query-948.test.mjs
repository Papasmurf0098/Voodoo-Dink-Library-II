import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
import {isVenueDayBeverageQuery,getVenueBeverageDayShortcut,drinkProgramStudyScope} from '../js/catalog.js';
const action='#venueDayQueryJump';
test('explicit today beverage query identifies only a recorded venue weekday intent, never a static chart/current service or generic food question',()=>{
 for(const words of ["today's drink specials","What are today's drink specials?","Show me today's beverage specials"])assert.equal(isVenueDayBeverageQuery(words),true);
 for(const words of ["today's specials","What are today's food specials?","When is happy hour?","Happy Hour today","daily drink specials","todays drink specials and oysters"])assert.equal(isVenueDayBeverageQuery(words),false);
 assert.equal(drinkProgramStudyScope("today's drink specials"),'');assert.equal(getVenueBeverageDayShortcut(new Date('2026-12-27T16:00:00Z')).day,'Sunday');
});
test('typed day action revalidates the venue midnight and opens canonical recorded chart with exact in-app original question return',async()=>{
 const ui=await mount('?family=Wine&dish=raw-oysters');try{
  const Real=ui.win.Date;let now='2026-12-27T16:00:00Z';ui.win.Date=class extends Real{constructor(...args){super(...(args.length?args:[now]));}};
  const words="What are today's drink specials?";const f=ui.$('#searchInput');f.value=words;f.dispatchEvent(new ui.win.Event('input',{bubbles:true}));ui.$('#librarySearch').dispatchEvent(new ui.win.Event('submit',{bubbles:true,cancelable:true}));
  assert.equal(ui.$('#resultCount').textContent,'0 profiles');assert.equal(ui.$(action).hidden,false);assert.match(ui.$(action).textContent,/Recorded Sunday.*Brunch Special.*confirm current service/i);assert.equal(ui.win.document.activeElement.id,'venueDayQueryJump');
  const origin=ui.win.location.href;now='2026-12-28T05:05:00Z';ui.click(action);assert.equal(ui.win.location.href,origin);assert.match(ui.$(action).textContent,/Recorded Monday.*Bourbon Bash/i);
  ui.click(action);assert.match(ui.$('#dailyDrinkReferenceTitle').textContent,/Bourbon Bash.*3 source rows/);assert.equal(ui.$('#dishSelect').value,'raw-oysters');assert.equal(ui.$('#programSearchReturn').hidden,false);ui.click('#programSearchReturn');await until(()=>ui.win.location.href===origin);assert.equal(ui.$('#searchInput').value,words);await until(()=>ui.win.document.activeElement.id==='venueDayQueryJump');assert.equal(ui.$('#dishSelect').value,'raw-oysters');assert.match(ui.$(action).textContent,/Monday/);
 }finally{ui.close();}
});
test('day-source action stays out of private/corpus searches, and pending words disable it immediately',async()=>{
 const privateUI=await mount('?scope=favorites&q=Today%27s%20drink%20specials');try{assert.equal(privateUI.$(action).hidden,true);}finally{privateUI.close();}
 const ui=await mount('?q=Today%27s%20drink%20specials');try{assert.equal(ui.$(action).hidden,false);const f=ui.$('#searchInput');f.value='Cabernet';f.dispatchEvent(new ui.win.Event('input',{bubbles:true}));assert.equal(ui.$(action).hidden,true);ui.$(action).click();await until(()=>new URL(ui.win.location.href).searchParams.get('q')==='Cabernet');assert.equal(ui.$('#dailyDrinkReference').hidden,true);}finally{ui.close();}
});
