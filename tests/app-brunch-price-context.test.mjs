import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount} from './app-fixture.mjs';
import * as cat from '../js/catalog.js';
const entries=cat.normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const get=id=>entries.find(e=>e.id===id);
const expected={
 'shakeys-cajun-bloody-mary':['Brunch cocktails','$15'],
 'breakfast-old-fashioned':['Brunch cocktails','$16'],
 'bellini':['Bubbles','$11'],
 'aperol-spritz':['Bubbles','$14'],
 'bottomless-mimosa':['Bottomless','$18 per person'],
 'endless-bloody-mary':['Bottomless','$18 per person'],
 'boujie-mimosa':['Bottomless','$80 (unit not restated)']
};
const special=['bottomless-mimosa','endless-bloody-mary'];
test('seven exact brunch price contexts preserve per-person units, named scope and two independent daily-special placements',()=>{
 assert.equal(typeof cat.getPublishedBrunchCocktailPrices,'function');
 let named=0,alternates=0;for(const e of entries){
  const actual=cat.getPublishedBrunchCocktailPrices(e);
  const want=Object.hasOwn(expected,e.id)?expected[e.id]:null;
  if(!want){assert.deepEqual(actual,[],e.id);continue;}
  named++;assert.deepEqual([actual[0].heading,actual[0].rate],want,e.id);
  assert.match(actual[0].window,/Sat–Sun.*open–3 PM/i);
  if(want[0]==='Bottomless')assert.match(actual[0].window,/2-hour limit/i);else assert.doesNotMatch(actual[0].window,/2-hour limit/i);
  assert.equal(actual.length,special.includes(e.id)?2:1);
  if(actual.length===2){
   alternates++;assert.equal(actual[1].heading,'Daily Specials · Brunch Special');
   assert.equal(actual[1].rate,'$17.99 (unit not restated)');assert.match(actual[1].window,/dine-in only.*Sat–Sun.*open–3 PM/i);assert.doesNotMatch(actual[1].window,/2-hour limit/);
  }
  for(const r of actual){assert.equal(r.sourceUrl,'https://voodoobayou.com/menu/');assert.equal(r.checkedAt,'2026-12-26');}
 }
 assert.equal(named,7);assert.equal(alternates,2);const b=get('bottomless-mimosa');
 for(const e of [null,{...b,duplicateOf:'x'},{...b,menu:{status:'not-found'}},{...b,id:'constructor'},{...b,family:'RTD'}])assert.deepEqual(cat.getPublishedBrunchCocktailPrices(e),[]);
 const ledger=JSON.parse(readFileSync(new URL('audits/brunch-cocktail-price-context-2026-12-26.json',root),'utf8'));assert.deepEqual(ledger.regular,expected);assert.deepEqual(ledger.daily.ids,special);
});
test('bottomless direct profile presents both different listed rates without filling in missing daily unit',async()=>{
 for(const id of special){const ui=await mount('?drink='+id);try{
  const rows=[...ui.win.document.querySelectorAll('.profile-brunch-price')];assert.equal(rows.length,2);
  assert.match(rows[0].textContent,/\$18 per person.*Bottomless.*2-hour limit.*2026-12-26/i);
  assert.match(rows[1].textContent,/\$17\.99 \(unit not restated\).*Daily Specials.*dine-in only.*2026-12-26/i);
  assert.doesNotMatch(rows[1].textContent,/per person|2-hour limit/);
  assert.match(ui.$('.brunch-price-discrepancy').textContent,/different published.*confirm.*price.*unit/i);
  assert.equal(ui.$('#profileMenuSections').querySelectorAll('a[href="https://voodoobayou.com/menu/"]').length,1);
 }finally{ui.close();}}
});
test('Boujie, single brunch cocktail and unrelated High Noon retain exact rate and scope distinction',async()=>{
 for(const [id,re] of [['boujie-mimosa',/\$80 \(unit not restated\).*Bottomless.*2-hour limit/i],['bellini',/\$11.*Bubbles.*Sat–Sun/i],['shakeys-cajun-bloody-mary',/\$15.*Brunch cocktails/i]]){
  const ui=await mount('?drink='+id);try{
   const rows=ui.win.document.querySelectorAll('.profile-brunch-price');assert.equal(rows.length,1);assert.match(rows[0].textContent,re);
   assert.equal(ui.$('.brunch-price-discrepancy'),null);assert.doesNotMatch(rows[0].textContent,/\$17\.99/);
   if(id!=='boujie-mimosa')assert.doesNotMatch(rows[0].textContent,/2-hour limit/);
  }finally{ui.close();}
 }
 const rtd=entries.find(e=>e.family==='RTD');assert.deepEqual(cat.getPublishedBrunchCocktailPrices(rtd),[]);
 const ui=await mount('?family=Cocktail&menuSection=brunch');try{assert.equal(ui.$('#resultCount').textContent,'7 profiles');assert.equal(ui.win.document.querySelectorAll('.card-program-rate,.profile-brunch-price').length,0);}finally{ui.close();}
});
