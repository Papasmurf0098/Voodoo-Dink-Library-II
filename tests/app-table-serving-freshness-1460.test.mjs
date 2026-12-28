import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until,root} from './app-fixture.mjs';
import {readFileSync} from 'node:fs';
const fetchWith=date=>async path=>{if(!path.endsWith('food.json'))return new Response(readFileSync(new URL(path,root),'utf8'));const food=JSON.parse(readFileSync(new URL(path,root),'utf8'));food.dishes.find(d=>d.id==='ribeye').checkedAt=date;return new Response(JSON.stringify(food));};
const second='#tableSecondRegularPrices';
const choose=(u,id)=>{const el=u.$('#tablePairingSelect');el.value=id;el.dispatchEvent(new u.win.Event('change',{bubbles:true}));};
test('table identifies a valid independently dated second portion without suggesting the held second price is available',async()=>{
 let u=await mount('?dish=raw-oysters&family=Wine',{fetch:fetchWith('2026-12-27')});try{
  u.click('#tablePairing summary');await until(()=>u.$('#tablePairingSelect').options.length>1);choose(u,'ribeye');const summary=u.$(second+' summary');
  assert.match(summary.textContent,/Second dish.*listed regular portion.*price needs recheck/i);assert.match(summary.getAttribute('aria-label'),/Cajun Ribeye/);
  u.click(second+' summary');const region=u.$(second);
  assert.match(region.textContent,/Regular menu price needs recheck.*16 oz bone-in.*2026-12-28/is);
  assert.match(region.querySelector('.table-primary-price-context').textContent,/Primary dish.*Raw Oysters.*\$15\.99/is);
  assert.doesNotMatch(region.textContent,/\$54\.99|\$64\.99/);assert.match(region.textContent,/not a calculated table total/i);
  assert.ok(region.querySelector('.dish-regular-serving-source a[href="https://voodoobayou.com/menu/"]'));
  assert.match(region.querySelector('.dish-regular-serving-source a').getAttribute('aria-label'),/Cajun Ribeye/);
  assert.equal(u.$('#dishSelect').value,'raw-oysters');u.click('[data-action="table-pairing-swap"]');assert.equal(u.$('#dishSelect').value,'ribeye');
  assert.match(u.$(second+' .table-primary-price-context').textContent,/Cajun Ribeye.*price needs recheck.*16 oz bone-in/is);
  assert.doesNotMatch(u.$(second).textContent,/\$54\.99|\$64\.99/);
 }finally{u.close();}
});
test('advancing the second menu listing beyond the serving audit removes both stale references; ordinary second price labels remain unchanged',async()=>{
 const u=await mount('?dish=raw-oysters&family=Wine',{fetch:fetchWith('2026-12-29')});try{
  u.click('#tablePairing summary');await until(()=>u.$('#tablePairingSelect').options.length>1);choose(u,'ribeye');
  assert.equal(u.$(second).hidden,true);assert.doesNotMatch(u.$(second).textContent,/16 oz|\$64\.99/);
  choose(u,'filet');assert.match(u.$(second+' summary').textContent,/Second dish.*regular menu prices/i);assert.match(u.$(second).textContent,/\$49\.99.*8 oz/is);
 }finally{u.close();}
});
