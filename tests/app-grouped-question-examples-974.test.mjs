import test from 'node:test';
import assert from 'node:assert/strict';
import {mount} from './app-fixture.mjs';
test('example guide groups workflows and offers explicit two-dish and relationship questions without auto-opening',async()=>{
 const ui=await mount('?family=Wine');try{
  const help=ui.$('#searchQuestionHelp');ui.click('#searchQuestionHelp summary');
  assert.deepEqual([...help.querySelectorAll('.search-question-group h3')].map(x=>x.textContent),['Menu and dishes','Pairing questions','Drink references']);
  const pair=[...help.querySelectorAll('button')].find(x=>x.textContent==='What pairs with Raw Oysters and Gumbo Ya Ya?');assert.ok(pair);pair.click();assert.equal(help.open,false);assert.match(ui.$('#pairingQuestionJump').textContent,/1 shared reviewed pairing/);assert.equal(ui.$('#dishSelect').value,'');
  ui.click('#searchQuestionHelp summary');const check=[...help.querySelectorAll('button')].find(x=>x.textContent==='Does Santa Margherita Pinot Grigio pair with Raw Oysters?');assert.ok(check);check.click();assert.match(ui.$('#drinkQuestionJump').textContent,/Reviewed pairing/);assert.equal(ui.$('#profileLayer').classList.contains('is-open'),false);
 }finally{ui.close();}
});
