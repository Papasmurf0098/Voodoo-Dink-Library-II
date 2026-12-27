import test from 'node:test';
import assert from 'node:assert/strict';
import {drinkProgramStudyScope,getDailyDrinkSpecialRows,getDrinkProgramStudyCards,relatedDrinkProgramSection,exactFoodProgramQuery} from '../js/catalog.js';
import {mount,until} from './app-fixture.mjs';
test('bounded explicit beverage questions resolve only existing precise group charts, not ambiguous food, timing or availability questions',()=>{
 for(const [q,canonical] of [['What are the Happy Hour drinks?','happy hour drinks'],['How much is Bourbon Bash?','bourbon bash'],["What's the High Noon bucket?",'high noon bucket'],['Show me the daily drink specials','daily drink specials'],['Prices for Fat Tuesday drinks','fat tuesday drinks'],['What is the monthly whiskey flight?','monthly whiskey flight'],['What is the brunch drink special?','brunch drink special']]){
  assert.equal(drinkProgramStudyScope(q),drinkProgramStudyScope(canonical));assert.deepEqual(getDailyDrinkSpecialRows(q),getDailyDrinkSpecialRows(canonical));assert.deepEqual(getDrinkProgramStudyCards(q),getDrinkProgramStudyCards(canonical));assert.equal(relatedDrinkProgramSection(q),relatedDrinkProgramSection(canonical));assert.equal(exactFoodProgramQuery(q),'');
 }
 for(const q of ['What is Happy Hour?','How much is Happy Hour menu?','How much are Happy Hour oysters?','When is Happy Hour?','How much is High Noon bucket today?','Is Bourbon Bash available?','What is Fat Tuesday?','Show bourbon','Prices for Cabernet','What is constructor'])assert.equal(drinkProgramStudyScope(q),'',q);
 assert.equal(drinkProgramStudyScope('happy hour'),'happy-hour');assert.equal(exactFoodProgramQuery('How much are Happy Hour oysters?'),'program:happy-hour-oysters');
});
test('direct spoken beverage query keeps exact chart, named roster and original return words',async()=>{
 const words='What are the Happy Hour drinks?';const ui=await mount('?q='+encodeURIComponent(words));try{
  await until(()=>!ui.$('#dailyDrinkReference').hidden);assert.match(ui.$('#dailyDrinkReferenceTitle').textContent,/Happy Hour.*6 source rows/);assert.equal(ui.$('#dailyDrinkReferenceRows').children.length,6);
  assert.match(ui.$('#menuSectionQueryJump').textContent,/8/);const route=ui.win.location.href;ui.click('#menuSectionQueryJump');assert.equal(ui.$('#resultCount').textContent,'8 profiles');
  ui.click('#menuSectionQueryReturn');await until(()=>ui.win.location.href===route);assert.equal(ui.$('#searchInput').value,words);assert.equal(ui.$('#dailyDrinkReferenceRows').children.length,6);
  ui.click('[data-action="study-start-price"]');assert.equal(ui.$('#studyPanel').hidden,false);assert.equal(ui.$('#dailyDrinkReference').hidden,true);ui.click('[data-action="study-exit"]');assert.equal(ui.$('#dailyDrinkReference').hidden,false);assert.equal(ui.$('#searchInput').value,words);
 }finally{ui.close();}
});
