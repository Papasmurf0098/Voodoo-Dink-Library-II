import test from 'node:test';
import assert from 'node:assert/strict';
import {createBench} from '../scripts/benchmark-library.mjs';

test('each library render computes exactly one filtered order and reuses static study evidence',async()=>{
  const {run,stableUpdates,bench,close,$}=await createBench();
  try{
    run(); // warm entries; all profiles visited in the unfiltered view.
    bench.filterCalls=0;bench.studyPartitions=0;
    run();
    assert.equal(bench.filterCalls,13);
    assert.equal(bench.studyPartitions,0);
    assert.equal($('#resultCount').textContent,'359 profiles');
    const card = $('.catalog-card');
    bench.filterCalls=0;bench.studyPartitions=0;bench.labelLookups=0;bench.exactScopeParses=0;
    stableUpdates();
    assert.equal(bench.filterCalls,0,'five density and five external favorite updates need no catalog traversal');
    assert.equal(bench.studyPartitions,0);
    assert.equal($('.catalog-card'),card);
    // Every stable render updates the full roster once, plus only the two-dish label.
    assert.ok(bench.labelLookups<=145, 'redundant study-label lookups: '+bench.labelLookups);
    assert.ok(bench.labelLookups<=14, 'stable study controls should be reused: '+bench.labelLookups);
    assert.equal(bench.exactScopeParses,0,'unchanged raw query must not be reparsed by active scope readers');
  }finally{close();}
});
