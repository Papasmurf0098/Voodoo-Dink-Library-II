import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,until,root} from './app-fixture.mjs';
const open=async ui=>{ui.click('#tablePairing summary');await until(()=>ui.$('#tablePairingSelect').options.length>1);};
const choose=(ui,id)=>{const s=ui.$('#tablePairingSelect');s.value=id;s.dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
const groups=ui=>[...ui.$('#tablePairingSelect').querySelectorAll('optgroup')];
const option=(ui,id)=>[...ui.$('#tablePairingSelect').options].find(o=>o.value===id);
const ids=group=>[...group.querySelectorAll('option')].map(o=>o.value).sort();
const sideIds=['caesar','cajun-fries-lunch-special','gumbo','pear','red-beans-rice','smokey-collards'].sort();
const entreeIds=['blackened-chicken-po-boy','fried-chicken-lunch-special','fried-oyster-po-boy','shrimp-po-boy','wings'].sort();
test('You Pick 2 exact entree groups recorded soup salad and side choices first without hiding other dishes',async()=>{
 const ui=await mount('?dish=fried-chicken-lunch-special');try{
  assert.equal(ui.$('#tablePairingSelect').options.length,1);await open(ui);
  const [side,other]=groups(ui);assert.ok(side,'native menu-listed context group');assert.match(side.label,/You Pick 2.*soup.*salad.*side/i);assert.deepEqual(ids(side),sideIds);assert.match(other.label,/Other recorded dishes/);
  assert.equal(ui.$('#tablePairingSelect').options.length,67);assert.equal(new Set([...ui.$('#tablePairingSelect').options].map(o=>o.value)).size,67);assert.ok(ids(other).includes('burger'));assert.ok(!option(ui,'fried-chicken-lunch-special'));
  assert.match(option(ui,'cajun-fries-lunch-special').textContent,/\(4\)$/);assert.match(option(ui,'smokey-collards').textContent,/\(1\)$/);assert.match(option(ui,'red-beans-rice').textContent,/\(1\)$/);
  const note=ui.$('#tablePairingProgram');assert.ok(!note.hidden);assert.match(note.textContent,/confirm current service.*portion/i);assert.match(note.textContent,/ordinary dish/i);
  const href=ui.win.location.href;choose(ui,'cajun-fries-lunch-special');assert.equal(ui.$('#resultCount').textContent,'6 profiles');assert.match(ui.$('#tablePairingCount').textContent,/4 reviewed profiles/);
  assert.equal(ui.win.location.href,href);
  assert.match(ui.$('[data-drink-id="san-pellegrino"].table-pairing-open').closest('article').querySelector('.table-pairing-type').textContent,/Water.*Sparkling mineral water/);
  assert.match(ui.$('[data-drink-id="opera-prima"].table-pairing-open').closest('article').querySelector('.table-pairing-type').textContent,/Wine.*Sparkling wine/);
 }finally{ui.close();}
});
test('opposite group reflects exact entree choices for lunch fries, and is absent for ordinary dishes',async()=>{
 const ui=await mount('?dish=cajun-fries-lunch-special');try{await open(ui);const first=groups(ui)[0];assert.ok(first);assert.match(first.label,/You Pick 2.*entree/i);assert.deepEqual(ids(first),entreeIds);assert.equal(option(ui,'fried-chicken-lunch-special').textContent.endsWith('(4)'),true);
  const primary=ui.$('#dishSelect');primary.value='gumbo';primary.dispatchEvent(new ui.win.Event('change',{bubbles:true}));await open(ui);assert.equal(groups(ui).length,0);assert.equal(ui.$('#tablePairingProgram').hidden,true);assert.equal(ui.$('#tablePairingSelect').options.length,67);
 }finally{ui.close();}
});
test('program grouping and selected native option are stable across narrowing to the nonalcoholic match',async()=>{
 const ui=await mount('?dish=fried-chicken-lunch-special');try{await open(ui);choose(ui,'cajun-fries-lunch-special');const first=groups(ui)[0],opt=option(ui,'cajun-fries-lunch-special');assert.ok(first);const query=ui.$('#searchInput');query.value='S.Pellegrino';query.dispatchEvent(new ui.win.Event('input',{bubbles:true}));await until(()=>ui.$('#tablePairingCount').textContent.includes('1 reviewed profile'));
  assert.equal(groups(ui)[0],first);assert.equal(option(ui,'cajun-fries-lunch-special'),opt);assert.equal(ui.$('#tablePairingSelect').value,'cajun-fries-lunch-special');assert.match(opt.textContent,/\(1\)$/);assert.equal(ui.$('#resultCount').textContent,'1 profile');assert.equal(ui.win.document.querySelectorAll('.table-pairing-open').length,1);
 }finally{ui.close();}
});
test('an option without an exact retained service note is never grouped as a program choice',async()=>{
 const food=JSON.parse(readFileSync(new URL('data/food.json',root),'utf8'));const pear=food.dishes.find(d=>d.id==='pear');pear.serviceEvidence=pear.serviceEvidence.filter(n=>n.label!=='You Pick 2 lunch special');
 const ui=await mount('?dish=fried-chicken-lunch-special',{fetch:async path=>new Response(path.endsWith('food.json')?JSON.stringify(food):readFileSync(new URL(path,root),'utf8'))});try{await open(ui);assert.deepEqual(ids(groups(ui)[0]),sideIds.filter(x=>x!=='pear'));assert.equal(option(ui,'pear').parentElement.label,'Other recorded dishes');}finally{ui.close();}
});
test('changed dated choice evidence keeps ordinary pairing available but removes stale complementary group and combination price',async()=>{
 const payload=JSON.parse(readFileSync(new URL('data/food.json',root),'utf8'));
 const pear=payload.dishes.find(d=>d.id==='pear');const note=pear.serviceEvidence.find(n=>n.label==='You Pick 2 lunch special');note.checkedAt='2026-12-27';note.detail='Synthetic newer choice note; exact group not restated.';
 const fetch=async path=>new Response(path.endsWith('food.json')?JSON.stringify(payload):readFileSync(new URL(path,root),'utf8'));
 const ui=await mount('?dish=fried-chicken-lunch-special',{fetch});try{await open(ui);assert.deepEqual(ids(groups(ui)[0]),sideIds.filter(x=>x!=='pear'));assert.equal(option(ui,'pear').parentElement.label,'Other recorded dishes');choose(ui,'pear');assert.equal(ui.$('#tablePairingPriceScope').hidden,true);assert.equal(ui.$('#tablePairingSelect').value,'pear');assert.match(ui.$('#tablePairingCount').textContent,/reviewed profile|No shared/i);}finally{ui.close();}
 const anchor=payload.dishes.find(d=>d.id==='fried-chicken-lunch-special').serviceEvidence.find(n=>n.label==='You Pick 2 lunch special');anchor.checkedAt='2026-12-27';anchor.detail='Synthetic newer anchor note; exact group not restated.';
 const other=await mount('?dish=fried-chicken-lunch-special',{fetch});try{await open(other);assert.equal(groups(other).length,0);assert.equal(other.$('#tablePairingProgram').hidden,true);assert.equal(other.$('#tablePairingPriceScope').hidden,true);choose(other,'cajun-fries-lunch-special');assert.equal(other.$('#tablePairingPriceScope').hidden,true);assert.match(other.$('#tablePairingCount').textContent,/4 reviewed profiles/);}finally{other.close();}
});
