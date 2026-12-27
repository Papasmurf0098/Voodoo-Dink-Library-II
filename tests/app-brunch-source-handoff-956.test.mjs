import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const link='#relatedBeverageProgram';
test('weekend question links to separately recorded bucket source and returns through both exact query detours',async()=>{
 const ui=await mount('?family=Wine&dish=raw-oysters');try{
  const Real=ui.win.Date;ui.win.Date=class extends Real{constructor(...args){super(...(args.length?args:['2026-12-27T16:00:00Z']));}};
  const words="What are today's drink specials?",f=ui.$('#searchInput');f.value=words;f.dispatchEvent(new ui.win.Event('input',{bubbles:true}));ui.$('#librarySearch').dispatchEvent(new ui.win.Event('submit',{bubbles:true,cancelable:true}));
  const original=ui.win.location.href;ui.click('#venueDayQueryJump');const brunch=ui.win.location.href;
  assert.match(ui.$('#dailyDrinkReferenceRows').textContent,/17\.99.*unit not restated/);
  assert.equal(ui.$(link).hidden,false);assert.match(ui.$(link).textContent,/Separate.*High Noon buckets.*1 source row/i);
  ui.click(link);assert.match(ui.$('#dailyDrinkReferenceRows').textContent,/High Noon buckets \(5\).*\$20.*Not bottomless.*flavors not specified/);assert.doesNotMatch(ui.$('#dailyDrinkReferenceRows').textContent,/17\.99/);assert.equal(ui.$(link).hidden,true);assert.equal(ui.$('#dishSelect').value,'raw-oysters');
  ui.click('#programSearchReturn');await until(()=>ui.win.location.href===brunch);await until(()=>ui.win.document.activeElement.id==='relatedBeverageProgram');assert.equal(ui.$(link).hidden,false);
  ui.click('#programSearchReturn');await until(()=>ui.win.location.href===original);assert.equal(f.value,words);assert.equal(ui.$('#dishSelect').value,'raw-oysters');
 }finally{ui.close();}
});
test('direct bucket query offers separate bottomless reference; unrelated and private searches do not',async()=>{
 const ui=await mount('?q=high%20noon%20buckets');try{assert.equal(ui.$(link).hidden,false);assert.match(ui.$(link).textContent,/Separate.*Brunch Special.*1 source row/);ui.click(link);assert.match(ui.$('#dailyDrinkReferenceRows').textContent,/17\.99/);assert.equal(ui.$(link).hidden,true);}finally{ui.close();}
 for(const route of ['?q=happy%20hour%20menu','?q=High%20Noon%20Black%20Cherry','?scope=favorites&q=high%20noon%20buckets']){const u=await mount(route);try{assert.equal(u.$(link).hidden,true);}finally{u.close();}}
});
