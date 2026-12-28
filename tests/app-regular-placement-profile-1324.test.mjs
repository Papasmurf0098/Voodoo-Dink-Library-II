import test from 'node:test';
import assert from 'node:assert/strict';
import{mount,until}from'./app-fixture.mjs';

test('open an exact member directly from its comparable placement and return to that same focused control',async()=>{
 const u=await mount('?q=Which+brunch+cocktails+under+%2420%3F');
 try{
  u.click('#drinkRegularPriceComparison summary');
  const group=[...u.$('#drinkRegularPriceComparisonGroups').children].find(x=>x.querySelector('b').textContent.includes('Bubbles'));
  group.querySelector('.regular-price-group-members summary').click();
  const b=group.querySelector('[data-drink-id="bellini"]');assert.ok(b);
  assert.match(b.getAttribute('aria-label'),/Bellini.*Bubbles/i);
  b.focus();b.click();await until(()=>u.$('#profileLayer').classList.contains('is-open'));
  assert.equal(new URL(u.win.location.href).searchParams.get('drink'),'bellini');
  u.click('.profile-back');await until(()=>!u.$('#profileLayer').classList.contains('is-open'));
  await until(()=>u.win.document.activeElement===b);
  assert.equal(u.$('#drinkRegularPriceComparison').open,true);
  assert.equal(group.querySelector('.regular-price-group-members').open,true);
  assert.equal(u.$('#searchInput').value,'Which brunch cocktails under $20?');
 }finally{u.close();}
});
test('stale member controls never open a profile after a pending budget destroys that exact group',async()=>{
 const u=await mount('?q=Which+brunch+cocktails+under+%2420%3F');
 try{
  u.click('#drinkRegularPriceComparison summary');
  const group=[...u.$('#drinkRegularPriceComparisonGroups').children].find(x=>x.querySelector('b').textContent.includes('Bottomless'));
  group.querySelector('.regular-price-group-members summary').click();
  const b=group.querySelector('[data-drink-id="bottomless-mimosa"]');assert.ok(b);
  const f=u.$('#searchInput');f.value='Which brunch cocktails under $15?';f.dispatchEvent(new u.win.Event('input',{bubbles:true}));
  b.click();assert.equal(u.$('#profileLayer').classList.contains('is-open'),false);assert.equal(new URL(u.win.location.href).searchParams.has('drink'),false);
  await until(()=>u.$('#resultCount').textContent==='2 profiles');
  assert.doesNotMatch(u.$('#drinkRegularPriceComparison').textContent,/Bottomless/);
 }finally{u.close();}
});
