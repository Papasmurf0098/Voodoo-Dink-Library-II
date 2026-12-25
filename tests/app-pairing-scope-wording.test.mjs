import test from 'node:test';
import assert from 'node:assert/strict';
import {mount} from './app-fixture.mjs';
test('pairing headers use recipe evidence for house cocktails and mocktails and bottle evidence for named whiskey references',async()=>{
 const examples=[
  ['the-grinch',/conditional on the documented recipe/i,/conditional on the reference bottle/i],
  ['frozen-bourbon-milk-punch',/conditional on the documented recipe/i,/conditional on the reference bottle/i],
  ['blackberry-lemonade',/conditional on the documented recipe/i,/conditional on the reference bottle/i],
  ['evan-williams-bottled-in-bond-100-proof',/conditional on the reference bottle/i,/conditional on the documented recipe/i],
 ];
 for(const [id,wanted,unwanted] of examples){
  const ui=await mount('?drink='+id);
  try{
   const heading=ui.$('#profilePairings .pairing-note');assert.ok(heading,id);
   assert.match(heading.textContent,wanted,id);assert.doesNotMatch(heading.textContent,unwanted,id);
   if(id==='the-grinch')assert.match(heading.textContent,/Seasonal listing: confirm current service/i);
  }finally{ui.close();}
 }
});
