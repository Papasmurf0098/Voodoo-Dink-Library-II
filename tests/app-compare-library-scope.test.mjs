import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const scope='[data-action="compare-library-scope"]',dish='[data-action="compare-dish-scope"]';
const choice=id=>'[data-compare-id="'+id+'"]';
function query(ui,q){const input=ui.$('#compareSearch');input.value=q;input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));}
test('exact current service selection can narrow comparison without repeating the library filters',async()=>{
 const ui=await mount('?family=Whiskey&flavor=Smoke&dish=ribeye');
 try{
  assert.equal(ui.$('#resultCount').textContent,'7 profiles');
  ui.click('[data-drink-id="lagavulin-16-year"]');
  await until(()=>ui.$('#profileTitle')?.textContent==='Lagavulin 16 Year');
  ui.$('#profileCompare').open=true;const route=ui.win.location.href;
  assert.equal(ui.$(scope).textContent,'Library matches (6)');
  assert.equal(ui.$(scope).getAttribute('aria-pressed'),'false');
  ui.click(scope);assert.equal(ui.$('#compareResults').children.length,6);
  assert.match(ui.$('#compareStatus').textContent,/6.*current library selection/);
  query(ui,'Laphroaig');assert.ok(ui.$(choice('laphroaig-10-year')));
  ui.click(choice('laphroaig-10-year'));assert.equal(ui.$('#compareOutput').dataset.compareId,'laphroaig-10-year');
  query(ui,'Grey Goose');assert.equal(ui.$(choice('grey-goose-vodka')),null);
  assert.match(ui.$('#compareStatus').textContent,/current library selection.*Turn off/i);
  ui.click(scope);assert.ok(ui.$(choice('grey-goose-vodka')));
  assert.equal(ui.$('#compareOutput').dataset.compareId,'laphroaig-10-year');
  ui.click(scope);query(ui,'Laphroaig');ui.click('[data-action="compare-open-profile"]');
  await until(()=>ui.$('#profileTitle')?.textContent==='Laphroaig 10 Year');ui.win.history.back();
  await until(()=>ui.$('#profileTitle')?.textContent==='Lagavulin 16 Year');
  assert.equal(ui.$(scope).getAttribute('aria-pressed'),'true');
  assert.equal(ui.$('#compareSearch').value,'Laphroaig');
  assert.equal(ui.win.location.href,route);
  assert.equal(ui.$('#dishSelect').value,'ribeye');assert.equal(ui.$('#flavorSelect').value,'Smoke');
 }finally{ui.close();}
});
test('library candidate scope is hidden in an unrestricted or single-profile selection',async()=>{
 for(const url of ['?drink=lagavulin-16-year','?q=Bardstown+Cabernet']){
  const ui=await mount(url);
  try{
   if(!url.includes('drink='))ui.click('[data-drink-id="bardstown-bourbon-company-cabernet-finished-bourbon"]');
   await until(()=>ui.$('#profileTitle'));assert.equal(ui.$(scope).hidden,true);
  }finally{ui.close();}
 }
});

test('library-scoped comparison follows saved membership changes without silently widening or losing an opened comparison',async()=>{
 const key='nightcap:v2:favorites';
 const ui=await mount('?scope=favorites',{storage:{[key]:['lagavulin-16-year','laphroaig-10-year','high-west-campfire']}});
 try{
  ui.click('[data-drink-id="lagavulin-16-year"]');await until(()=>ui.$('#profileTitle')?.textContent==='Lagavulin 16 Year');ui.$('#profileCompare').open=true;
  ui.click(scope);ui.click(choice('laphroaig-10-year'));
  ui.$(choice('high-west-campfire')).focus();
  ui.win.localStorage.setItem(key,JSON.stringify(['lagavulin-16-year','laphroaig-10-year']));
  ui.win.dispatchEvent(new ui.win.StorageEvent('storage',{key,storageArea:ui.win.localStorage}));
  assert.equal(ui.$(scope).textContent,'Library matches (1)');
  assert.equal(ui.$(choice('high-west-campfire')),null);
  assert.equal(ui.win.document.activeElement.id,'compareSearch');
  assert.equal(ui.$('#compareOutput').dataset.compareId,'laphroaig-10-year');
  ui.win.localStorage.setItem(key,JSON.stringify(['lagavulin-16-year']));
  ui.win.dispatchEvent(new ui.win.StorageEvent('storage',{key,storageArea:ui.win.localStorage}));
  assert.equal(ui.$(scope).getAttribute('aria-pressed'),'true');
  assert.equal(ui.$(scope).textContent,'Library matches (0)');
  assert.equal(ui.$('#compareResults').children.length,0);
  assert.match(ui.$('#compareStatus').textContent,/No matching drink in current library selection/);
  ui.$(scope).focus();ui.click(scope);assert.equal(ui.$(scope).hidden,true);assert.equal(ui.win.document.activeElement.id,'compareSearch');assert.equal(ui.$('#compareOutput').dataset.compareId,'laphroaig-10-year');
 }finally{ui.close();}
});
test('unresolved Bardstown does not suggest category filler but manual comparisons remain available',async()=>{
 const ui=await mount('?q=Bardstown+Cabernet');
 try{
  ui.click('[data-drink-id="bardstown-bourbon-company-cabernet-finished-bourbon"]');await until(()=>ui.$('#profileTitle'));ui.$('#profileCompare').open=true;
  assert.match(ui.$('#profileService').textContent,/exact collaborative partner, edition and proof/i);
  assert.equal(ui.$('.related-section'),null);assert.match(ui.$('#compareStatus').textContent,/Identity unconfirmed/);
  query(ui,'1792 Small Batch');assert.ok(ui.$(choice('1792-small-batch')));
  ui.click(choice('1792-small-batch'));assert.equal(ui.$('#compareOutput').dataset.compareId,'1792-small-batch');
 }finally{ui.close();}
});

test('active library scope does not become empty when comparison-only dish happens to match the same candidates',async()=>{
 const ids=['high-west-campfire','iron-smoke-straight-bourbon-whiskey','compass-box-peat-monster','lagavulin-16-year','laphroaig-10-year','oban-14-year','nikka-taketsuru-pure-malt'];
 const ui=await mount('?scope=favorites',{storage:{'nightcap:v2:favorites':ids}});
 try{
  ui.click('[data-drink-id="lagavulin-16-year"]');await until(()=>ui.$('#profileTitle')?.textContent==='Lagavulin 16 Year');ui.$('#profileCompare').open=true;
  ui.click(scope);assert.equal(ui.$('#compareResults').children.length,6);
  ui.click(choice('laphroaig-10-year'));
  const selector=ui.$('#compareDishSelect');selector.value='wings';selector.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  assert.equal(ui.$(scope).getAttribute('aria-pressed'),'true');
  assert.equal(ui.$(scope).textContent,'Library matches (6)');
  assert.equal(ui.$('#compareResults').children.length,6);
  ui.click(dish);assert.equal(ui.$(dish).getAttribute('aria-pressed'),'true');
  assert.equal(ui.$('#compareResults').children.length,6);assert.equal(ui.$('#dishSelect').value,'');
 }finally{ui.close();}
});
