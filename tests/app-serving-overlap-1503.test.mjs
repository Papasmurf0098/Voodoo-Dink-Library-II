import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
test('an unscoped regular portion compared with its own documented meal identifies the overlap and displays the reference once',async()=>{
 for(const q of ['Compare portion sizes of Filet and Filet at dinner','Compare portion sizes of Filet at dinner and Filet','Compare portion sizes of Avocado Toast and Avocado Toast at brunch']){
  const u=await mount('?family=Wine&dish=raw-oysters&q='+encodeURIComponent(q));try{
   await until(()=>!u.$('#foodProgramQueryJump').hidden);const b=u.$('#foodProgramQueryJump'),meal=q.includes('Filet')?'Dinner':'Brunch';assert.match(b.textContent,new RegExp(meal+' already included','i'));
   u.click('#foodProgramQueryJump');const p=u.$('#dishNamedPriceReference');assert.match(p.textContent,new RegExp(meal+' already included','i'));assert.equal(p.querySelectorAll('.serving-comparison-card').length,1);assert.match(p.textContent,/not a second independent portion/i);assert.equal(p.querySelectorAll('a[href="https://voodoobayou.com/menu/"]').length,1);
   assert.equal(u.$('#dishSelect').value,'raw-oysters');assert.equal(new URL(u.win.location.href).searchParams.get('family'),'Wine');u.click('#foodProgramQueryReturn');assert.equal(u.win.document.activeElement,b);
  }finally{u.close();}
 }
});
test('separate exact meals retain both dated cards but do not frame identical recorded wording as independent preparation confirmation',async()=>{
 const u=await mount('?q='+encodeURIComponent('Compare portion sizes of Filet at lunch and Filet at dinner'));try{
  await until(()=>!u.$('#foodProgramQueryJump').hidden);u.click('#foodProgramQueryJump');const p=u.$('#dishNamedPriceReference');assert.equal(p.querySelectorAll('.serving-comparison-card').length,2);assert.match(p.textContent,/same recorded wording and source.*not independent preparation confirmation/is);
 }finally{u.close();}
});
test('unscoped versus missing meal and ordinary versus special remain distinct comparisons',async()=>{
 for(const [q,pattern] of [['Compare portion sizes of Filet and Filet at brunch',/No recorded regular portion.*Brunch/is],['Compare portion sizes of Cajun Tomahawk and Thursday Tomahawk',/Cut size and accompaniments not restated/is]]){
  const u=await mount('?q='+encodeURIComponent(q));try{await until(()=>!u.$('#foodProgramQueryJump').hidden);u.click('#foodProgramQueryJump');const p=u.$('#dishNamedPriceReference');assert.equal(p.querySelectorAll('.serving-comparison-card').length,2);assert.match(p.textContent,pattern);assert.doesNotMatch(p.textContent,/already included|not independent preparation confirmation/i);}finally{u.close();}
 }
});
test('a collapsed overlap restores as one exact reference after reload and does not activate the two-column layout',async()=>{
 const route='?family=Wine&dish=raw-oysters&q='+encodeURIComponent('Compare portion sizes of Filet and Filet at dinner');let saved,u=await mount(route);
 try{await until(()=>!u.$('#foodProgramQueryJump').hidden);assert.equal(u.$('#foodProgramQueryJump').dataset.count,'1');u.click('#foodProgramQueryJump');const p=u.$('#dishNamedPriceReference');assert.equal(p.closest('.pairing-finder').classList.contains('has-scoped-comparison'),false);assert.equal(p.getAttribute('aria-label'),'Recorded portion reference');saved=structuredClone(u.win.history.state);}finally{u.close();}
 u=await mount(route,{initialHistory:saved});try{await until(()=>!u.$('#dishNamedPriceReference').hidden);const p=u.$('#dishNamedPriceReference');assert.equal(p.querySelectorAll('.serving-comparison-card').length,1);assert.match(p.textContent,/Dinner already included/);assert.equal(u.$('#dishSelect').value,'raw-oysters');}finally{u.close();}
});
