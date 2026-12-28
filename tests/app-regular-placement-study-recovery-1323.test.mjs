import test from 'node:test';
import assert from 'node:assert/strict';
import {mount} from './app-fixture.mjs';
test('exact price comparison and its expanded matching member list return after tasting practice ends',async()=>{
 const u=await mount('?q=Which+brunch+cocktails+under+%2420%3F');
 try{
  const panel=u.$('#drinkRegularPriceComparison');
  u.click('#drinkRegularPriceComparison summary');
  const group=[...panel.querySelectorAll('[data-regular-price-group]')].find(x=>x.querySelector('b').textContent.includes('Bubbles'));
  const members=group.querySelector('.regular-price-group-members');
  members.querySelector('summary').click();assert.equal(members.open,true);
  u.click('[data-action="study-start"]');assert.equal(panel.hidden,true);
  u.click('[data-action="study-end"]');assert.equal(panel.hidden,false);
  assert.equal(panel.open,true);assert.equal(members.open,true);
  assert.equal([...panel.querySelectorAll('[data-regular-price-group]')].find(x=>x.querySelector('b').textContent.includes('Bubbles')).querySelector('.regular-price-group-members'),members);
  assert.equal(group.isConnected,true);assert.match(members.textContent,/Bellini.*\$11/is);
  assert.equal(u.$('#searchInput').value,'Which brunch cocktails under $20?');
  assert.equal(u.$('#resultCount').textContent,'6 profiles');
 }finally{u.close();}
});
