import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const prepare='[data-action="compare-study-prepare"]',back='[data-action="return-pairing-profile"]';
const route=(q,left,right)=>'?q='+encodeURIComponent(q)+'&drink='+left+'&compare='+right;
test('reversing displayed columns of an exact proof comparison preserves proof practice and returns to the reversed view',async()=>{
 const u=await mount(route('Which has higher proof Bernheim Original Wheat Whiskey or Mellow Corn?','mellow-corn','bernheim-original-wheat-whiskey'));
 try{await until(()=>u.$('#compareOutput h3'));const b=u.$(prepare);assert.ok(b);assert.match(b.textContent,/reference proof study/);const origin=u.win.location.href;b.click();const start=u.$('[data-action="study-start-strength-source"]');await until(()=>!start.hidden);assert.match(start.textContent,/Study named proof/);assert.equal(u.$('#studyAnswer'),null);assert.match(u.$('#searchInput').value,/Study proof of Mellow Corn and Bernheim Original Wheat Whiskey/);u.click(back);await until(()=>u.win.location.href===origin);await until(()=>u.win.document.activeElement===u.$(prepare));assert.equal(u.$('#compareOutput').dataset.compareId,'bernheim-original-wheat-whiskey');}finally{u.close();}
});
test('reversed explicit comparison with unsupported source does not silently substitute palate practice',async()=>{
 const u=await mount(route('Which has higher ABV Monkey Shoulder or The Glenlivet 12 Year?','the-glenlivet-12-year','monkey-shoulder'));
 try{await until(()=>u.$('#compareOutput h3'));assert.equal(u.$(prepare),null);}finally{u.close();}
});
test('opening a reversed reference comparison from named Study does not offer a nested detour',async()=>{
 const u=await mount(route('Study palate of Eagle Rare 10 Year and Monkey Shoulder','monkey-shoulder','eagle-rare-10-year'));
 try{await until(()=>u.$('#compareOutput h3'));assert.equal(u.$(prepare),null);}finally{u.close();}
});
test('reversed named pairing retains the matching exact return while menu recovery is pending',async()=>{
 const u=await mount(route("How do Monkey Shoulder and Maker's Mark pair with Brick Oven Roasted Chicken?",'makers-mark','monkey-shoulder'));let target,initialHistory,initialBackEntry;
 try{await until(()=>u.$('#compareOutput h3'));const select=u.$('#compareDishSelect');select.value='roast-chicken';select.dispatchEvent(new u.win.Event('change',{bubbles:true}));assert.match(u.$(prepare).textContent,/reviewed dish pairing/);const origin=u.win.location.search;u.click(prepare);target=u.win.location.search;initialHistory=structuredClone(u.win.history.state);assert.equal(initialHistory.voodoo.comparisonStudyReturn.dish,'roast-chicken');assert.equal(initialHistory.voodoo.comparisonStudyReturn.localDish,true);u.win.history.back();await until(()=>u.win.location.search===origin);initialBackEntry={route:origin,state:structuredClone(u.win.history.state)};}finally{u.close();}
 const {readFileSync}=await import('node:fs');const {root}=await import('./app-fixture.mjs');let release;const pending=new Promise(r=>release=r),food=()=>new Response(readFileSync(new URL('data/food.json',root),'utf8'));
 const v=await mount(target,{initialHistory,initialBackEntry,fetch:async p=>p.endsWith('food.json')?pending:new Response(readFileSync(new URL(p,root),'utf8'))});try{assert.equal(v.$(back).hidden,true);assert.ok(v.win.history.state.voodoo.comparisonStudyReturn);release(food());await until(()=>!v.$(back).hidden);v.click(back);await until(()=>v.win.document.activeElement===v.$(prepare));assert.equal(v.$('#compareOutput').dataset.compareId,'monkey-shoulder');assert.equal(v.$('#compareDishSelect').value,'roast-chicken');}finally{release(food());v.close();}
});
