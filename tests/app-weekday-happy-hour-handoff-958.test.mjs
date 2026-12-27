import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const link='#relatedBeverageProgram';
test('recorded Bourbon Bash and Fat Tuesday references link to independent Happy Hour bar-only source, never merged eligibility',async()=>{
 for(const [query,rate] of [['bourbon bash drinks',/Half off.*dine-in only/],['fat tuesday drinks',/Hurricanes.*\$6.*dine-in only/]]){
  const ui=await mount('?family=Wine&dish=raw-oysters&q='+encodeURIComponent(query));try{
   const origin=ui.win.location.href;assert.match(ui.$('#dailyDrinkReferenceRows').textContent,rate);assert.equal(ui.$(link).hidden,false);assert.match(ui.$(link).textContent,/Separate Happy Hour reference \(6 source rows\)/);
   ui.click(link);assert.match(ui.$('#dailyDrinkReferenceTitle').textContent,/Happy Hour.*6 source rows/);assert.match(ui.$('#dailyDrinkReferenceWindow').textContent,/bar only.*Mon–Fri open–7 PM/i);assert.doesNotMatch(ui.$('#dailyDrinkReferenceRows').textContent,/Bourbon Bash Mondays|Fat Tuesdays/);assert.equal(ui.$('#dishSelect').value,'raw-oysters');
   ui.click('#programSearchReturn');await until(()=>ui.win.location.href===origin);await until(()=>ui.win.document.activeElement.id==='relatedBeverageProgram');assert.equal(ui.$('#searchInput').value,query);assert.match(ui.$('#dailyDrinkReferenceRows').textContent,rate);
  }finally{ui.close();}
 }
});
test('direct Happy Hour and unrelated daily chart do not infer a Monday or Tuesday promotion',async()=>{
 for(const q of ['happy hour menu','daily drink specials','monthly whiskey flights']){const ui=await mount('?q='+encodeURIComponent(q));try{assert.equal(ui.$(link).hidden,true);}finally{ui.close();}}
});
