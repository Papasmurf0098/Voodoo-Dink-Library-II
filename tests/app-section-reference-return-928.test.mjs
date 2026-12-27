import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const jump='#menuSectionQueryJump',back='#menuSectionQueryReturn';
test('exact named cocktail roster has in-app return to the original published chart and alias',async()=>{
 for(const [route,section,count] of [['?q=happy%20hour%20prices','happy-hour',8],['?family=Cocktail&q=bourbon%20bash%20monday','bourbon-bash-monday',1]]){
  const ui=await mount(route);try{const original=ui.win.location.href;ui.click(jump);assert.equal(ui.$('#menuSectionSelect').value,section);assert.equal(ui.$('#resultCount').textContent,count+' profile'+(count===1?'':'s'));assert.equal(ui.$(back).hidden,false);assert.match(ui.$(back).textContent,/Return to published program/);
   ui.click(back);await until(()=>ui.win.location.href===original);assert.equal(ui.$('#dailyDrinkReference').hidden,false);assert.equal(ui.$(back).hidden,true);await until(()=>ui.win.document.activeElement.id==='dailyDrinkReferenceTitle');
  }finally{ui.close();}
 }
});
test('exact named-section query restores previous section and original query, rather than broadening filters',async()=>{
 const ui=await mount('?family=Cocktail&menuSection=happy-hour&q=after%20dinner%20drinks');try{const original=ui.win.location.href;assert.equal(ui.$(jump).hidden,false);ui.click(jump);assert.equal(ui.$(back).hidden,false);assert.match(ui.$(back).textContent,/Restore previous menu search/);ui.click(back);await until(()=>ui.win.location.href===original);assert.equal(ui.$('#menuSectionSelect').value,'happy-hour');assert.equal(ui.$('#searchInput').value,'after dinner drinks');await until(()=>ui.win.document.activeElement.id==='menuSectionQueryJump');}finally{ui.close();}
});
test('direct section, changed sort or active study cannot return to unrelated chart',async()=>{
 let ui=await mount('?family=Cocktail&menuSection=happy-hour');try{assert.equal(ui.$(back).hidden,true);}finally{ui.close();}
 ui=await mount('?q=happy%20hour%20menu');try{ui.click(jump);assert.equal(ui.$(back).hidden,false);ui.click('[data-action="study-start-price"]');assert.equal(ui.$(back).hidden,true);ui.click('[data-action="study-exit"]');assert.equal(ui.$(back).hidden,false);
  ui.click('#filterToggle');const sort=ui.$('#sortSelect');sort.value='name-desc';sort.dispatchEvent(new ui.win.Event('change',{bubbles:true}));assert.equal(ui.$(back).hidden,true);
 }finally{ui.close();}
});
test('chooser → chart → named roster → inspected profile retains both explicit context returns',async()=>{
 const ui=await mount('?family=Cocktail&q=Lavender%20Love');try{
  const origin=ui.win.location.href;ui.click('#filterToggle');ui.click('#programReferenceChooser summary');let sel=ui.$('#programReferenceSelect');sel.value='happy hour menu';sel.dispatchEvent(new ui.win.Event('change',{bubbles:true}));ui.click('#programReferenceOpen');
  const chart=ui.win.location.href;ui.click(jump);assert.equal(ui.$(back).hidden,false);ui.click('.card-open');await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='false');ui.click('.profile-back');await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');assert.equal(ui.$(back).hidden,false);
  ui.click(back);await until(()=>ui.win.location.href===chart);assert.equal(ui.$('#programSearchReturn').hidden,false);ui.click('#programSearchReturn');await until(()=>ui.win.location.href===origin);assert.equal(ui.$('#searchInput').value,'Lavender Love');
 }finally{ui.close();}
});
