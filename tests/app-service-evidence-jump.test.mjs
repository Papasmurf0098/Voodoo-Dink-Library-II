import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const jump='[data-action="service-evidence-jump"]',back='[data-action="service-evidence-return"]';
test('conditional bottle and recipe discrepancy jump to latest exact source review and back',async()=>{
 for(const id of ['bakers-7-year-single-barrel-bourbon','the-big-lebowski','blantons-single-barrel-voodoo-private-barrel-selection']){
  const ui=await mount('?drink='+id);try{
   const button=ui.$(jump),sources=ui.$('#profileSources'),evidence=ui.$('#latestEvidence');assert.ok(button,id);assert.equal(sources.open,false);assert.equal(button.getAttribute('aria-expanded'),'false');
   assert.equal(button.getAttribute('aria-controls'),'profileSources');
   const links=[...evidence.querySelectorAll('a')].map(a=>a.href);assert.ok(links.length,id);const storage=JSON.stringify(ui.win.localStorage),url=ui.win.location.href;
   ui.click(jump);assert.equal(sources.open,true);assert.equal(button.getAttribute('aria-expanded'),'true');assert.equal(ui.win.document.activeElement,ui.$('#latestEvidenceTitle'));
   assert.deepEqual([...evidence.querySelectorAll('a')].map(a=>a.href),links);
   assert.equal(ui.$(back).getAttribute('aria-controls'),'profileService');ui.click(back);assert.equal(ui.win.document.activeElement,button);
   assert.equal(ui.win.location.href,url);assert.equal(JSON.stringify(ui.win.localStorage),storage);
   sources.open=false;sources.dispatchEvent(new ui.win.Event('toggle'));assert.equal(button.getAttribute('aria-expanded'),'false');
  }finally{ui.close();}
 }
});
test('standard source-backed profile stays uncluttered and source jump is not stale across profiles',async()=>{
 const ui=await mount('?drink=1792-small-batch');try{assert.equal(ui.$(jump),null);assert.equal(ui.$(back),null);assert.ok(ui.$('#latestEvidence'));}finally{ui.close();}
 const other=await mount('?drink=bakers-7-year-single-barrel-bourbon');try{const control=other.$(jump);assert.ok(control);other.click('.profile-back');await until(()=>other.$('#profileLayer').getAttribute('aria-hidden')==='true');control.click();assert.equal(other.$('#profileLayer').getAttribute('aria-hidden'),'true');}finally{other.close();}
});
test('evidence open state and expanded control restore in same-tab reload',async()=>{
 let ui=await mount('?drink=bakers-7-year-single-barrel-bourbon'),initialHistory,url;
 try{ui.click(jump);assert.equal(ui.win.history.state.voodoo.researchOpen,true);initialHistory=structuredClone(ui.win.history.state);url=ui.win.location.search;}finally{ui.close();}
 ui=await mount(url,{initialHistory});try{assert.equal(ui.$('#profileSources').open,true);assert.equal(ui.$(jump).getAttribute('aria-expanded'),'true');ui.click(back);assert.equal(ui.win.document.activeElement,ui.$(jump));}finally{ui.close();}
});
