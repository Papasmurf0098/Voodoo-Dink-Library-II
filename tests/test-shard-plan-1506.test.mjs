import test from 'node:test';import assert from 'node:assert/strict';import {readdirSync,readFileSync,mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';import {join} from 'node:path';import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
import {buildTestPlan,testPlanLabel} from '../scripts/test-plan.mjs';
const names=readdirSync(new URL('.',import.meta.url));
test('full default and both public CI shards form the exact current repository test-file roster with no omissions or overlap',()=>{
 const full=buildTestPlan(names),a=buildTestPlan(names,'1/2'),b=buildTestPlan(names,'2/2');
 const expect=names.filter(n=>n.endsWith('.test.mjs')).sort().map(n=>'tests/'+n);
 assert.deepEqual(full.files,expect);assert.equal(full.index,1);assert.equal(full.total,1);
 assert.equal(a.rosterDigest,full.rosterDigest);assert.equal(b.rosterDigest,full.rosterDigest);
 assert.equal(new Set([...a.files,...b.files]).size,full.files.length);assert.deepEqual([...a.files,...b.files].sort(),expect);
 assert.ok(Math.abs(a.files.length-b.files.length)<=1);assert.notEqual(a.shardDigest,b.shardDigest);
 assert.deepEqual(buildTestPlan([...names].reverse(),'1/2'),a);assert.match(testPlanLabel(a),/^Test shard 1\/2 · \d+\/\d+ files · roster sha256 [0-9a-f]{64} · shard sha256 [0-9a-f]{64}$/);
});
test('invalid shard specs fail before selecting a partial or empty roster',()=>{
 for(const value of ['0/2','3/2','1/0','1/99999','1/2junk',' 1/2','01/2','1','NaN/2','1/999999999999999999999'])assert.throws(()=>buildTestPlan(names,value),/Invalid/);
 assert.throws(()=>buildTestPlan(['notes.md']),/Empty/);assert.throws(()=>buildTestPlan(['a.test.mjs','a.test.mjs']),/duplicate/);
});
test('workflow keeps full npm run check default, runs four shards in both required timezones on standard public runners, and preserves original check names as all-shards gates',()=>{
 const run=readFileSync(new URL('../scripts/run-tests.mjs',import.meta.url),'utf8'),workflow=readFileSync(new URL('../.github/workflows/validate.yml',import.meta.url),'utf8');
 assert.match(run,/buildTestPlan\(readdirSync\('tests'\),process.env.VOODOO_TEST_SHARD\?\?''\)/);assert.match(run,/\.\.\.plan\.files/);assert.match(run,/process.exit\(result.status\?\?1\)/);
 assert.match(workflow,/if: \$\{\{ github.event.repository.private == false \}\}/);assert.match(workflow,/fail-fast: false/);
 for(const [node,zone] of [['22','America/New_York'],['24','UTC']])for(const shard of ['1/4','2/4','3/4','4/4'])assert.ok(workflow.includes("node: '"+node+"'\n            timezone: "+zone+"\n            shard: '"+shard+"'"));
 assert.equal((workflow.match(/shard: '[1-4]\/4'/g)||[]).length,8);assert.doesNotMatch(workflow,/shard: '[1-2]\/2'/);
 assert.match(workflow,/VOODOO_TEST_SHARD: \$\{\{ matrix.shard \}\}/);assert.match(workflow,/test:\s*name: test \(\$\{\{ matrix.node \}\}\)\s*needs: shard\s*if: \$\{\{ always\(\) \}\}/);
 assert.match(workflow,/SHARDS_RESULT: \$\{\{ needs.shard.result \}\}/);assert.match(workflow,/test "\$SHARDS_RESULT" = success/);assert.match(workflow,/if: \$\{\{ github.event.repository.private \}\}[^]*run: npm run check/);
 assert.equal((workflow.match(/runs-on: ubuntu-latest/g)||[]).length,2);
});

test('real runner in an isolated synthetic directory executes each file exactly once across two shards and fails closed',()=>{
 const tmp=mkdtempSync(join(tmpdir(),'voodoo-test-plan-'));
 try{
  mkdirSync(join(tmp,'tests'));
  for(const id of ['apple','berry','citrus'])writeFileSync(join(tmp,'tests',id+'.test.mjs'),"import test from 'node:test'; test('fixture',()=>console.log('RAN:"+id+"'));");
  writeFileSync(join(tmp,'tests','ignored.txt'),'not a test');
  const run=spec=>{const env={...process.env,VOODOO_TEST_SHARD:spec};delete env.NODE_TEST_CONTEXT;const result=spawnSync(process.execPath,[fileURLToPath(new URL('../scripts/run-tests.mjs',import.meta.url))],{cwd:tmp,env,encoding:'utf8'});return {status:result.status,log:result.stdout+result.stderr,ids:[...(result.stdout||'').matchAll(/RAN:([a-z]+)/g)].map(m=>m[1]).sort()};};
  const full=run(''),a=run('1/2'),b=run('2/2'),invalid=run('3/2');
  for(const r of [full,a,b])assert.equal(r.status,0,r.log);
  assert.deepEqual(full.ids,['apple','berry','citrus']);assert.deepEqual([...a.ids,...b.ids].sort(),full.ids);
  assert.match(a.log,/Test shard 1\/2 · 2\/3 files/);assert.match(b.log,/Test shard 2\/2 · 1\/3 files/);
  assert.notEqual(invalid.status,0);assert.deepEqual(invalid.ids,[]);
  for(const id of ['date','elderberry'])writeFileSync(join(tmp,'tests',id+'.test.mjs'),"import test from 'node:test'; test('fixture',()=>console.log('RAN:"+id+"'));");
  const complete=run(''),four=Array.from({length:4},(_,i)=>run(`${i+1}/4`));assert.equal(complete.status,0,complete.log);for(const r of four)assert.equal(r.status,0,r.log);assert.deepEqual(four.flatMap(r=>r.ids).sort(),complete.ids);assert.deepEqual(complete.ids,['apple','berry','citrus','date','elderberry']);assert.notEqual(run('5/4').status,0);
 }finally{rmSync(tmp,{recursive:true,force:true});}
});

test('four public shards are disjoint deterministic and cover the unchanged full current roster',()=>{const full=buildTestPlan(names),shards=Array.from({length:4},(_,i)=>buildTestPlan(names,`${i+1}/4`));assert.deepEqual(shards.flatMap(p=>p.files).sort(),full.files);assert.equal(new Set(shards.flatMap(p=>p.files)).size,full.files.length);assert.equal(new Set(shards.map(p=>p.shardDigest)).size,4);for(const [i,p] of shards.entries()){assert.equal(p.rosterDigest,full.rosterDigest);assert.deepEqual(p,buildTestPlan([...names].reverse(),`${i+1}/4`));}assert.ok(Math.max(...shards.map(p=>p.files.length))-Math.min(...shards.map(p=>p.files.length))<=1);});
