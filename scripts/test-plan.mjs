import {createHash} from 'node:crypto';

// The full default includes every repository .test.mjs file. Sharding is
// explicit, deterministic and fail-closed; no sampling or skipped tests.
export function buildTestPlan(names,spec=''){
  const roster=names.filter(name=>name.endsWith('.test.mjs')).sort().map(name=>'tests/'+name);
  if(!roster.length||new Set(roster).size!==roster.length)throw Error('Empty or duplicate test roster');
  let index=1,total=1;
  if(spec!==''){
    const match=/^([1-9]\d*)\/([1-9]\d*)$/.exec(spec);
    if(!match)throw Error('Invalid VOODOO_TEST_SHARD; use index/total, e.g. 1/2');
    index=Number(match[1]);total=Number(match[2]);
    if(!Number.isSafeInteger(index)||!Number.isSafeInteger(total)||index>total||total>roster.length)throw Error('Invalid test shard bounds');
  }
  const files=roster.filter((_,position)=>position%total===index-1);
  const digest=items=>createHash('sha256').update(JSON.stringify(items)).digest('hex');
  return {index,total,files,rosterCount:roster.length,rosterDigest:digest(roster),shardDigest:digest(files)};
}
export function testPlanLabel(plan){
  return 'Test shard '+plan.index+'/'+plan.total+' · '+plan.files.length+'/'+plan.rosterCount+' files · roster sha256 '+plan.rosterDigest+' · shard sha256 '+plan.shardDigest;
}
