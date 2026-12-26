import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,root,until} from './app-fixture.mjs';
import * as cat from '../js/catalog.js';
const entries=cat.normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const get=id=>entries.find(e=>e.id===id);
const standard=['black-magic-lemonade','frozen-hurricane','snake-oil-saloon','frozen-bourbon-milk-punch','happy-hour-margarita'];
const high=['voodoo-smoked-old-fashioned','house-old-fashioned','fortunate-son'];
const hh='happy-hour',mm='bourbon-bash-monday';
const exact=(ids,section,rate)=>{for(const id of ids){const r=cat.getPublishedCocktailProgramRate(get(id),section);assert.equal(r.rate,rate,id);assert.equal(r.checkedAt,'2026-12-26');assert.equal(r.sourceUrl,'https://voodoobayou.com/menu/');}};
test('exact source-heading rates map only to named eligible cocktail IDs',()=>{
 assert.equal(typeof cat.getPublishedCocktailProgramRate,'function');
 exact(standard,hh,'$8.50 each');exact(high,hh,'$9.50 each');exact(['black-magic-lemonade'],mm,'$5');
 for(const section of [hh,mm])for(const e of entries){
  const eligible=section===hh?[...standard,...high].includes(e.id):e.id==='black-magic-lemonade';
  assert.equal(Boolean(cat.getPublishedCocktailProgramRate(e,section)),eligible,e.id+' '+section);
 }
 const sample=get('black-magic-lemonade');
 for(const e of [null,{...sample,id:'constructor'},{...sample,duplicateOf:'other'},{...sample,menu:{status:'not-found'}},{...sample,family:'Spirit'}])assert.equal(cat.getPublishedCocktailProgramRate(e,hh),null);
 assert.equal(cat.getPublishedCocktailProgramRate(sample,'constructor'),null);
 assert.equal(cat.getPublishedCocktailProgramRate(sample,'cocktails'),null);
 assert.match(cat.getPublishedCocktailProgramRate(get('fortunate-son'),hh).heading,/Old Fashion/i);
 const ledger=JSON.parse(readFileSync(new URL('audits/exact-cocktail-program-rates-2026-12-26.json',root),'utf8'));
 for(const g of ledger.groups){assert.deepEqual(g.ids,g.section===mm?['black-magic-lemonade']:g.rate==='$8.50 each'?standard:high);exact(g.ids,g.section,g.rate);}
});
function cardRates(ui){return [...ui.win.document.querySelectorAll('#catalogDeck .card-program-rate')].map(n=>[n.closest('[data-card-id]').dataset.cardId,n.textContent]);}
test('the scoped result cards show only the active published price, with no rate in ordinary collections',async()=>{
 const ui=await mount('?family=Cocktail&menuSection=happy-hour');
 try{
  assert.equal(ui.$('#resultCount').textContent,'8 profiles');
  const cards=cardRates(ui);assert.equal(cards.length,8);assert.match(ui.$('#drinkProgramPriceScope').textContent,/Published Happy Hour.*bar only.*2026-12-26.*confirm/i);
  for(const [id,t] of cards){assert.match(t,standard.includes(id)?/\$8\.50/:/\$9\.50/);assert.match(t,/Published Happy Hour/i);}
  ui.click('#filterToggle');const sel=ui.$('#menuSectionSelect');sel.value=mm;sel.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  const monday=cardRates(ui);assert.equal(monday.length,1);assert.equal(monday[0][0],'black-magic-lemonade');assert.match(monday[0][1],/\$5.*Published Bourbon Bash Monday/i);assert.match(ui.$('#drinkProgramPriceScope').textContent,/Published Bourbon Bash Monday.*dine-in.*2026-12-26.*confirm/i);assert.doesNotMatch(monday[0][1],/\$8\.50/);
  sel.value='cocktails';sel.dispatchEvent(new ui.win.Event('change',{bubbles:true}));assert.deepEqual(cardRates(ui),[]);
  assert.equal(ui.$('#resultCount').textContent,'12 profiles');
 }finally{ui.close();}
});
test('direct product briefs distinguish the two Black Magic program prices, without prices on group-only references',async()=>{
 const ui=await mount('?drink=black-magic-lemonade');
 try{
  const notes=[...ui.$('#profileMenuSections').querySelectorAll('.profile-program-rate')];assert.equal(notes.length,2);
  assert.match(notes[0].textContent,/\$8\.50.*Published.*2026-12-26.*confirm/i);
  assert.match(notes[1].textContent,/\$5.*Published.*2026-12-26.*confirm/i);
  assert.equal(ui.$('#profileMenuSections').querySelectorAll('a[href="https://voodoobayou.com/menu/"]').length,1);
 }finally{ui.close();}
 for(const id of ['blantons-private-barrel-old-fashioned','old-forester-house-bourbon','shakeys-cajun-bloody-mary']){
  const x=await mount('?drink='+id);try{assert.equal(x.win.document.querySelectorAll('.profile-program-rate').length,0,id);}finally{x.close();}
 }
 const x=await mount('?drink=fortunate-son');try{assert.match(x.$('.profile-program-rate').textContent,/\$9\.50.*listed under.*Old Fashion/i);}finally{x.close();}
});

test('published program price stays readable in compact cards and scales with root text',async()=>{
 const ui=await mount('?family=Cocktail&menuSection=happy-hour');
 try{
  ui.click('[data-density="compact"]');
  assert.equal(ui.win.document.body.dataset.density,'compact');
  const notes=[...ui.win.document.querySelectorAll('.card-program-rate')];assert.equal(notes.length,8);
  assert.ok(notes.every(n=>!n.classList.contains('catalog-card__meta')),'compact layout hides catalog-card__meta');
  const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
  const rule=css.match(/\.card-program-rate\s*\{([^}]+)\}/)?.[1];assert.ok(rule);assert.match(rule,/font-size:\s*\.8125rem/);assert.match(rule,/overflow-wrap:\s*anywhere/);
 }finally{ui.close();}
});
