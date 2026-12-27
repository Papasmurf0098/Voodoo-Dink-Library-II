import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';

test('generic today specials presents separate food and beverage choices, refreshing both at venue midnight',async()=>{
 const ui=await mount('?family=Wine&dish=raw-oysters');try{
  const Real=ui.win.Date;let now='2026-12-27T16:00:00Z';ui.win.Date=class extends Real{constructor(...args){super(...(args.length?args:[now]));}};
  const words="What are today's specials?",f=ui.$('#searchInput');f.value=words;f.dispatchEvent(new ui.win.Event('input',{bubbles:true}));ui.$('#librarySearch').dispatchEvent(new ui.win.Event('submit',{bubbles:true,cancelable:true}));
  const drink=ui.$('#venueDayQueryJump'),food=ui.$('#foodProgramQueryJump'),origin=ui.win.location.href;
  assert.equal(drink.hidden,false);assert.equal(food.hidden,false);assert.match(drink.textContent,/Recorded Sunday.*Beverage.*Brunch Special.*source row.*confirm current service/i);assert.match(food.textContent,/Recorded Sunday.*Brunch menu.*dishes.*standalone brunch references.*confirm current service/i);
  assert.equal(ui.$('#dailyDrinkReference').hidden,true);assert.equal(ui.$('#dishLookup').open,false);
  now='2026-12-28T05:05:00Z';ui.click('#venueDayQueryJump');assert.equal(ui.win.location.href,origin);assert.match(drink.textContent,/Recorded Monday.*Bourbon Bash/i);assert.match(food.textContent,/Recorded Monday.*You Pick 2/i);
  ui.click('#venueDayQueryJump');assert.match(ui.$('#dailyDrinkReferenceTitle').textContent,/Bourbon Bash.*3 source rows/);ui.click('#programSearchReturn');await until(()=>ui.win.location.href===origin);await until(()=>ui.win.document.activeElement.id==='venueDayQueryJump');
  assert.equal(f.value,words);assert.equal(ui.$('#dishSelect').value,'raw-oysters');assert.equal(food.hidden,false);ui.click('#foodProgramQueryJump');assert.equal(ui.$('#dishServiceSelect').value,'program:you-pick-2');assert.equal(ui.win.location.href,origin);ui.click('#foodProgramQueryReturn');assert.equal(ui.win.document.activeElement.id,'foodProgramQueryJump');
 }finally{ui.close();}
});
test('generic today specials has no chooser for private collections or unsupported phrases',async()=>{
 for(const route of ['?scope=favorites&q=Today%27s%20specials','?q=Are%20today%27s%20specials%20available%3F','?q=Today%27s%20specials%20and%20oysters']){
  const ui=await mount(route);try{assert.equal(ui.$('#venueDayQueryJump').hidden,true);assert.equal(ui.$('#foodProgramQueryJump').hidden,true);}finally{ui.close();}
 }
});

test('generic food action refreshes the paired beverage choice before entering either route',async()=>{
 const ui=await mount();try{
  const Real=ui.win.Date;let now='2026-12-27T16:00:00Z';ui.win.Date=class extends Real{constructor(...args){super(...(args.length?args:[now]));}};
  const f=ui.$('#searchInput');f.value="Today's specials";f.dispatchEvent(new ui.win.Event('input',{bubbles:true}));ui.$('#librarySearch').dispatchEvent(new ui.win.Event('submit',{bubbles:true,cancelable:true}));
  now='2026-12-28T05:05:00Z';ui.click('#foodProgramQueryJump');assert.equal(ui.$('#dishLookup').open,false);assert.match(ui.$('#venueDayQueryJump').textContent,/Recorded Monday.*Bourbon Bash/);assert.match(ui.$('#foodProgramQueryJump').textContent,/Monday.*You Pick 2/);
  ui.click('#foodProgramQueryJump');assert.equal(ui.$('#dishServiceSelect').value,'program:you-pick-2');
 }finally{ui.close();}
});
