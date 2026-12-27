import test from 'node:test';import assert from 'node:assert/strict';import {resolveStudyRoster} from '../js/catalog.js';
test('named and already prepared practice pools never trigger ordinary collection traversal, including explicit empty pools',()=>{
 const pair=[{id:'one'},{id:'two'}],prepared=[{id:'three'}],empty=[];let reads=0;
 const read=()=>{reads++;return prepared;};
 for(let i=0;i<400;i++){assert.equal(resolveStudyRoster(pair,null,read),pair);assert.equal(resolveStudyRoster(empty,prepared,read),empty);}
 assert.equal(resolveStudyRoster(null,prepared,read),prepared);
 assert.equal(resolveStudyRoster(null,empty,read),empty);
 assert.equal(reads,0);
 assert.equal(resolveStudyRoster(null,null,read),prepared);assert.equal(reads,1);
});
