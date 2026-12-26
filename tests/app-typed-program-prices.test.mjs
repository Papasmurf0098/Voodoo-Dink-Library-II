import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount,until} from './app-fixture.mjs';
import {validateFood} from '../js/data.js';
import * as cat from '../js/catalog.js';
const food=validateFood(JSON.parse(readFileSync(new URL('data/food.json',root),'utf8')));
const get=id=>food.find(d=>d.id===id);
const cases=[
 ['Wednesday','program:wild-oyster-wednesday',4],['Fat Tuesday','program:fat-tuesdays',5],['Happy Hour','happy-hour',13],['Thursday prime rib','program:prime-rib-thursday',1],['Prime Rib Thursday','program:prime-rib-thursday',2]
];
test('any-service explicit single full program carries only prices for the matching exact evidenced note',()=>{
 assert.equal(typeof cat.getPublishedDishLookupRate,'function');
 for(const [query,program,count] of cases){
  const original=cat.searchDishes(food,query,'');assert.equal(original.length,count,query);
  const rates=original.map(d=>cat.getPublishedDishLookupRate(d,query,''));
  assert.equal(rates.filter(Boolean).length,count,query);for(const r of rates){assert.equal(r.programId,program);assert.equal(r.checkedAt,'2026-12-26');assert.equal(r.sourceUrl,'https://voodoobayou.com/menu/');}
 }
 for(const q of ['oysters','prime rib','Wed','Happy','hour','Fat Tuesdays Happy Hour','Wednesday Thursday','Tuesday Happy Hour']){
  assert.equal(food.some(d=>cat.getPublishedDishLookupRate(d,q,'')),false,q);
 }
 assert.equal(cat.getPublishedDishLookupRate(get('raw-oysters'),'Wednesday','Lunch'),null);
 assert.equal(cat.getPublishedDishLookupRate(get('raw-oysters'),'Wednesday','program:happy-hour'),null);
 assert.equal(cat.getPublishedDishLookupRate(get('raw-oysters'),'raw','program:happy-hour').rate,'$1.55 each');
 assert.equal(cat.getPublishedDishLookupRate(get('cajun-crab-hushpuppies'),'Happy Hour',''),null);
 assert.equal(cat.getPublishedDishLookupRate({...get('raw-oysters'),status:'not-found'},'Wednesday',''),null);
});
const query=(ui,value,dispatch=true)=>{const n=ui.$('#dishLookupInput');n.value=value;if(dispatch)n.dispatchEvent(new ui.win.Event('input',{bubbles:true}));};
const choose=(ui,value)=>{const n=ui.$('#dishServiceSelect');n.value=value;n.dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
test('typed prices appear without changing the local selector or drink route, and clear on ordinary lookup',async()=>{
 const ui=await mount('?family=Wine');try{
  const route=ui.win.location.href;ui.click('#dishLookup summary');await until(()=>ui.win.document.activeElement.id==='dishLookupInput');
  for(const [q,p,n] of cases){
   query(ui,q);assert.match(ui.$('#dishLookupCount').textContent,new RegExp('^'+n+' dish'));
   const rows=[...ui.win.document.querySelectorAll('#dishLookupResults .dish-program-rate')];assert.equal(rows.length,Math.min(n,8),q);
   assert.ok(rows.every(r=>r.dataset.program===p));
   assert.equal(ui.$('#dishProgramPriceScope').hidden,false);assert.match(ui.$('#dishProgramPriceScope').textContent,/2026-12-26.*confirm/i);
   assert.equal(ui.$('#dishServiceSelect').value,'');assert.equal(ui.win.location.href,route);
  }
  query(ui,'raw oysters');assert.equal(ui.$('#dishProgramPriceScope').hidden,true);assert.equal(ui.$('#dishLookupResults .dish-program-rate'),null);
  query(ui,'Wednesday');choose(ui,'Lunch');assert.equal(ui.$('#dishProgramPriceScope').hidden,true);
  assert.equal(ui.win.location.href,route);
 }finally{ui.close();}
});
test('typed prime rib uses exact source heading even when ordinary alias matches, not general dish title',async()=>{
 const ui=await mount('?family=Wine');try{
  ui.click('#dishLookup summary');query(ui,'Thursday prime rib');
  const p=ui.$('[data-dish="thursday-prime-rib"] .dish-program-rate');assert.match(p.textContent,/\$25.*12 oz/i);
  ui.click('#dishLookupResults [data-dish="thursday-prime-rib"]');
  const heading=ui.win.document.activeElement;
  assert.equal(heading.tagName,'H4');assert.match(heading.textContent,/Thursday special.*PDF/i);
  assert.match(ui.$('#selectedDish .dish-evidence-rate').textContent,/\$25.*Prime Rib Thursday/i);
  assert.equal(ui.$('#selectedDish .dish-evidence-rate a').getAttribute('href'),'https://voodoobayou.com/menu/');
 }finally{ui.close();}
});
test('a stale same-dish row cannot open a different special without rechecking current lookup',async()=>{
 const ui=await mount('?family=Wine');try{
  ui.click('#dishLookup summary');query(ui,'Wednesday');
  const stale=ui.$('#dishLookupResults [data-dish="raw-oysters"]');assert.ok(stale.querySelector('.dish-program-rate'));
  query(ui,'Happy Hour',false);stale.click();
  assert.equal(ui.$('#dishSelect').value,'');assert.equal(ui.win.document.activeElement.id,'dishLookupInput');
  query(ui,'Happy Hour raw oysters');
  ui.click('#dishLookupResults [data-dish="raw-oysters"]');
  assert.equal(ui.$('#dishSelect').value,'raw-oysters');assert.equal(ui.win.document.activeElement.textContent,'Happy Hour oysters');
 }finally{ui.close();}
});
