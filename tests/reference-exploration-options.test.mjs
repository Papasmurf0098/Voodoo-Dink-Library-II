import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {normalizeCatalog,referenceExplorationOptions,filterCatalog,tastingMatchLines} from '../js/catalog.js';
import {FILTER_DEFAULTS} from '../js/route.js';
import {getIndependentTastingReference} from '../js/provenance.js';
import {root} from './app-fixture.mjs';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const stages=['Additional palate / texture','Additional aroma','Additional finish'];
test('every offered word leads to the exact counted independent-stage destination with literal matches',()=>{
 let eligible=0,offered=0;
 for(const origin of entries){
  const ref=getIndependentTastingReference(origin);
  for(const stage of stages){
   const choices=referenceExplorationOptions(entries,origin,stage);
   assert.ok(choices.length<=4);
   assert.equal(new Set(choices.map(x=>x.note)).size,choices.length);
   if(!ref)assert.equal(choices.length,0);
   for(const {note,count} of choices){
    offered++;
    assert.ok(/^[a-z]+$/.test(note));
    assert.ok(tastingMatchLines(origin,note,stage).length);
    const matches=filterCatalog(entries,{...FILTER_DEFAULTS,scope:'all',family:origin.family,query:note,tastingOnly:true,tastingStage:stage});
    assert.equal(matches.length,count,origin.id+' '+stage+' '+note);
    assert.ok(count>1&&matches.includes(origin));
    for(const match of matches){
     assert.ok(match._tastingStageTokens[stage].filter(word=>word.startsWith(note)).every(word=>word===note||word===note+'s'));
     assert.ok(getIndependentTastingReference(match));
    }
   }
   if(choices.length)eligible++;
  }
 }
 assert.ok(eligible>0&&offered>eligible);
 assert.deepEqual(referenceExplorationOptions(entries,entries[0],'Palate'),[]);
 assert.deepEqual(referenceExplorationOptions(entries,entries[0],'Additional references'),[]);
});
test('synthetic prefix ambiguity, different families and aliases do not become tasting shortcuts',()=>{
 const stage=stages[0],origin={id:'one',family:'Whiskey',_tastingStageTokens:{[stage]:['pine','apricot','honey']}};
 const peer={id:'two',family:'Whiskey',_tastingStageTokens:{[stage]:['pineapple','apricots','honey']}};
 const unrelated={id:'three',family:'Wine',_tastingStageTokens:{[stage]:['apricot','honey']}};
 assert.deepEqual(referenceExplorationOptions([origin,peer,unrelated],origin,stage),[{note:'apricot',count:2},{note:'honey',count:2}]);
 assert.deepEqual(referenceExplorationOptions([origin,unrelated],origin,stage),[]);
 assert.deepEqual(referenceExplorationOptions([origin,{...peer,duplicateOf:'one'}],origin,stage),[]);
});

test('representative paired options exactly match the same dish plus literal stage search, with independently computed scope',()=>{
 let offered=0;
 for(const [id,dish] of [
  ['jim-beam-bonded','roast-chicken'],['jim-beam-bonded','cornbread'],
  ['terrazas','ribeye'],['balcones-texas-pot-still-bourbon','chocolate'],['makers-mark','prime-rib-po-boy']
 ]){
  const origin=entries.find(e=>e.id===id);assert.ok(origin);
  for(const stage of stages)for(const {note,count} of referenceExplorationOptions(entries,origin,stage,dish)){
   offered++;const matched=filterCatalog(entries,{...FILTER_DEFAULTS,scope:'all',family:origin.family,dish,query:note,tastingOnly:true,tastingStage:stage});
   assert.equal(count,matched.length);assert.ok(count>1&&matched.includes(origin));
   for(const e of matched){
    assert.ok(e.pairings.restaurant.some(p=>p.dishId===dish));
    assert.ok(e._tastingStageTokens[stage].filter(word=>word.startsWith(note)).every(word=>word===note||word===note+'s'));
   }
  }
 }
 assert.ok(offered>0);
 const origin=entries.find(e=>e.id==='jim-beam-bonded');
 assert.deepEqual(referenceExplorationOptions(entries,origin,stages[0],'raw-oysters'),[]);
 const pair=id=>({restaurant:[{dishId:id}]});
 const stage=stages[0],one={id:'one',family:'Whiskey',pairings:pair('dish'),_tastingStageTokens:{[stage]:['pine']}};
 const two={id:'two',family:'Whiskey',pairings:pair('dish'),_tastingStageTokens:{[stage]:['pine']}};
 const three={id:'three',family:'Whiskey',pairings:pair('elsewhere'),_tastingStageTokens:{[stage]:['pineapple']}};
 assert.deepEqual(referenceExplorationOptions([one,two,three],one,stage),[]);
 assert.deepEqual(referenceExplorationOptions([one,two,three],one,stage,'dish'),[{note:'pine',count:2}]);
});

test('two-dish review words are counted directly in the exact shared intersection',()=>{
 const stage=stages[0],origin=entries.find(e=>e.id==='jim-beam-bonded');
 const choices=referenceExplorationOptions(entries,origin,stage,'roast-chicken','cornbread');
 assert.equal(choices.find(x=>x.note==='apricot')?.count,3);
 for(const {note,count} of choices){
  const matching=filterCatalog(entries,{...FILTER_DEFAULTS,family:'Whiskey',dish:'roast-chicken',query:note,tastingOnly:true,tastingStage:stage})
   .filter(e=>e.pairings.restaurant.some(p=>p.dishId==='cornbread'));
  assert.equal(matching.length,count);assert.ok(matching.includes(origin));
  for(const e of matching)assert.ok(e._tastingStageTokens[stage].filter(word=>word.startsWith(note)).every(word=>word===note||word===note+'s'));
 }
 assert.deepEqual(referenceExplorationOptions(entries,origin,stage,'roast-chicken','roast-chicken'),[]);
 assert.deepEqual(referenceExplorationOptions(entries,origin,stage,'roast-chicken','raw-oysters'),[]);
 assert.deepEqual(referenceExplorationOptions(entries,origin,stage,'','cornbread'),[]);
 const pair=(...ids)=>({restaurant:ids.map(dishId=>({dishId}))});
 const one={id:'one',family:'Whiskey',pairings:pair('a','b'),_tastingStageTokens:{[stage]:['pine']}};
 const two={id:'two',family:'Whiskey',pairings:pair('a','b'),_tastingStageTokens:{[stage]:['pine']}};
 const three={id:'three',family:'Whiskey',pairings:pair('a'),_tastingStageTokens:{[stage]:['pineapple']}};
 assert.deepEqual(referenceExplorationOptions([one,two,three],one,stage,'a'),[]);
 assert.deepEqual(referenceExplorationOptions([one,two,three],one,stage,'a','b'),[{note:'pine',count:2}]);
});
