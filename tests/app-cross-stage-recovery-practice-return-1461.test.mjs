import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const primary='Which bourbons have vanilla in the aroma and mint on the palate?',independent='Which whiskeys have pineapple in independent aroma notes and cinnamon in independent finish notes?';
const route=q=>'?menu=listed&q='+encodeURIComponent(q),restore='#strengthTastingRecoveryReturn',start='[data-action="study-start"]';
const inspect='[data-action="study-open-profile"]',reveal='[data-action="study-reveal"]',pause='[data-action="study-exit"]';
for(const [kind,q,stage] of [['primary',primary,'Palate'],['independent',independent,'Additional aroma']]){
 test(kind+' one-stage alternative remains restorable after revealed practice profile inspection and same-tab back/reload',async()=>{
  let u=await mount(route(q));let target,saved,origin,before,storage,answer,marker;
  try{
   const beforeBoth=u.win.location.href,choice=[...u.win.document.querySelectorAll('[data-action="choose-cross-stage-phrase"]')].find(b=>b.dataset.stage===stage);
   choice.click();await until(()=>!u.$(restore).hidden);origin=u.win.location.href;marker=structuredClone(u.win.history.state.voodoo.strengthTastingRecoveryReturn);assert.equal(marker.originRoute,beforeBoth.slice(u.win.location.origin.length));
   u.click(start);assert.equal(u.$(restore).hidden,true);u.click(reveal);answer=u.$('#studyAnswer').textContent;u.click(inspect);await until(()=>u.$('.profile-cross-stage-match'));u.click('.profile-back');await until(()=>u.win.location.href===origin);await until(()=>u.win.document.activeElement?.dataset.action==='study-open-profile');
   assert.equal(u.$('#studyAnswer').textContent,answer);assert.deepEqual(u.win.history.state.voodoo.strengthTastingRecoveryReturn,marker);
   u.click(pause);await until(()=>!u.$(restore).hidden);assert.match(u.$('#strengthTastingRecoveryNotice').textContent,/one stage only, not both/i);
   u.click(restore);await until(()=>u.win.location.href===beforeBoth);await until(()=>u.win.document.activeElement?.dataset.stage===stage);
   assert.match(u.$('.empty-state h2').textContent,/No profile matches both exact stages/);
   const again=[...u.win.document.querySelectorAll('[data-action="choose-cross-stage-phrase"]')].find(b=>b.dataset.stage===stage);
   again.click();await until(()=>!u.$(restore).hidden);u.click(start);assert.equal(u.$('#studyAnswer').textContent,answer);
   u.click(inspect);u.click('.profile-back');await until(()=>u.win.location.href===origin);await until(()=>u.win.document.activeElement?.dataset.action==='study-open-profile');
   before=structuredClone(u.win.history.state);u.click(inspect);target=u.win.location.search;saved=structuredClone(u.win.history.state);storage=Object.fromEntries(Object.entries(u.win.sessionStorage));u.close();
   u=await mount(target,{sessionStorage:storage,initialHistory:saved,initialBackEntry:{route:origin,state:before}});assert.equal(u.$('#studyAnswer').textContent,answer);u.click('.profile-back');await until(()=>u.win.location.href===origin);await until(()=>u.win.document.activeElement?.dataset.action==='study-open-profile');
   u.click(pause);await until(()=>!u.$(restore).hidden);assert.match(u.$('#strengthTastingRecoveryNotice').textContent,/one stage only, not both/i);assert.deepEqual(u.win.history.state.voodoo.strengthTastingRecoveryReturn,marker);
   // The fixture seeds only one previous history entry after reload. The
   // actual restore was exercised above with the complete history stack.
   assert.equal(u.$(restore).disabled,false);
  }finally{u.close();}
 });
}
test('an unrelated query removes the old restoration marker even after an exact one-stage practice round',async()=>{
 const u=await mount(route(primary));try{u.click('[data-action="choose-cross-stage-phrase"][data-stage="Palate"]');await until(()=>!u.$(restore).hidden);u.click(start);u.click(reveal);u.click(pause);
  const input=u.$('#searchInput');input.value='Bellini';input.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));assert.equal(u.$(restore).hidden,true);assert.equal(u.win.history.state.voodoo.strengthTastingRecoveryReturn,null);
 }finally{u.close();}
});
