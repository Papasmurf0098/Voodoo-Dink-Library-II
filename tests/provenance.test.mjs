import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {partitionSources, accessStatusLabel, reviewStatusLabel} from '../js/provenance.js';

test('latest and historical evidence partition retains every stored source record without reclassifying older duplicate URLs',()=>{
  const entries=JSON.parse(readFileSync(new URL('../data/drinks.json',import.meta.url),'utf8')).entries;
  let currentCount=0,historyCount=0,sourceCount=0;
  for(const entry of entries){
    const research=entry.research;
    const before=JSON.stringify(research);
    const {current,historical,unmatched}=partitionSources(research);
    assert.equal(current.length+historical.length,research.sources.length,entry.id);
    assert.equal(unmatched.length,0,entry.id);
    assert.ok(current.every(source=>source.accessed===research.flavorCheck.checkedAt && research.flavorCheck.evidenceUrls.includes(source.url)),entry.id);
    assert.ok(historical.every(source=>source.accessed!==research.flavorCheck.checkedAt || !research.flavorCheck.evidenceUrls.includes(source.url)),entry.id);
    const restored=[...current,...historical].map(source=>JSON.stringify(source)).sort();
    assert.deepEqual(restored,research.sources.map(source=>JSON.stringify(source)).sort(),entry.id);
    assert.equal(JSON.stringify(research),before,entry.id);
    currentCount+=current.length;historyCount+=historical.length;sourceCount+=research.sources.length;
  }
  assert.equal(sourceCount,currentCount+historyCount);
  assert.ok(currentCount>0 && historyCount>currentCount);
});

test('missing dates and linked-source limitations remain explicit instead of implying retrieval',()=>{
  const url='https://example.com/reference';
  const older={url,accessed:'2026-01-01'};
  const {current,historical,unmatched}=partitionSources({sources:[older],flavorCheck:{checkedAt:'2026-12-23',evidenceUrls:[url]}});
  assert.deepEqual(current,[]);
  assert.deepEqual(historical,[older]);
  assert.deepEqual(unmatched,[url]);
  assert.match(accessStatusLabel(undefined),/not recorded/);
  assert.match(accessStatusLabel('primary-indexed-reference'),/Indexed excerpt only/);
  assert.match(accessStatusLabel('sensory-source-inaccessible'),/inaccessible/);
  assert.match(reviewStatusLabel('source-checked-identity-unresolved'),/Identity unresolved/);
  assert.match(reviewStatusLabel('source-checked-partial-reference'),/Partial reference/);
});
