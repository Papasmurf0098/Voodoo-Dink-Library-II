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
