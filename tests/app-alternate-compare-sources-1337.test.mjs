import test from 'node:test';
import assert from 'node:assert/strict';
import {mount} from './app-fixture.mjs';

test('manual alternate strength comparisons identify the exact market and leave separately matched recorded sources accessible',async()=>{
 const u=await mount('?drink=don-julio-70-cristalino&compare=don-julio-1942');
 try{
  const cells=[...u.$('#compareStrengthReference').querySelectorAll('[data-strength-evidence]')];
  for(const cell of cells){
   assert.match(cell.textContent,/Mexico producer/);
   assert.match(cell.textContent,/alternate proof not stated/i);
   assert.equal(cell.dataset.strengthEvidence,'label-check');
   const links=[...cell.querySelectorAll('a')];assert.equal(links.length,2);
   assert.match(links[0].getAttribute('aria-label'),/alternate/);
   assert.match(links[1].getAttribute('aria-label'),/recorded.*source/i);
   assert.notEqual(links[0].href,links[1].href);
   assert.match(links[0].href,/\/es-mx\//);
   assert.doesNotMatch(links[1].href,/\/es-mx\//);
  }
  assert.match(cells[0].textContent,/35% ABV/);
  assert.match(cells[1].textContent,/38% ABV/);
  assert.doesNotMatch(cells.map(c=>c.textContent).join(' '),/70 proof|76 proof/);
  assert.match(u.$('#compareStrengthReference').textContent,/not verified venue strength or serving size/i);
 }finally{u.close();}
});
