import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
test('one synchronous food-navigation render reuses the resolved exact prospect for its preview and source reader',async()=>{
 for(const q of ['Compare prices of Filet at dinner and Avocado Toast at brunch','Does Avocado Toast list bacon at brunch?','Is Filet on the brunch menu?','Compare portion sizes of Filet and Filet at dinner']){
  const u=await mount('?family=Wine&dish=raw-oysters&q='+encodeURIComponent(q));try{
   await until(()=>!u.$('#foodProgramQueryJump').hidden);u.click('#foodProgramQueryJump');const p=u.$('#dishNamedPriceReference'),b=u.$('#foodProgramQueryJump'),field=u.$('#dishServiceSelect');assert.equal(p.hidden,false);
   const prior={reader:p.innerHTML,preview:b.textContent,scope:field.value,url:u.win.location.href};
   const doc=u.win.document,original=doc.querySelector.bind(doc);let calls=0;
   doc.querySelector=function(sel){if(sel==='#dishLookup'){const frames=new Error().stack.split('\n');if(frames[2]?.includes('at foodProgramQueryProspect')&&frames.some(f=>f.includes('at renderProgramFoodNavigation')))calls++;}return original(sel);};
   for(let i=0;i<3;i++)field.dispatchEvent(new u.win.Event('change',{bubbles:true}));
   doc.querySelector=original;assert.equal(calls,3,q);assert.deepEqual({reader:p.innerHTML,preview:b.textContent,scope:field.value,url:u.win.location.href},prior,q);
   field.value=prior.scope==='Dinner'?'Lunch':'Dinner';field.dispatchEvent(new u.win.Event('change',{bubbles:true}));assert.equal(p.hidden,true);u.click('#foodProgramQueryJump');assert.equal(p.hidden,false);assert.equal(p.innerHTML,prior.reader);assert.equal(field.value,prior.scope);assert.equal(u.$('#dishSelect').value,'raw-oysters');
  }finally{u.close();}
 }
});
