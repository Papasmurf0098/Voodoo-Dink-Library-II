import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,until,root} from './app-fixture.mjs';
import {normalizeCatalog} from '../js/catalog.js';
import {pairingGuidance} from '../js/pairing-guidance.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const entry=id=>entries.find(e=>e.id===id);
const route='?dish=raw-oysters&family=Wine&tasting=1&tastingStage=Additional+palate+%2F+texture&q=white+pepper';
const id='santa-margherita';
const select=(ui,selector,value)=>{const el=ui.$(selector);el.value=value;el.dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
const choose=async(ui,dish)=>{ui.click('#tablePairing summary');await until(()=>ui.$('#tablePairingSelect').options.length>1);select(ui,'#tablePairingSelect',dish);};
const table=(ui,id)=>ui.$('.table-pairing-open[data-drink-id="'+id+'"]')?.closest('article');
const example=(ui,id)=>ui.$('.dish-example-open[data-drink-id="'+id+'"]')?.closest('article');
const jump='.pairing-reason-jump',back='.pairing-reason-back',target='[data-pairing-reason-target]';
const before=(a,b)=>Boolean(a.compareDocumentPosition(b)&4);
const activate=el=>{el.focus();el.click();};
const assertNav=(ui,row,scroll)=>{
 const forward=row.querySelector(jump),group=row.querySelector(target),returnButton=row.querySelector(back);
 assert.ok(forward);assert.ok(group);assert.ok(returnButton);
 assert.equal(forward.getAttribute('aria-controls'),group.id);assert.equal(returnButton.getAttribute('aria-controls'),forward.id);
 assert.equal(group.getAttribute('tabindex'),'-1');assert.ok(before(forward,row.querySelector('.pairing-selection-evidence')));assert.ok(before(row.querySelector('.pairing-selection-evidence'),group));assert.ok(group.contains(returnButton));
 assert.equal(ui.win.document.querySelectorAll('[id="'+group.id+'"]').length,1);
 assert.equal(ui.win.document.querySelectorAll('[id="'+forward.id+'"]').length,1);
 const href=ui.win.location.href,local=JSON.stringify(ui.win.localStorage),count=ui.$('#resultCount').textContent; 
 activate(forward);assert.equal(ui.win.document.activeElement,group);assert.equal(scroll.at(-1).id,group.id);assert.equal(scroll.at(-1).settings.block,'start');
 activate(returnButton);assert.equal(ui.win.document.activeElement,forward);assert.equal(scroll.at(-1).id,forward.id);assert.equal(scroll.at(-1).settings.block,'center');
 assert.equal(ui.win.location.href,href);assert.equal(JSON.stringify(ui.win.localStorage),local);assert.equal(ui.$('#resultCount').textContent,count);
 return {forward,group,returnButton};
};
test('shared selected reference offers direct exact dish reasons and reciprocal return without changing the pair or source',async()=>{
 const scroll=[];const ui=await mount(route,{onScrollIntoView:(id,settings)=>scroll.push({id,settings})});try{
  await choose(ui,'oysters-rockefeller');const row=table(ui,id),{group}=assertNav(ui,row,scroll);
  assert.match(group.getAttribute('aria-label'),/Santa Margherita.*Raw Oysters.*Oysters Rockefeller/i);
  assert.match(group.querySelector('.table-pairing-evidence').textContent,/Editorial suggestions for both dishes.*Reference-dependent/);
  for(const dish of ['raw-oysters','oysters-rockefeller'])assert.ok([...group.querySelectorAll('.table-pairing-reason p')].some(p=>p.textContent===entry(id).pairings.restaurant.find(p=>p.dishId===dish).reason));
  assert.match(row.querySelector('.pairing-selection-evidence').textContent,/white pepper/i);assert.equal(ui.$('#dishSelect').value,'raw-oysters');assert.equal(ui.$('#tablePairingSelect').value,'oysters-rockefeller');assert.equal(ui.$('#tablePairing').open,true);
  activate(row.querySelector('.table-pairing-open'));await until(()=>ui.win.document.activeElement.id==='profileIndependentTasting');ui.click('.profile-back');await until(()=>ui.win.document.activeElement===table(ui,id).querySelector('.table-pairing-open'));assert.equal(ui.$('#tablePairingSelect').value,'oysters-rockefeller');
 }finally{ui.close();}
});
test('single-dish shortlist offers the same exact source-to-reason navigation and preserves full caution text',async()=>{
 const scroll=[];const ui=await mount('?dish=roast-chicken&tasting=1&tastingStage=Additional+palate+%2F+texture',{onScrollIntoView:(id,settings)=>scroll.push({id,settings})});try{
  await until(()=>!ui.$('#dishExamples').hidden);ui.click('#dishExamples summary');const name='1792-small-batch',row=example(ui,name),{group}=assertNav(ui,row,scroll),drink=entry(name),pair=drink.pairings.restaurant.find(p=>p.dishId==='roast-chicken');
  assert.match(group.getAttribute('aria-label'),/1792 Small Batch.*Brick Oven Roasted Chicken/i);assert.ok([...group.querySelectorAll('p')].some(p=>p.textContent===pair.reason));
  assert.deepEqual([...group.querySelectorAll('.dish-example-caution')].map(p=>p.textContent),pairingGuidance(drink,pair));
  assert.equal(ui.$('#dishExamples').open,true);assert.equal(ui.$('#dishSelect').value,'roast-chicken');
 }finally{ui.close();}
});
test('ordinary selections and broad-text filtering do not add extra navigation controls',async()=>{
 for(const route of ['?dish=raw-oysters&family=Wine','?dish=raw-oysters&family=Wine&q=finish+length&flavor=Fruit']){const ui=await mount(route);try{await choose(ui,'oysters-rockefeller');assert.equal(table(ui,id).querySelector(jump),null);assert.equal(table(ui,id).querySelector(back),null);}finally{ui.close();}}
});
test('obsolete or forged navigation cannot jump across a changed pair, hidden deck or search debounce',async()=>{
 const scroll=[];const ui=await mount(route,{onScrollIntoView:(id,settings)=>scroll.push({id,settings})});try{
  await choose(ui,'oysters-rockefeller');let row=table(ui,id),forward=row.querySelector(jump),group=row.querySelector(target);assert.ok(forward);
  forward.dataset.pairingSecondary='cornbread';forward.click();assert.notEqual(ui.win.document.activeElement,group);assert.notEqual(scroll.at(-1)?.id,group.id);forward.dataset.pairingSecondary='oysters-rockefeller';
  const input=ui.$('#searchInput');input.value='NoSuchDrink';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));forward.click();assert.notEqual(ui.win.document.activeElement,group);assert.notEqual(scroll.at(-1)?.id,group.id);await until(()=>ui.$('#resultCount').textContent==='0 profiles');assert.equal(forward.isConnected,false);
  input.value='white pepper';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));await until(()=>table(ui,id)?.querySelector(jump));row=table(ui,id);forward=row.querySelector(jump);group=row.querySelector(target);select(ui,'#tablePairingSelect','braised-green-beans');forward.click();assert.equal(forward.isConnected,false);assert.notEqual(ui.win.document.activeElement,group);
 }finally{ui.close();}
});
test('loading more and sorting keep focus on the exact unchanged reason group; changed scope returns to selection rather than another drink',async()=>{
 const scroll=[];const ui=await mount('?dish=roast-chicken&tasting=1&tastingStage=Additional+palate+%2F+texture',{onScrollIntoView:(id,settings)=>scroll.push({id,settings})});try{
  await choose(ui,'cornbread');const deck=ui.$('#tablePairingResults'),row=deck.firstElementChild,name=row.querySelector('.table-pairing-open').dataset.drinkId,group=row.querySelector(target);assert.ok(group);row.querySelector('.pairing-primary-preview').open=true;activate(row.querySelector(jump));assert.equal(ui.win.document.activeElement,group);
  const more=ui.$('[data-action="table-pairing-more"]');assert.equal(more.hidden,false);more.click();assert.equal(deck.firstElementChild,row);assert.equal(ui.win.document.activeElement,group);
  while(!more.hidden)more.click();
  // The existing More action moves focus when the last More button disappears.
  // Re-enter the original reason group before testing its sorting recovery.
  assert.ok(ui.win.document.activeElement.matches('.table-pairing-open'));activate(row.querySelector(jump));assert.equal(ui.win.document.activeElement,group);
  select(ui,'#sortSelect','name-desc');const replacement=table(ui,name);assert.notEqual(deck.firstElementChild.querySelector('.table-pairing-open').dataset.drinkId,name);assert.equal(ui.win.document.activeElement,replacement.querySelector(target));assert.equal(replacement.querySelector('.pairing-primary-preview').open,true);
  select(ui,'#tastingStageSelect','Additional aroma');assert.equal(ui.win.document.activeElement,ui.$('#tablePairingSelect'));assert.ok([...deck.querySelectorAll('.pairing-primary-preview')].every(node=>!node.open));
 }finally{ui.close();}
});
test('exact controls use accessible unique labels and wrap-safe minimum targets',async()=>{
 const ui=await mount(route);try{await choose(ui,'oysters-rockefeller');const row=table(ui,id),forward=row.querySelector(jump),returnButton=row.querySelector(back);assert.ok(forward);assert.ok(returnButton);assert.match(forward.getAttribute('aria-label')||'',/Santa Margherita.*Raw Oysters.*Oysters Rockefeller/i);assert.match(returnButton.getAttribute('aria-label')||'',/Santa Margherita.*matched evidence/i);
 const css=readFileSync(new URL('styles.css',root),'utf8'),rule=css.match(/\.pairing-reason-action\s*\{([^}]+)\}/)?.[1];assert.ok(rule);for(const re of [/min-height:\s*44px/,/max-width:\s*100%/,/font-size:\s*\.875rem/,/white-space:\s*normal/,/overflow-wrap:\s*anywhere/])assert.match(rule,re);
 assert.match(css,/\[data-pairing-reason-target\]\s*\{[^}]*scroll-margin-top:\s*24px/);
 }finally{ui.close();}
});
test('removing the first dish while a local pairing reason is focused restores visible collection focus',async()=>{
 const ui=await mount(route);try{await choose(ui,'oysters-rockefeller');const row=table(ui,id);activate(row.querySelector(jump));assert.equal(ui.win.document.activeElement,row.querySelector(target));select(ui,'#dishSelect','');assert.equal(ui.$('#tablePairing').hidden,true);assert.equal(ui.win.document.activeElement,ui.$('#resultCount'));assert.equal(row.isConnected,false);
 }finally{ui.close();}
});
test('visible question label is included in each accessible name for speech input',async()=>{
 for(const [url,id,kind] of [[route,'santa-margherita','table'],['?dish=roast-chicken&tasting=1&tastingStage=Additional+palate+%2F+texture','1792-small-batch','example']]){const ui=await mount(url);try{if(kind==='table')await choose(ui,'oysters-rockefeller');else{await until(()=>!ui.$('#dishExamples').hidden);ui.click('#dishExamples summary');}const row=kind==='table'?table(ui,id):example(ui,id);for(const button of [row.querySelector(jump),row.querySelector(back)]){const visible=button.textContent.replace(/[↓↑]/g,'').trim();assert.ok(button.getAttribute('aria-label').includes(visible),visible);} }finally{ui.close();}}
});
