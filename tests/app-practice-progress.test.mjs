import {expectedRounds,expectedReferenceCount} from './reference-expectations.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {mount} from './app-fixture.mjs';
const start='[data-action="study-start"]',reveal='[data-action="study-reveal"]',next='[data-action="study-next"]';
test('ordinary primary selection shows exact count of eligible study cards rather than total matching profiles',async()=>{
 const ui=await mount();
 try{
  assert.equal(ui.$('#resultCount').textContent,'359 profiles');
  assert.equal(ui.$(start).textContent,'Study selection (310)');
  ui.click(start);assert.match(ui.$('#studyProgress').textContent,/1 of 10/);
 }finally{ui.close();}
});
test('last card distinguishes finishing this round from finishing all available practice',async()=>{
 const ui=await mount('?tasting=1&tastingStage=Additional+references&family=Wine');
 try{
  // Wine has enough reviewed cards for multiple rounds. Mark the
  // first for optional review so the final card still has another round.
  ui.click(start);ui.click(reveal);ui.click('[data-action="study-mark"]');
  for(let n=1;n<9;n++){ui.click(reveal);ui.click(next);}
  ui.click(reveal);assert.equal(ui.$(next).textContent,'Finish round');
  ui.click(next);assert.match(ui.$('#studyPanel').textContent,/1 set aside for optional review/);
  const rounds=expectedRounds(expectedReferenceCount('Additional references','Wine'));assert.ok(rounds.length>1);
  for(const length of rounds.slice(1)){
   ui.click('[data-action="study-continue"]');
   for(let n=0;n<length-1;n++){ui.click(reveal);ui.click(next);}
   ui.click(reveal);assert.equal(ui.$(next).textContent,'Finish round');
   ui.click(next);assert.match(ui.$('#studyPanel').textContent,/1 set aside for optional review/);
  }
  ui.click('[data-action="study-repeat"]');ui.click(reveal);
  assert.equal(ui.$(next).textContent,'Finish');ui.click(next);
  assert.match(ui.$('#studyPanel').textContent,/No new cards remaining/);
 }finally{ui.close();}
});
