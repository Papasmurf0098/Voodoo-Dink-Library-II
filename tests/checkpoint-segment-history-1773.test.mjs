import test from 'node:test';import assert from 'node:assert/strict';import{readFileSync}from'node:fs';import{createHash}from'node:crypto';import{retainedCandidate}from'../scripts/verified-candidate-history.mjs';
const root=new URL('../',import.meta.url),read=p=>readFileSync(new URL(p,root)),digest=b=>createHash('sha256').update(b).digest('hex');
test('1771 verified exact handoff preserves two archived candidates, live copy geometry and cache migration evidence',()=>{
 const bytes=read('CHECKPOINT_HANDOFF_through-1771.md'),m=JSON.parse(read('audits/checkpoint-handoff-through-1771.json')),active=read('NEXT_SESSION.md').toString();
 assert.equal(bytes.length,7496);assert.equal(digest(bytes),'de47b5fb4aa0490324809ded20caa791a0c091bb791393b32d120264490ceeac');
 assert.equal(m.sourceCommit,'0552cd3773c8ec5ecdfd791a6dce3a3d922df4da');assert.equal(m.sourceTree,'d26f30362acdf98eeb5d573b6c33f699155e415c');
 assert.match(m.verificationScope,/public-byte-comparison-unavailable/);
 for(let i=1770;i<=1771;i++){assert.doesNotMatch(active,new RegExp('\\bCandidate '+i+'\\b'));assert.ok(retainedCandidate(active,i,root),String(i));}
 for(let i=1772;i<=1773;i++)assert.ok(retainedCandidate(active,i,root),String(i));
 const qa=read('audits/release-1771.md').toString();
 assert.match(qa,/3585 tests per zone/);assert.match(qa,/copy y2250→203/);assert.match(qa,/25\/25 originals remain verified/);assert.match(qa,/not a disconnected-device test/);
});
