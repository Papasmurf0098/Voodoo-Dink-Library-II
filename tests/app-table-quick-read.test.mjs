import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,until,root} from './app-fixture.mjs';
import {tastingSummary,strengthScopeLabel} from '../js/catalog.js';
const data=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8'));
const choose=async(ui,id)=>{ui.click('#tablePairing summary');await until(()=>ui.$('#tablePairingSelect').options.length>1);const select=ui.$('#tablePairingSelect');select.value=id;select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
const card=(ui,id)=>ui.$('.table-pairing-open[data-drink-id="'+id+'"]')?.closest('.table-pairing-card');
const quick=row=>row?.querySelector('.table-pairing-quick-read');
const evidence=row=>row?.querySelector('.table-pairing-evidence');
const normalized=s=>s.replace(/\s+/g,' ').trim();
function assertPreview(row,entry){
 assert.ok(row);assert.ok(quick(row));
 const expected=tastingSummary(entry);
 assert.equal(normalized(quick(row).querySelector('.table-pairing-flavor').textContent),expected.label+': '+expected.text);
 if(expected.scope)assert.equal(quick(row).querySelector('.preview-reference').textContent,expected.scope);
 else assert.equal(quick(row).querySelector('.preview-reference'),null);
 assert.match(quick(row).querySelector('.table-pairing-strength').textContent,new RegExp(strengthScopeLabel(entry.strength).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')));
 assert.ok(quick(row).compareDocumentPosition(row.querySelector('.table-pairing-reason'))&4);
}
test('shared card previews exact palate and scoped strength before both unchanged reasons and one common qualification',async()=>{
 const ui=await mount('?dish=oysters-rockefeller&family=Wine');
 try{
  await choose(ui,'raw-oysters');const entry=data.entries.find(e=>e.id==='santa-margherita'),row=card(ui,entry.id);
  assertPreview(row,entry);
  assert.match(quick(row).textContent,/Check bottle vintage \/ label.*Vintage \/ label needed/is);
  assert.match(evidence(row).textContent,/Editorial suggestions for both dishes.*Reference-dependent; confirm bottle or recipe/i);
  assert.equal((row.textContent.match(/Reference-dependent; confirm bottle or recipe/g)||[]).length,1);
  const pairs=[...row.querySelectorAll('.table-pairing-reason')];
  assert.equal(pairs.length,2);
  for(const [i,id] of ['oysters-rockefeller','raw-oysters'].entries())assert.equal(pairs[i].querySelector('p').textContent,entry.pairings.restaurant.find(p=>p.dishId===id).reason);
  assert.equal(normalized(quick(row).querySelector('.table-pairing-flavor').textContent),normalized(ui.$('.catalog-card[data-card-id="santa-margherita"] .catalog-card__preview').textContent));
 }finally{ui.close();}
});
test('conditional profile, recipe expectation and style expectation retain exact evidence scopes',async()=>{
 for(const [route,secondary,id] of [
  ['?dish=waffles&family=Whiskey&q=Blanton','roast-chicken','blantons-single-barrel-voodoo-private-barrel-selection'],
  ['?dish=roast-chicken&family=Cocktail&q=Black+Magic+Lemonade','pear','black-magic-lemonade'],
  ['?dish=burger&family=Soft+Drink&q=iced+tea','fried-chicken','iced-tea'],
 ]){
  const ui=await mount(route);try{await choose(ui,secondary);const e=data.entries.find(x=>x.id===id),row=card(ui,id);assertPreview(row,e);
   assert.match(quick(row).textContent,new RegExp(strengthScopeLabel(e.strength).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')));
   if(e.family==='Cocktail')assert.doesNotMatch(quick(row).querySelector('.table-pairing-strength').textContent,/\d+(?:\.\d+)?%\s*ABV/);
  }finally{ui.close();}
 }
});
function synthetic(mixed){
 const copy=structuredClone(data),e=copy.entries.find(x=>x.id==='santa-margherita');
 e.pairingReview.conditional=false;
 for(const p of e.pairings.restaurant)if(['raw-oysters','oysters-rockefeller'].includes(p.dishId))p.conditional=mixed&&p.dishId==='oysters-rockefeller';
 return async path=>new Response(path.endsWith('data/drinks.json')?JSON.stringify(copy):readFileSync(new URL(path,root),'utf8'));
}
test('mixed and unqualified synthetic cases keep pairing-specific qualification without inventing a reference condition',async()=>{
 for(const mixed of [true,false]){
  const ui=await mount('?dish=raw-oysters&family=Wine',{fetch:synthetic(mixed)});
  try{
   await choose(ui,'oysters-rockefeller');const row=card(ui,'santa-margherita');assert.ok(evidence(row));
   assert.match(evidence(row).textContent,/Editorial suggestions for both dishes/i);assert.doesNotMatch(evidence(row).textContent,/Reference-dependent/);
   const pairs=[...row.querySelectorAll('.table-pairing-reason')];
   assert.doesNotMatch(pairs[0].textContent,/Reference-dependent; confirm bottle or recipe/);
   if(mixed)assert.match(pairs[1].textContent,/Reference-dependent; confirm bottle or recipe/);else assert.doesNotMatch(pairs[1].textContent,/Reference-dependent; confirm bottle or recipe/);
  }finally{ui.close();}
 }
});
test('additional source-specific selection explicitly distinguishes the primary preview from the matched reference',async()=>{
 const ui=await mount('?dish=raw-oysters&family=Wine&tasting=1&tastingStage=Additional+palate+%2F+texture&q=white+pepper');
 try{await choose(ui,'oysters-rockefeller');const e=data.entries.find(x=>x.id==='santa-margherita'),row=card(ui,e.id);assertPreview(row,e);
  assert.match(quick(row).textContent,/Primary profile.*not the matched additional reference/is);
  assert.match(ui.$('#tablePairingCount').textContent,/1 reviewed profile for both dishes/);
 }finally{ui.close();}
});
test('menu strength discrepancy remains visible as a reference rather than a measured pour',async()=>{
 const ui=await mount('?dish=frenchmen-fried-oysters&family=Beer&q=Stella');
 try{await choose(ui,'bbq-shrimp');const e=data.entries.find(x=>x.id==='stella'),row=card(ui,e.id);assertPreview(row,e);
  assert.match(quick(row).querySelector('.table-pairing-strength').textContent,/5% ABV.*Reference ABV.*Menu differs/is);
  assert.doesNotMatch(quick(row).querySelector('.table-pairing-strength').textContent,/venue pour|5\.2%/i);
 }finally{ui.close();}
});
