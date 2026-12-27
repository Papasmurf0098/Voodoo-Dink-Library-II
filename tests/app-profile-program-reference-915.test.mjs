import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const jump='[data-action="browse-beverage-program"]',back='[data-action="return-pairing-profile"]';
test('ambiguous profile group rate opens the exact reference, then returns to the same profile and original filters',async()=>{
 const ui=await mount('?family=Cocktail&q=frozen&drink=frozen-hurricane');try{
  const original=ui.win.location.href;assert.ok(ui.$(jump));assert.match(ui.$(jump).textContent,/Fat Tuesdays/i);
  ui.click(jump);await until(()=>ui.win.document.activeElement.id==='dailyDrinkReferenceTitle');
  assert.equal(ui.$('#searchInput').value,'fat tuesday drinks');
  assert.equal(ui.$('#dailyDrinkReference').hidden,false);assert.match(ui.$('#dailyDrinkReference').textContent,/Hurricanes.*\$6.*Frozen version not specified/is);
  assert.equal(ui.$('#menuSectionQueryJump').hidden,true);assert.equal(ui.$(back).hidden,false);assert.match(ui.$(back).textContent,/Return to Frozen Hurricane/i);
  ui.click(back);await until(()=>ui.win.location.href===original&&ui.win.document.activeElement?.matches(jump));assert.equal(ui.$('#searchInput').value,'frozen');
 }finally{ui.close();}
});
test('brand-context shortcuts map to only existing program rows; unrelated profiles never get one',async()=>{
 for(const [id,query,count] of [['high-noon-black-cherry','high noon buckets',1],['planteray-3-stars','happy hour menu',6],['house-old-fashioned','bourbon bash drinks',3]]){
  const ui=await mount('?drink='+id);try{assert.ok(ui.$(jump));ui.click(jump);assert.equal(ui.$('#searchInput').value,query);assert.equal(ui.$('#dailyDrinkReferenceRows').children.length,count);assert.equal(ui.$(back).hidden,false);
   const field=ui.$('#searchInput');field.value='gin';field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));await until(()=>ui.$(back).hidden);assert.equal(ui.$('#dailyDrinkReference').hidden,true);
  }finally{ui.close();}
 }
 const other=await mount('?drink=stella');try{assert.equal(other.$(jump),null);}finally{other.close();}
});
test('program return is hidden during practice and restored on explicit pause',async()=>{
 const ui=await mount('?drink=frozen-hurricane');try{ui.click(jump);const result=ui.$(back);assert.equal(result.hidden,false);ui.click('[data-action="study-start-price"]');assert.equal(result.hidden,true);
 result.click();assert.ok(ui.$('#studyQuestion'));assert.equal(ui.$('#studyAnswer'),null);
 ui.click('[data-action="study-exit"]');assert.equal(result.hidden,false);ui.click(back);await until(()=>ui.$('#profileTitle').textContent==='Frozen Hurricane');
 }finally{ui.close();}
});
