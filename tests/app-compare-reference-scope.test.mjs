import {expectedReferenceCount,expectedDishFinishIds} from './reference-expectations.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const scope='[data-action="compare-reference-scope"]',dish='[data-action="compare-dish-scope"]';
const choice=id=>'[data-compare-id="'+id+'"]';
const openCompare=async (ui,id)=>{
 ui.click('[data-drink-id="'+id+'"]');
 await until(()=>ui.$('#profileIndependentTasting'));
 ui.$('#profileCompare').open=true;
};
function query(ui,q){
 const input=ui.$('#compareSearch');input.value=q;input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
}
test('additional finish candidate scope is optional, excludes missing stages and restores exact search without changing comparison route',async()=>{
 const ui=await mount('?family=Spirit&tasting=1&tastingStage=Additional+finish&q=harsh');
 try{
  await openCompare(ui,'ketel-one-vodka');const route=ui.win.location.href,before=JSON.stringify(ui.win.localStorage);
  assert.ok(ui.$(scope));assert.equal(ui.$(scope).getAttribute('aria-pressed'),'false');
  assert.ok(ui.$(scope).textContent.includes('Additional finish ('+(expectedReferenceCount('Additional finish')-1)+')'));
  query(ui,'Grey Goose');assert.ok(ui.$(choice('grey-goose-vodka')));
  ui.click(scope);assert.equal(ui.$(scope).getAttribute('aria-pressed'),'true');
  assert.equal(ui.$(choice('grey-goose-vodka')),null);assert.match(ui.$('#compareStatus').textContent,/No matching drink.*Additional finish.*Turn off/i);
  assert.equal(ui.$('#compareSearch').value,'Grey Goose');assert.equal(ui.win.location.href,route);
  ui.click(scope);assert.ok(ui.$(choice('grey-goose-vodka')));
  ui.click(choice('grey-goose-vodka'));assert.equal(ui.$('#compareOutput').dataset.compareId,'grey-goose-vodka');
  ui.click(scope);assert.equal(ui.$('#compareOutput').dataset.compareId,'grey-goose-vodka','candidate filter does not replace opened comparison');
  assert.equal(JSON.stringify(ui.win.localStorage),before);
 }finally{ui.close();}
});
test('scope does not appear for primary tasting; explicit stage plus dish filters intersect and stay independently reversible',async()=>{
 const primary=await mount('?drink=ketel-one-vodka');
 try{assert.ok(primary.$(scope).hidden);}finally{primary.close();}
 const ui=await mount('?dish=eggs&tasting=1&tastingStage=Additional+finish&q=harsh');
 try{
  await openCompare(ui,'ketel-one-vodka');const url=ui.win.location.href;
  ui.click(scope);assert.match(ui.$('#compareStatus').textContent,new RegExp('of '+(expectedReferenceCount('Additional finish')-1)+'.*Additional finish','i'));
  ui.click(dish);assert.equal(ui.$(scope).getAttribute('aria-pressed'),'true');assert.equal(ui.$(dish).getAttribute('aria-pressed'),'true');
  const eggs=expectedDishFinishIds('eggs','ketel-one-vodka');assert.ok(ui.$(scope).textContent.includes('Additional finish ('+eggs.length+')'));
  assert.match(ui.$('#compareStatus').textContent,new RegExp(eggs.length+'.*Deviled Eggs.*Additional finish','i'));
  // The expanded exact corpus now exceeds one bounded comparison page.
  const initial=[...ui.$('#compareResults').querySelectorAll('[data-compare-id]')].map(e=>e.dataset.compareId);
  assert.equal(initial.length,8);assert.ok(initial.every(id=>eggs.includes(id)));
  ui.click('[data-action="compare-more"]');
  assert.equal(ui.$('#compareResults').children.length,eggs.length);
  for(const id of eggs)assert.ok(ui.$(choice(id)));
  assert.deepEqual([...ui.$('#compareResults').querySelectorAll('[data-compare-id]')].slice(0,8).map(e=>e.dataset.compareId),initial);
  ui.click(scope);assert.equal(ui.$(dish).getAttribute('aria-pressed'),'true');
  assert.match(ui.$('#compareStatus').textContent,/of 19 reviewed suggestions/i);
  query(ui,'grey goose');assert.ok(ui.$(choice('grey-goose-vodka')));
  assert.equal(ui.win.location.href,url);assert.equal(ui.$('#dishSelect').value,'eggs');
 }finally{ui.close();}
});
test('reference candidate scope and selected comparison survive profile detour and exact query/focus restoration',async()=>{
 const ui=await mount('?dish=gator&family=Spirit&tasting=1&tastingStage=Additional+finish&q=brief');
 try{
  await openCompare(ui,'patron-silver');const url=ui.win.location.href;
  ui.click(dish);ui.click(scope);assert.ok(ui.$(scope).textContent.includes('Additional finish ('+expectedDishFinishIds('gator','patron-silver').length+')'));
  query(ui,'casamigos');ui.click(choice('casamigos-blanco'));
  ui.click('[data-action="compare-open-profile"]');await until(()=>ui.$('#profileTitle').textContent==='Casamigos Blanco');
  ui.win.history.back();await until(()=>ui.$('#profileTitle').textContent==='PATRÓN Silver');
  await until(()=>ui.win.document.activeElement?.dataset?.action==='compare-open-profile');
  assert.equal(ui.$(scope).getAttribute('aria-pressed'),'true');assert.equal(ui.$(dish).getAttribute('aria-pressed'),'true');
  assert.equal(ui.$('#compareSearch').value,'casamigos');assert.equal(ui.$('#compareOutput').dataset.compareId,'casamigos-blanco');
  assert.equal(ui.win.location.href,url);assert.equal(ui.$('#dishSelect').value,'gator');
 }finally{ui.close();}
});
