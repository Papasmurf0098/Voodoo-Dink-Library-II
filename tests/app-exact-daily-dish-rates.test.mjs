import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,root,until} from './app-fixture.mjs';
import * as cat from '../js/catalog.js';
import {validateFood} from '../js/data.js';
const food=validateFood(JSON.parse(readFileSync(new URL('data/food.json',root),'utf8')));
const get=id=>food.find(d=>d.id===id);
const wed='program:wild-oyster-wednesday',tue='program:fat-tuesdays',thu='program:prime-rib-thursday';
const expected=new Map([['wings',[tue,'$1.30 listing']],['blackened-chicken-po-boy',[tue,'Half off Po’ Boys (group wording)']],['fried-oyster-po-boy',[tue,'Half off Po’ Boys (group wording)']],['prime-rib-po-boy',[tue,'Half off Po’ Boys (group wording)']],['shrimp-po-boy',[tue,'Half off Po’ Boys (group wording)']],['raw-oysters',[wed,'$1.55 each']],['wood-oysters',[wed,'$2.30 each']],['oysters-rockefeller',[wed,'$2.30 each']],['frenchmen-fried-oysters',[wed,'$2.10 each']],['thursday-prime-rib',[thu,'$25']],['cajun-tomahawk',[thu,'$99']]]);
test('daily program rates and group-only wording match only exact current source and scoped records',()=>{
 assert.equal(typeof cat.getPublishedDishDailyRate,'function');
 for(const d of food)for(const section of [tue,wed,thu,'program:happy-hour','','Dinner','constructor']){
  const e=expected.get(d.id),r=cat.getPublishedDishDailyRate(d,section);
  if(e?.[0]!==section){assert.equal(r,null,d.id+' '+section);continue;}
  assert.equal(r.rate,e[1]);assert.equal(r.checkedAt,'2026-12-26');assert.equal(r.sourceUrl,'https://voodoobayou.com/menu/');assert.equal(r.scope,'dine-in only');
  assert.doesNotMatch(r.detail,/4–7 PM|bar only/);
  if(section===wed)assert.match(r.detail,/minimum.*3.*same/i);
  if(d.id.includes('po-boy')){assert.equal(r.groupOnly,true);assert.match(r.detail,/group.*confirm.*choice.*portion/i);}
 }
 const pr=get('thursday-prime-rib');assert.match(cat.getPublishedDishDailyRate(pr,thu).detail,/12 oz/);assert.notEqual(cat.getPublishedDishDailyRate(pr,thu).noteSourceUrl,cat.getPublishedDishDailyRate(pr,thu).sourceUrl);
 assert.match(cat.getPublishedDishDailyRate(get('cajun-tomahawk'),thu).detail,/size.*not restated/i);
 for(const d of [null,{...pr,status:'not-found'},{...pr,id:'constructor'},{...pr,sourceUrl:'https://example.com/'},{...pr,serviceEvidence:[]}])assert.equal(cat.getPublishedDishDailyRate(d,thu),null);
 const ledger=JSON.parse(readFileSync(new URL('audits/exact-daily-dish-rates-2026-12-26.json',root),'utf8'));assert.equal(ledger.records.length,11);
 for(const r of ledger.records)assert.deepEqual([r.section,r.rate],expected.get(r.id));
});
const choose=(ui,value)=>{const n=ui.$('#dishServiceSelect');n.value=value;n.dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
test('weekday lookup shows distinct published amounts, never Happy Hour rates or unscoped ordinary price',async()=>{
 const ui=await mount('?family=Wine');try{
  const route=ui.win.location.href;ui.click('#dishLookup summary');await until(()=>ui.win.document.activeElement.id==='dishLookupInput');
  for(const [scope,count] of [[tue,5],[wed,4],[thu,2]]){
   choose(ui,scope);assert.match(ui.$('#dishLookupCount').textContent,new RegExp(count+' dishes'));
   const rows=[...ui.win.document.querySelectorAll('#dishLookupResults .dish-program-rate')];assert.equal(rows.length,count);
   for(const n of rows){const id=n.closest('[data-dish]').dataset.dish;assert.ok(n.textContent.includes(expected.get(id)[1]),id);assert.match(n.textContent,/published special/i);assert.match(ui.$('#dishProgramPriceScope').textContent,/dine-in only.*2026-12-26.*confirm/i);assert.doesNotMatch(n.textContent,/Happy Hour|bar only|4–7 PM/);}
  }
  choose(ui,'Lunch');assert.equal(ui.win.document.querySelectorAll('#dishLookupResults .dish-program-rate').length,0);assert.equal(ui.win.location.href,route);
 }finally{ui.close();}
});
test('selected oyster has separate weekday and bar-only rate notes; prime rib rate links separate actual HTML source',async()=>{
 const ui=await mount('?dish=raw-oysters');try{
  ui.click('#selectedDish .dish-service-evidence summary');
  const rates=[...ui.win.document.querySelectorAll('#selectedDish .dish-evidence-rate')];assert.equal(rates.length,2);
  assert.match(rates[0].textContent,/Happy Hour.*bar only/i);assert.match(rates[1].textContent,/Wild Oyster Wednesday.*dine-in only/i);assert.doesNotMatch(rates[1].textContent,/4–7 PM/);
 }finally{ui.close();}
 const pr=await mount('?dish=thursday-prime-rib');try{
  pr.click('#selectedDish .dish-service-evidence summary');const rate=pr.$('#selectedDish .dish-evidence-rate');
  assert.match(rate.textContent,/\$25.*12 oz.*Prime Rib Thursday.*dine-in only/i);
  assert.equal(rate.querySelector('a').getAttribute('href'),'https://voodoobayou.com/menu/');
  assert.ok([...rate.closest('li').querySelectorAll('a')].some(a=>a.getAttribute('href').includes('.pdf')));
 }finally{pr.close();}
});
