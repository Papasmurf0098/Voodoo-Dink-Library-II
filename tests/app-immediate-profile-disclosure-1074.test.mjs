import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
test('closing original training from native summary checkpoints synchronously before queued toggle or pagehide, and keeps exact marker',async()=>{
 const q='Does Black Magic Lemonade list rosemary syrup?',u=await mount('?q='+encodeURIComponent(q));let route,snapshot;
 try{
  u.click('#drinkQuestionJump');await until(()=>u.win.document.activeElement?.dataset.componentSourceHit==='true'&&u.win.history.state.voodoo.trainingOpen===true);
  assert.equal(u.win.history.state.voodoo.trainingOpen,true);const summary=u.$('#profileTraining > summary');summary.focus();summary.click();
  assert.equal(u.$('#profileTraining').open,false);snapshot=structuredClone(u.win.history.state);route=u.win.location.search;
  assert.equal(snapshot.voodoo.trainingOpen,false);assert.equal(u.$('#profileTraining [data-component-source-hit]').textContent,'0.75 oz Rosemary Syrup');
 }finally{u.close();}
 const r=await mount(route,{initialHistory:snapshot});try{assert.equal(r.$('#profileTraining').open,false);assert.equal(r.$('#profileTraining [data-component-source-hit]').textContent,'0.75 oz Rosemary Syrup');assert.notEqual(r.win.document.activeElement,r.$('#profileTraining [data-component-source-hit]'));}finally{r.close();}
});
test('comparison original disclosure checkpoints immediately and no redundant write is triggered by later toggle or repeated pagehide',async()=>{
 const u=await mount('?drink=the-big-lebowski&compare=turbo-lover-espresso-martini');try{
  await until(()=>u.$('#compareTraining'));const b=u.$('#compareTraining > summary');let writes=0;const replace=u.win.history.replaceState.bind(u.win.history);u.win.history.replaceState=(...args)=>{writes++;return replace(...args);};
  b.focus();b.click();assert.equal(u.$('#compareTraining').open,true);assert.equal(u.win.history.state.voodoo.compareTrainingOpen,true);const opened=writes;
  b.click();assert.equal(u.$('#compareTraining').open,false);assert.equal(u.win.history.state.voodoo.compareTrainingOpen,false);assert.equal(writes,opened+1);
  u.win.dispatchEvent(new u.win.Event('pagehide'));assert.equal(writes,opened+1);
 }finally{u.close();}
});
