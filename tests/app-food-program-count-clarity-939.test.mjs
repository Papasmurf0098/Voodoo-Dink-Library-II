import test from 'node:test';
import assert from 'node:assert/strict';
import {mount} from './app-fixture.mjs';
test('source roster count explicitly names dishes, not the selected drink pairing count',async()=>{
 const ui=await mount('?family=Wine&dish=raw-oysters');try{
  ui.click('#selectedDish .dish-service-evidence summary');const button=ui.$('[data-action="dish-note-food-program"][data-service="program:happy-hour-oysters"]');
  assert.equal(ui.$('#resultCount').textContent,'3 profiles');assert.match(button.textContent,/Browse Happy Hour oysters \(4 menu dishes\)/);assert.match(button.getAttribute('aria-label'),/4 menu dishes.*keeps.*Raw Oysters/i);
  button.click();assert.match(button.textContent,/Return to Happy Hour oysters lookup/);assert.match(button.getAttribute('aria-label'),/return.*Happy Hour oysters.*Raw Oysters/i);
 }finally{ui.close();}
});
test('partial recovery distinctly identifies reviewed pairings and the exact retained dish for assistive navigation',async()=>{
 const ui=await mount('?family=Wine&dish=fried-oyster-po-boy&q=you%20pick%202');try{
 const b=ui.$('#foodProgramPairingRecovery');assert.equal(b.hidden,false);assert.match(b.getAttribute('aria-label'),/Show 2 reviewed pairings.*clear food search only.*keeps Fried Oyster Po.*Boy/i);assert.match(b.textContent,/2 reviewed pairings/);
 }finally{ui.close();}
});
