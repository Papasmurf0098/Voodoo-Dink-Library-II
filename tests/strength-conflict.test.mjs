import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import * as catalog from '../js/catalog.js';
const entries=catalog.normalizeCatalog(JSON.parse(readFileSync(new URL('../data/drinks.json',import.meta.url),'utf8')));
test('exact strength conflicts are derived only from existing scoped record, not incidental notes or any menu claim',()=>{
  assert.equal(typeof catalog.recordedStrengthConflict,'function');
  const get=catalog.recordedStrengthConflict;
  const exact=entries.filter(e=>get(e)).map(e=>[e.id,get(e).menuAbv,get(e).referenceAbv]);
  assert.deepEqual(exact.sort(), [
    ['bud-light','5.0','4.2'],['corona-light','4.1','4.0'],['stella','5.2','5.0'],['victory-golden-monkey','9.0','9.5']
  ]);
  const stella=entries.find(e=>e.id==='stella');
  assert.equal(get({...stella,id:'other-beer'}),null,'no unreviewed profile inferred');
  assert.equal(get({...stella,id:undefined,name:undefined}),null,'missing identity cannot match');
  assert.equal(get({...stella,name:'Stella Artois Non-alcoholic'}),null,'no other expression inferred');
  assert.equal(get({...stella,menu:{...stella.menu,status:'not-found'}}),null);
  assert.equal(get({...stella,strength:{...stella.strength,abv:5.2}}),null);
  assert.equal(get({...stella,strength:{...stella.strength,note:'The venue menu lists 5.0%; the current U.S. producer page lists 5.0%. Confirm the served keg or bottle.'}}),null);
  assert.equal(get({...stella,strength:{...stella.strength,note:'Old menu listed 5.2%. Producer reference 5.0%.'}}),null);
});
