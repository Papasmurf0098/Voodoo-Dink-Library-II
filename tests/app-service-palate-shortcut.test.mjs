import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
test('service brief opens the one existing palate disclosure directly and returns to the exact shortcut',async()=>{
 const ui=await mount('?drink=makers-mark-46&dish=roast-chicken&family=Whiskey');
 try{
  const original=ui.win.location.href;
  const shortcut=ui.$('#profileService [data-profile-section="profilePalateSearch"]');
  assert.ok(shortcut);assert.match(shortcut.textContent,/Find drinks by a palate note/i);assert.equal(shortcut.getAttribute('aria-controls'),'profilePalateSearch');
  assert.equal(ui.win.document.querySelectorAll('#profilePalateSearch').length,1);
  assert.equal(ui.$('#profilePalateSearch').open,false);
  shortcut.click();
  assert.equal(ui.$('#profilePalateSearch').open,true);
  assert.equal(ui.win.document.activeElement,ui.$('#profilePalateSearch > summary'));
  assert.match(ui.$('[data-palate-dish="roast-chicken"][data-note="cinnamon"]').textContent,/9 profiles/);
  const back=ui.$('#profilePalateSearch [data-service-palate-return]');assert.ok(back);
  back.click();assert.equal(ui.win.document.activeElement,shortcut);
  assert.equal(ui.win.location.href,original);
  assert.equal(ui.win.document.querySelectorAll('#profilePalateSearch').length,1);
  shortcut.click();ui.click('[data-palate-dish="roast-chicken"][data-note="cinnamon"]');
  assert.equal(ui.$('#resultCount').textContent,'9 profiles');
  ui.click('[data-action="return-pairing-profile"]');await until(()=>ui.win.document.activeElement.dataset.note==='cinnamon');
  assert.equal(ui.win.document.activeElement.dataset.palateDish,'roast-chicken');
 }finally{ui.close();}
});
test('service brief never promises an ordinary palate lookup for conditional or recipe-only origins',async()=>{
 for(const id of ['amador-double-barrel-bourbon','bourbon-peach-tea','bardstown-bourbon-company-cabernet-finished-bourbon']){
  const ui=await mount('?drink='+id);
  try{assert.equal(ui.$('#profileService [data-profile-section="profilePalateSearch"]'),null);assert.equal(ui.$('#profilePalateSearch'),null);}
  finally{ui.close();}
 }
});
test('study inspection never creates a service-palate detour or disturbs revealed card',async()=>{
 const ui=await mount('?family=Whiskey&q=salinity&tasting=1&tastingStage=Palate');
 try{
  ui.click('[data-action="study-start"]');ui.click('[data-action="study-reveal"]');
  const answer=ui.$('#studyAnswer').textContent;
  ui.click('[data-action="study-open-profile"]');
  await until(()=>ui.$('#profileTitle'));
  assert.equal(ui.$('#profileService [data-profile-section="profilePalateSearch"]'),null);
  assert.equal(ui.$('#profilePalateSearch'),null);
  ui.click('.profile-back');
  await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
  assert.equal(ui.$('#studyAnswer').textContent,answer);
 }finally{ui.close();}
});
