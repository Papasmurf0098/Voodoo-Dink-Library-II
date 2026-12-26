import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until,root} from './app-fixture.mjs';
import {readFileSync} from 'node:fs';
import {normalizeCatalog,tastingSummary} from '../js/catalog.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const choose=async(ui,id)=>{ui.click('#tablePairing summary');await until(()=>ui.$('#tablePairingSelect').options.length>1);const s=ui.$('#tablePairingSelect');s.value=id;s.dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
const card=(ui,id)=>ui.$('.table-pairing-open[data-drink-id="'+id+'"]')?.closest('.table-pairing-card');
const example=(ui,id)=>ui.$('.dish-example-open[data-drink-id="'+id+'"]')?.closest('.dish-example');
const preview='.pairing-primary-preview';
const route='?dish=raw-oysters&family=Wine&tasting=1&tastingStage=Additional+palate+%2F+texture&q=white+pepper';
const id='santa-margherita';
const entry=entries.find(e=>e.id===id);
test('specialized table match keeps exact matched evidence, reference strength and both reasons visible while secondary primary preview is optional',async()=>{
 const ui=await mount(route);try{await choose(ui,'oysters-rockefeller');const row=card(ui,id),detail=row.querySelector(preview);assert.ok(detail);assert.equal(detail.open,false);
  assert.match(detail.querySelector('summary').textContent,/Primary profile.*not the matched additional reference/);
  assert.equal(row.querySelector('.pairing-selection-evidence').closest(preview),null);
  assert.match(row.querySelector('.pairing-selection-evidence').textContent,/white pepper/i);assert.match(row.querySelector('.pairing-selection-evidence').textContent,/not confirmation of venue taste/i);
  assert.equal(row.querySelector('.table-pairing-strength').closest(preview),null);
  for(const dish of ['raw-oysters','oysters-rockefeller'])assert.ok([...row.querySelectorAll('.table-pairing-reason')].some(p=>!p.closest(preview)&&p.textContent.includes(entry.pairings.restaurant.find(p=>p.dishId===dish).reason)));
  ui.click('.table-pairing-card '+preview+' summary');assert.equal(detail.open,true);
  const primary=tastingSummary(entry);assert.equal(detail.querySelector('.table-pairing-flavor').textContent,primary.label+': '+primary.text);assert.equal(detail.querySelector('.preview-reference')?.textContent||'',primary.scope);
  const trigger=row.querySelector('.table-pairing-open');trigger.focus();trigger.click();await until(()=>ui.win.document.activeElement.id==='profileIndependentTasting');ui.click('.profile-back');await until(()=>ui.win.document.activeElement===card(ui,id).querySelector('.table-pairing-open'));assert.equal(card(ui,id).querySelector(preview).open,true);
 }finally{ui.close();}
});
test('ordinary primary palate preview and broad matches stay visible without an extra disclosure',async()=>{
 for(const q of ['', '&q=finish+length&flavor=Fruit']){const ui=await mount('?dish=raw-oysters&family=Wine'+q);try{await choose(ui,'oysters-rockefeller');const row=card(ui,id);assert.ok(row.querySelector('.table-pairing-flavor'));assert.equal(row.querySelector(preview),null);}finally{ui.close();}}
});
test('original training and ingredient matches retain their own visible context before optional primary preview',async()=>{
 for(const query of ['training=1&q=lemon','ingredients=1&q=blackberries']){const ui=await mount('?dish=roast-chicken&family=Cocktail&'+query);try{await choose(ui,'pear');const row=card(ui,'black-magic-lemonade'),detail=row.querySelector(preview);assert.ok(detail);assert.equal(detail.open,false);assert.ok(row.querySelector('.pairing-selection-evidence li'));assert.equal(row.querySelector('.pairing-selection-evidence').closest(preview),null);assert.match(detail.querySelector('summary').textContent,/Primary profile.*not the matched/);}finally{ui.close();}}
});
test('dish shortlist also keeps the exact source and reason ahead of optional primary material, preserves disclosure on exact detour',async()=>{
 const ui=await mount('?dish=roast-chicken&tasting=1&tastingStage=Additional+palate+%2F+texture');try{await until(()=>!ui.$('#dishExamples').hidden);ui.click('#dishExamples summary');const name='1792-small-batch',row=example(ui,name),detail=row.querySelector(preview);assert.ok(detail);assert.equal(detail.open,false);assert.ok(row.querySelector('.pairing-selection-evidence li'));assert.equal(row.querySelector('.pairing-selection-evidence').closest(preview),null);assert.ok([...row.querySelectorAll('p')].some(p=>!p.closest(preview)&&p.textContent===entries.find(e=>e.id===name).pairings.restaurant.find(p=>p.dishId==='roast-chicken').reason));detail.open=true;ui.click('.dish-example-open[data-drink-id="'+name+'"]');await until(()=>ui.win.document.activeElement.id==='profileIndependentTasting');ui.click('.profile-back');await until(()=>ui.win.document.activeElement===example(ui,name).querySelector('.dish-example-open'));assert.equal(example(ui,name).querySelector(preview).open,true);}finally{ui.close();}
});
test('loading more shared matches retains existing exact expanded primary previews and their DOM identity, a changed pair resets them',async()=>{
 const ui=await mount('?dish=roast-chicken&tasting=1&tastingStage=Additional+palate+%2F+texture');try{await choose(ui,'cornbread');const deck=ui.$('#tablePairingResults'),first=deck.querySelector('.table-pairing-card'),detail=first.querySelector(preview);assert.ok(detail);assert.ok(!ui.$('[data-action="table-pairing-more"]').hidden);detail.open=true;const previous=deck.children.length;ui.click('[data-action="table-pairing-more"]');assert.ok(deck.children.length>previous);assert.equal(deck.firstElementChild,first);assert.equal(first.querySelector(preview),detail);assert.equal(detail.open,true);const select=ui.$('#tablePairingSelect');select.value='waffles';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));assert.ok(!first.isConnected);assert.ok([...deck.querySelectorAll(preview)].every(node=>!node.open));}finally{ui.close();}
});
test('additional tasting match leads with non-venue caution and exact stage notes before long source details, without changing catalog order',async()=>{
 const ui=await mount(route);try{await choose(ui,'oysters-rockefeller');const paired=card(ui,id).querySelector('.card-tasting-match'),main=ui.$('[data-card-id="'+id+'"] .card-tasting-match');const before=(a,b)=>Boolean(a.compareDocumentPosition(b)&4);const pairedScope=paired.querySelector('.pairing-match-sample'),caution=paired.querySelector('.pairing-match-caution'),note=paired.querySelector('ul');assert.ok(pairedScope);assert.ok(caution);assert.match(caution.textContent,/not confirmation of venue taste/i);assert.ok(before(caution,note));assert.ok(before(note,pairedScope));assert.equal(note.textContent,main.querySelector('ul').textContent);assert.ok(main.textContent.includes(pairedScope.textContent));assert.ok(before(main.querySelector('small'),main.querySelector('ul')));assert.equal(main.querySelector('.pairing-match-sample'),null);
 }finally{ui.close();}
});
test('sorting an unchanged shared card preserves its expanded preview and exact summary focus; new evidence resets it',async()=>{
 const ui=await mount('?dish=roast-chicken&tasting=1&tastingStage=Additional+palate+%2F+texture');try{await choose(ui,'cornbread');while(!ui.$('[data-action="table-pairing-more"]').hidden)ui.click('[data-action="table-pairing-more"]');const deck=ui.$('#tablePairingResults'),first=deck.firstElementChild,id=first.querySelector('.table-pairing-open').dataset.drinkId,detail=first.querySelector(preview);detail.open=true;detail.querySelector('summary').focus();const sort=ui.$('#sortSelect');sort.value='name-desc';sort.dispatchEvent(new ui.win.Event('change',{bubbles:true}));const replacement=card(ui,id).querySelector(preview);assert.notEqual(deck.firstElementChild.querySelector('.table-pairing-open').dataset.drinkId,id);assert.equal(replacement.open,true);assert.equal(ui.win.document.activeElement,replacement.querySelector('summary'));const tasting=ui.$('#tastingStageSelect');tasting.value='Additional aroma';tasting.dispatchEvent(new ui.win.Event('change',{bubbles:true}));assert.ok([...deck.querySelectorAll(preview)].every(node=>!node.open));
 }finally{ui.close();}
});
test('secondary preview controls carry an exact drink-specific accessible name and a wrap-safe relative 44px target',async()=>{
 const ui=await mount(route);try{await choose(ui,'oysters-rockefeller');const row=card(ui,id),summary=row.querySelector(preview+' summary');assert.ok(summary);assert.match(summary.getAttribute('aria-label')||'',/Santa Margherita.*Primary profile.*not the matched additional reference/i);assert.equal(summary.parentElement.tagName,'DETAILS');assert.equal(summary.tagName,'SUMMARY');const css=readFileSync(new URL('styles.css',root),'utf8'),rule=css.match(/\.pairing-primary-preview\s*>\s*summary\s*\{([^}]+)\}/)?.[1];assert.ok(rule);for(const expected of [/min-height:\s*44px/,/font-size:\s*\.8125rem/,/overflow-wrap:\s*anywhere/,/white-space:\s*normal/])assert.match(rule,expected);
 }finally{ui.close();}
});
