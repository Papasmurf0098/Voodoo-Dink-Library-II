import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount} from './app-fixture.mjs';
import * as cat from '../js/catalog.js';
const entries=cat.normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const get=id=>entries.find(e=>e.id===id);
const groups={
 cocktails:{'black-magic-lemonade':'$13.99','saint-vallencourt':'$16.99','verdita':'$14.99','gris-gris-rita':'$13.99','jameoretto-sour':'$13.99','snake-oil-saloon':'$15.99','blanche-devereaux-vol-3':'$12.99','lavender-love':'$16.99','bourbon-peach-tea':'$13.99','turbo-lover-espresso-martini':'$16.99','the-mixtress':'$21.99','the-grinch':'$14.99'},
 'spirit-forward':{'voodoo-smoked-old-fashioned':'$16.99','espresso-old-fashioned':'$15.99','fortunate-son':'$15.99','blantons-private-barrel-old-fashioned':'$30.99'},
 frozen:{'frozen-bourbon-milk-punch':'$15.99','frozen-hurricane':'$15.99'},
 'after-dinner':{'frozen-bourbon-milk-punch':'$15.99','turbo-lover-espresso-martini':'$16.99','the-big-lebowski':'$13.99','grasshopper':'$13.99','hooo-lawd':'$13.99'}
};
test('21 canonical exact cocktail menu prices retain 23 separately evidenced section placements',()=>{
 assert.equal(typeof cat.getPublishedRegularCocktailPrices,'function');
 let count=0,distinct=0;
 for(const e of entries){
  const want=Object.entries(groups).flatMap(([section,prices])=>Object.hasOwn(prices,e.id)?[{section,rate:prices[e.id]}]:[]);
  const actual=cat.getPublishedRegularCocktailPrices(e);
  assert.deepEqual(actual.map(({section,rate})=>({section,rate})),want,e.id);
  if(actual.length)distinct++;count+=actual.length;
  for(const r of actual){assert.equal(r.checkedAt,'2026-12-26');assert.equal(r.sourceUrl,'https://voodoobayou.com/menu/');}
 }
 assert.equal(count,23);assert.equal(distinct,21);
 const example=get('black-magic-lemonade');
 for(const e of [null,{...example,duplicateOf:'x'},{...example,menu:{status:'not-found'}},{...example,family:'Spirit'},{...example,id:'constructor'}])assert.deepEqual(cat.getPublishedRegularCocktailPrices(e),[]);
 const ledger=JSON.parse(readFileSync(new URL('audits/regular-cocktail-menu-prices-2026-12-26.json',root),'utf8'));
 assert.equal(ledger.placements,23);assert.equal(ledger.distinct,21);assert.deepEqual(ledger.groups,groups);
});
test('Black Magic service brief distinguishes regular, Happy Hour and Monday prices with a single dated source',async()=>{
 const ui=await mount('?drink=black-magic-lemonade');try{
  const regular=ui.$('.profile-regular-price');assert.ok(regular);assert.match(regular.textContent,/Published menu price.*\$13\.99.*Cocktails.*2026-12-26.*confirm/i);
  const specials=[...ui.win.document.querySelectorAll('.profile-program-rate')].map(n=>n.textContent);
  assert.equal(specials.length,2);assert.match(specials[0],/\$8\.50/);assert.match(specials[1],/\$5/);
  assert.equal(ui.$('#profileMenuSections').querySelectorAll('a[href="https://voodoobayou.com/menu/"]').length,1);
 }finally{ui.close();}
});
test('repeated same-price menu sections consolidate visibly while preserving distinct sources and variants',async()=>{
 const cases=[['frozen-bourbon-milk-punch',/\$15\.99.*Frozen cocktails.*After-dinner/i],['turbo-lover-espresso-martini',/\$16\.99.*Cocktails.*After-dinner/i],['blantons-private-barrel-old-fashioned',/\$30\.99.*Spirit forward/i],['the-grinch',/\$14\.99.*Cocktails/i]];
 for(const [id,re] of cases){const ui=await mount('?drink='+id);try{
  const rows=ui.win.document.querySelectorAll('.profile-regular-price');assert.equal(rows.length,1,id);assert.match(rows[0].textContent,re);assert.match(rows[0].textContent,/2026-12-26.*confirm/i);
  if(id==='the-grinch')assert.match(ui.$('#profileService').textContent,/Seasonal.*confirm current availability/is);
 }finally{ui.close();}}
 for(const id of ['blanche-devereaux-vol-2','house-old-fashioned','happy-hour-margarita','bottomless-mimosa','old-forester-house-bourbon']){
  const ui=await mount('?drink='+id);try{assert.equal(ui.win.document.querySelectorAll('.profile-regular-price').length,0,id);}finally{ui.close();}
 }
});
test('ordinary catalog stays uncluttered and exact price does not change result membership',async()=>{
 const ui=await mount('?family=Cocktail&menuSection=cocktails');try{
  assert.equal(ui.$('#resultCount').textContent,'12 profiles');assert.equal(ui.win.document.querySelectorAll('.card-program-rate,.profile-regular-price').length,0);
  ui.click('#catalogDeck [data-card-id="black-magic-lemonade"] .card-open');assert.match(ui.$('.profile-regular-price').textContent,/\$13\.99/);
 }finally{ui.close();}
});
