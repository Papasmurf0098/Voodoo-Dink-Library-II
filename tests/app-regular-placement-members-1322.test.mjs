import test from 'node:test';
import assert from 'node:assert/strict';
import {mount} from './app-fixture.mjs';
test('equal-price Beer groups expose complete individual named placements on demand, not a combined ranking',async()=>{
 const u=await mount('?family=Beer');
 try{
  u.click('#regularPriceScanToggle');u.click('#drinkRegularPriceComparison summary');
  const rows=[...u.$('#drinkRegularPriceComparisonGroups').children],draft=rows.find(r=>r.querySelector('b').textContent==='Drafts'),bottles=rows.find(r=>r.querySelector('b').textContent==='Bottles & Cans');
  const [d,b]=[draft,bottles].map(r=>r.querySelector('.regular-price-group-members'));
  assert.ok(d&&b);assert.equal(d.open,false);assert.equal(b.open,false);
  assert.match(d.querySelector('summary').getAttribute('aria-label'),/Drafts.*8/);
  assert.match(b.querySelector('summary').getAttribute('aria-label'),/Bottles & Cans.*5/);
  u.click('#drinkRegularPriceComparisonGroups li[data-regular-price-group]:last-child .regular-price-group-members summary');
  assert.equal(d.open,true);assert.equal(b.open,false);
  const members=[...d.querySelectorAll('li'),...b.querySelectorAll('li')];
  assert.equal(members.length,13);assert.equal(new Set(members.map(x=>x.querySelector('span').textContent)).size,13);
  assert.ok(members.every(x=>x.querySelector('strong').textContent==='$7 each'));
  const sort=u.$('#sortSelect');sort.value='name-desc';sort.dispatchEvent(new u.win.Event('change',{bubbles:true}));assert.equal(d.open,true);
 }finally{u.close();}
});
test('budget-specific group members include only matching regular amounts and close on a changed budget',async()=>{
 const u=await mount('?q=Which+brunch+cocktails+under+%2415%3F');
 try{
  const detail=u.$('#drinkRegularPriceComparison');u.click('#drinkRegularPriceComparison summary');
  const rows=[...detail.querySelectorAll('[data-regular-price-group]')];assert.equal(rows.length,1);
  const members=rows[0].querySelector('.regular-price-group-members');assert.ok(members);
  members.querySelector('summary').click();assert.equal(members.open,true);
  assert.equal(members.querySelectorAll('li').length,2);
  assert.match(members.textContent,/Bellini.*\$11/is);assert.match(members.textContent,/Aperol Spritz.*\$14/is);
  assert.doesNotMatch(members.textContent,/Mimosa|\$18|\$80|\$17\.99/);
  const f=u.$('#searchInput');f.value='Which brunch cocktails under $20?';f.dispatchEvent(new u.win.Event('input',{bubbles:true}));
  assert.equal(detail.hidden,true);u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));
  assert.equal(detail.hidden,false);assert.equal(detail.open,false);assert.ok([...detail.querySelectorAll('.regular-price-group-members')].every(x=>!x.open));
 }finally{u.close();}
});
