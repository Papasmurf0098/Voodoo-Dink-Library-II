import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until,root} from './app-fixture.mjs';
import {readFileSync} from 'node:fs';
const local='#tableRegularPriceToggle',main='#regularPriceScanToggle',table='#tablePairingResults',regular='#tableDrinkRegularPriceScope',program='#tableDrinkProgramPriceScope';
function choose(ui,selector,value){const el=ui.$(selector);assert.ok(el,selector);el.focus();el.value=value;el.dispatchEvent(new ui.win.Event('change',{bubbles:true}));}
async function pair(ui,second){ui.click('#tablePairingJump');await until(()=>ui.$('#tablePairingSelect').options.length>1);choose(ui,'#tablePairingSelect',second);}
const card=(ui,id)=>ui.$(table+' [data-drink-id="'+id+'"]')?.closest('article');
const rate=(ui,id)=>card(ui,id)?.querySelector('.card-regular-rate');
const special=(ui,id)=>card(ui,id)?.querySelector('.card-program-rate');
const query=(ui,q)=>{const e=ui.$('#searchInput');e.value=q;e.dispatchEvent(new ui.win.Event('input',{bubbles:true}));};
test('local shared price scan uses the existing opt-in state and exact regular rate without replacing the card',async()=>{
 const ui=await mount('?family=Beer&dish=bbq-shrimp&tasting=1&tastingStage=Palate');
 try{
  await pair(ui,'frenchmen-fried-oysters');
  const c=card(ui,'stella'),before=c.textContent,base=ui.win.location.href;
  assert.ok(c);assert.equal(ui.$(local)?.hidden,false);assert.equal(ui.$(local).textContent,'Show regular prices (1 shared)');
  assert.equal(rate(ui,'stella'),null);assert.equal(ui.$(regular).hidden,true);
  const preview=c.querySelector('.pairing-primary-preview');assert.ok(preview);preview.open=true;
  ui.click(local);assert.equal(card(ui,'stella'),c);assert.equal(preview.open,true);
  assert.equal(ui.$(main).getAttribute('aria-pressed'),'true');assert.equal(ui.$(local).getAttribute('aria-pressed'),'true');
  assert.match(rate(ui,'stella').textContent,/\$7 each.*Published regular.*Drafts/i);
  assert.match(ui.$(regular).textContent,/Beer regular menu prices.*2026-12-26.*confirm current price and portion/i);
  assert.equal(ui.$(regular+' a').href,'https://voodoobayou.com/menu/');
  const title=c.querySelector('h3 button');assert.match(title.getAttribute('aria-describedby'),/tableDrinkRegularPriceScope/);
  assert.ok(title.getAttribute('aria-describedby').split(' ').every(id=>ui.win.document.getElementById(id)));
  assert.equal(ui.$('[data-card-id="stella"] .card-regular-rate').textContent,rate(ui,'stella').textContent);
  assert.equal(ui.win.location.href,base);assert.equal(ui.$('#tablePairingSelect').value,'frenchmen-fried-oysters');
  ui.click(main);assert.equal(card(ui,'stella'),c);assert.equal(preview.open,true);
  assert.equal(c.textContent,before);assert.equal(ui.$(local).getAttribute('aria-pressed'),'false');assert.equal(ui.$(regular).hidden,true);
  assert.equal(title.hasAttribute('aria-describedby'),false);
 }finally{ui.close();}
});
test('regular cocktail and special rates remain separate on the same exact shared selection',async()=>{
 const regularUI=await mount('?family=Cocktail&menuSection=cocktails&dish=roast-chicken');
 try{
  await pair(regularUI,'pear');assert.equal(rate(regularUI,'black-magic-lemonade'),null);
  regularUI.click(local);assert.match(rate(regularUI,'black-magic-lemonade').textContent,/\$13\.99.*Published regular/);
  assert.equal(special(regularUI,'black-magic-lemonade'),null);
  assert.match(regularUI.$(regular).textContent,/2026-12-26/);
  const p=regularUI.$('#menuSectionSelect');regularUI.click('#filterToggle');choose(regularUI,'#menuSectionSelect','happy-hour');
  assert.equal(regularUI.$(local).hidden,true);assert.equal(regularUI.$(regular).hidden,true);
  assert.equal(rate(regularUI,'black-magic-lemonade'),null);assert.match(special(regularUI,'black-magic-lemonade').textContent,/\$8\.50 each.*Happy Hour/);
  assert.match(regularUI.$(program).textContent,/Happy Hour.*bar only.*2026-12-26.*confirm/i);
  choose(regularUI,'#menuSectionSelect','bourbon-bash-monday');
  assert.match(special(regularUI,'black-magic-lemonade').textContent,/\$5.*Bourbon Bash Monday/);
  assert.match(regularUI.$(program).textContent,/dine-in only/);
  choose(regularUI,'#menuSectionSelect','cocktails');assert.equal(special(regularUI,'black-magic-lemonade'),null);
  assert.equal(rate(regularUI,'black-magic-lemonade'),null);assert.equal(regularUI.$(local).getAttribute('aria-pressed'),'false');
 }finally{regularUI.close();}
});
test('brunch keeps both conflicting printed units and item-specific scope',async()=>{
 const ui=await mount('?family=Cocktail&menuSection=brunch&dish=crab-benedict');
 try{
  await pair(ui,'waffles');assert.match(ui.$(local).textContent,/Show brunch prices \(2 shared\)/);
  ui.click(main);const mimosa=rate(ui,'bottomless-mimosa'),bellini=rate(ui,'bellini');
  assert.ok(mimosa);assert.match(mimosa.textContent,/\$18 per person.*Bottomless/);assert.match(mimosa.textContent,/\$17\.99 \(unit not restated\).*Daily Specials/);
  assert.equal(mimosa.querySelectorAll('.card-brunch-rate').length,2);
  assert.match(bellini.textContent,/\$11.*Bubbles/);assert.doesNotMatch(bellini.textContent,/Daily Special|Bottomless/);
  assert.match(ui.$(regular).textContent,/2-hour limit.*Daily Special.*charging unit.*not restated/is);
  query(ui,'Bellini');assert.equal(ui.$(local).hidden,true);assert.equal(ui.$(regular).hidden,true);
  await until(()=>ui.$('#tablePairingCount').textContent.startsWith('1 reviewed'));
  assert.match(ui.$(local).textContent,/Hide brunch prices \(1 shared\)/);
  assert.doesNotMatch(ui.$(regular).textContent,/Daily Special|2-hour limit/);
  assert.equal(rate(ui,'bottomless-mimosa'),undefined);
 }finally{ui.close();}
});
test('pending search cannot toggle a stale shared price scan, then exact same scope recovers',async()=>{
 const ui=await mount('?family=Beer&dish=bbq-shrimp');
 try{
  await pair(ui,'frenchmen-fried-oysters');ui.click(local);
  const toggle=ui.$(local);toggle.focus();query(ui,'no such beer');
  assert.equal(toggle.hidden,true);assert.equal(toggle.disabled,true);assert.equal(ui.$(regular).hidden,true);assert.equal(ui.win.document.activeElement,ui.$('#resultCount'));
  toggle.dispatchEvent(new ui.win.MouseEvent('click',{bubbles:true}));
  await until(()=>ui.$('#tablePairingCount').textContent.startsWith('No shared'));
  assert.equal(ui.$(local).hidden,true);query(ui,'');await until(()=>rate(ui,'stella'));
  assert.match(ui.$(local).textContent,/Hide regular prices/);assert.equal(ui.$(main).getAttribute('aria-pressed'),'true');
  ui.click('.family-tab[data-family="All"]');assert.equal(ui.$(local).hidden,true);assert.equal(ui.$(regular).hidden,true);
  assert.equal(rate(ui,'stella'),null);
 }finally{ui.close();}
});
test('price-only updates and sorting preserve exact open primary preview state and reciprocal inspection',async()=>{
 const ui=await mount('?family=Cocktail&menuSection=after-dinner&dish=chocolate&tasting=1&tastingStage=Palate');
 try{
  await pair(ui,'elvis');assert.match(ui.$(local).textContent,/3 shared/);
  ui.click(local);const first=ui.$(table).firstElementChild,id=first.querySelector('.table-pairing-open').dataset.drinkId;
  const preview=first.querySelector('.pairing-primary-preview');assert.ok(preview);preview.open=true;preview.querySelector('summary').focus();
  const original=rate(ui,id).textContent;
  // Sorting a price-decorated card must compare its actual unchanged evidence
  // rather than its transient price markup, and restore the precise focus.
  const sort=ui.$('#sortSelect');sort.value='name-desc';sort.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  assert.equal(card(ui,id).querySelector('.pairing-primary-preview').open,true);
  assert.equal(ui.win.document.activeElement,card(ui,id).querySelector('.pairing-primary-preview summary'));
  assert.equal(rate(ui,id).textContent,original);
  ui.click('.table-pairing-open[data-drink-id="'+id+'"]');ui.click('.profile-back');
  await until(()=>ui.win.document.activeElement===card(ui,id).querySelector('.table-pairing-open'));
  assert.equal(card(ui,id).querySelector('.pairing-primary-preview').open,true);assert.equal(rate(ui,id).textContent,original);
 }finally{ui.close();}
});
test('synthetic larger priced single-dish collection exposes exact scope on existing examples without adding a new price source',async()=>{
 // This deliberately expanded dish roster is only a synthetic local fixture:
 // no production pairing or source data is modified.
 const data=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8'));
 const ids=['stella','bud-light','michelob-ultra','corona-light','victory-golden-monkey','abita-andygator','funky-buddha-floridian','abita-purple-haze','voodoo-ranger'];
 for(const id of ids){
  const e=data.entries.find(e=>e.id===id);const row=e.pairings.restaurant[0];
  if(!e.pairings.restaurant.some(p=>p.dishId==='bbq-shrimp'))e.pairings.restaurant.push({...row,dishId:'bbq-shrimp',name:'BBQ Shrimp',reason:'Synthetic unique pairing '+id});
 }
 const ui=await mount('?family=Beer&dish=bbq-shrimp',{fetch:async path=>new Response(path.endsWith('drinks.json')?JSON.stringify(data):readFileSync(new URL(path,root),'utf8'))});
 try{
  assert.equal(ui.$('#dishExamples').hidden,false);
  ui.click('#dishExamples summary');const examples=ui.$('#dishExamplesResults'),cards=[...examples.children];
  assert.ok(cards.length>=3);assert.ok(cards.every(c=>!c.querySelector('.card-regular-rate')));
  ui.click(main);assert.deepEqual([...examples.children],cards);
  for(const c of cards){const id=c.querySelector('h3 button').dataset.drinkId,r=c.querySelector('.card-regular-rate');assert.ok(r,id);
    assert.equal(r.textContent,ui.$('[data-card-id="'+id+'"] .card-regular-rate').textContent);
    const labels=c.querySelector('h3 button').getAttribute('aria-describedby').split(' ');
    assert.ok(labels.includes('dishExampleRegularPriceScope'));assert.ok(labels.every(token=>ui.win.document.getElementById(token)));
  }
  assert.match(ui.$('#dishExampleRegularPriceScope').textContent,/2026-12-26.*confirm/i);
  ui.click(main);assert.ok(cards.every(c=>!c.querySelector('.card-regular-rate')));assert.equal(ui.$('#dishExampleRegularPriceScope').hidden,true);
 }finally{ui.close();}
});
test('unscoped separate non-alcoholic options do not inherit regular price scan or special claims',async()=>{
 const ui=await mount('?menu=listed&strength=menu-nonalcoholic&dish=roast-chicken');
 try{
  await pair(ui,'waffles');assert.equal(ui.$('#tablePairingSeparateNonalcoholic').hidden,false);
  assert.equal(ui.$(local).hidden,true);assert.equal(ui.$(regular).hidden,true);assert.equal(ui.$(program).hidden,true);
  ui.click('#tablePairingSeparateNonalcoholic summary');
  assert.equal(ui.$('#tableSeparateOptions .card-regular-rate'),null);
  assert.equal(ui.$('#tableSeparateOptions .card-program-rate'),null);
 }finally{ui.close();}
});
test('synthetic expanded shared list appends exact price annotations without replacing prior cards or creating duplicate IDs',async()=>{
 const data=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8'));
 const ids=['stella','bud-light','michelob-ultra','corona-light','victory-golden-monkey','abita-andygator','funky-buddha-floridian','abita-purple-haze','voodoo-ranger'];
 for(const id of ids){
  const e=data.entries.find(e=>e.id===id),row=e.pairings.restaurant[0];
  for(const [dishId,name] of [['bbq-shrimp','BBQ Shrimp'],['frenchmen-fried-oysters','Frenchmen Fried Oysters']]){
   if(!e.pairings.restaurant.some(p=>p.dishId===dishId))e.pairings.restaurant.push({...row,dishId,name,reason:'Synthetic pairing '+id+' '+dishId});
  }
 }
 const ui=await mount('?family=Beer&dish=bbq-shrimp',{fetch:async path=>new Response(path.endsWith('drinks.json')?JSON.stringify(data):readFileSync(new URL(path,root),'utf8'))});
 try{
  await pair(ui,'frenchmen-fried-oysters');assert.match(ui.$(local).textContent,/9 shared/);
  const deck=ui.$(table),initial=[...deck.children];assert.equal(initial.length,6);
  ui.click(local);assert.deepEqual([...deck.children],initial);
  ui.click('[data-action="table-pairing-more"]');assert.equal(deck.children.length,9);
  assert.deepEqual([...deck.children].slice(0,6),initial);
  for(const c of deck.children){
   const trigger=c.querySelector('h3 button'),r=c.querySelector('.card-regular-rate');
   assert.equal(r.textContent,ui.$('[data-card-id="'+trigger.dataset.drinkId+'"] .card-regular-rate').textContent);
   assert.equal(ui.win.document.querySelectorAll('[id="'+r.id+'"]').length,1);
   assert.ok(trigger.getAttribute('aria-describedby').split(' ').includes(r.id));
  }
  ui.click(local);assert.equal(deck.children.length,9);assert.equal(deck.querySelectorAll('.card-regular-rate').length,0);
  assert.equal(ui.$(regular).hidden,true);assert.deepEqual([...deck.children].slice(0,6),initial);
 }finally{ui.close();}
});
