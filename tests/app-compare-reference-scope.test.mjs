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
  assert.match(ui.$(scope).textContent,/Additional finish \(93\)/);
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
  ui.click(scope);assert.match(ui.$('#compareStatus').textContent,/of 93.*Additional finish/i);
  ui.click(dish);assert.equal(ui.$(scope).getAttribute('aria-pressed'),'true');assert.equal(ui.$(dish).getAttribute('aria-pressed'),'true');
  assert.match(ui.$(scope).textContent,/Additional finish \(5\)/);
  assert.match(ui.$('#compareStatus').textContent,/5.*Deviled Eggs.*Additional finish/i);
  assert.equal(ui.$('#compareResults').children.length,5);assert.ok(ui.$(choice('veuve-clicquot-rose')));assert.ok(ui.$(choice('titos-handmade-vodka')));for(const id of ['laurent-perrier-brut-champagne','taittinger','laurent-perrier-rose-brut'])assert.ok(ui.$(choice(id)));
  ui.click(scope);assert.equal(ui.$(dish).getAttribute('aria-pressed'),'true');
  assert.match(ui.$('#compareStatus').textContent,/of 18 reviewed suggestions/i);
  query(ui,'grey goose');assert.ok(ui.$(choice('grey-goose-vodka')));
  assert.equal(ui.win.location.href,url);assert.equal(ui.$('#dishSelect').value,'eggs');
 }finally{ui.close();}
});
test('reference candidate scope and selected comparison survive profile detour and exact query/focus restoration',async()=>{
 const ui=await mount('?dish=gator&family=Spirit&tasting=1&tastingStage=Additional+finish&q=brief');
 try{
  await openCompare(ui,'patron-silver');const url=ui.win.location.href;
  ui.click(dish);ui.click(scope);assert.match(ui.$(scope).textContent,/Additional finish \(7\)/);
  query(ui,'casamigos');ui.click(choice('casamigos-blanco'));
  ui.click('[data-action="compare-open-profile"]');await until(()=>ui.$('#profileTitle').textContent==='Casamigos Blanco');
  ui.win.history.back();await until(()=>ui.$('#profileTitle').textContent==='PATRÓN Silver');
  await until(()=>ui.win.document.activeElement?.dataset?.action==='compare-open-profile');
  assert.equal(ui.$(scope).getAttribute('aria-pressed'),'true');assert.equal(ui.$(dish).getAttribute('aria-pressed'),'true');
  assert.equal(ui.$('#compareSearch').value,'casamigos');assert.equal(ui.$('#compareOutput').dataset.compareId,'casamigos-blanco');
  assert.equal(ui.win.location.href,url);assert.equal(ui.$('#dishSelect').value,'gator');
 }finally{ui.close();}
});
