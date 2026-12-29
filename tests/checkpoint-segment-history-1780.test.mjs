import test from 'node:test';import assert from 'node:assert/strict';import{readFileSync}from'node:fs';import{createHash}from'node:crypto';import{retainedCandidate}from'../scripts/verified-candidate-history.mjs';
const root=new URL('../',import.meta.url),read=p=>readFileSync(new URL(p,root)),digest=b=>createHash('sha256').update(b).digest('hex');
test('1776 verified handoff retains exact archived candidates and properly scoped wine recommendation QA',()=>{
 const bytes=read('CHECKPOINT_HANDOFF_through-1776.md'),m=JSON.parse(read('audits/checkpoint-handoff-through-1776.json')),active=read('NEXT_SESSION.md').toString();
 assert.equal(bytes.length,7496);assert.equal(digest(bytes),'ee1e602e3b50e8242fa861f3e2fcc9695805ec336d34c98a097e814419aa1ea4');
 assert.equal(m.sourceCommit,'a9dae59120e77c244783de78c1000ffe5df92591');assert.equal(m.sourceTree,'040e9f050a6b0e4e07d39d9bc3dbd71dafcf8b45');assert.match(m.verificationScope,/public-byte-comparison-unavailable/);
 for(let i=1772;i<=1776;i++){assert.doesNotMatch(active,new RegExp('\\bCandidate '+i+'\\b'));assert.ok(retainedCandidate(active,i,root),String(i));}for(let i=1777;i<=1780;i++)assert.ok(retainedCandidate(active,i,root),String(i));
 const qa=read('audits/release-1776.md').toString();assert.match(qa,/3594 tests per zone/);assert.match(qa,/Filet wine has zero reviewed matches/);assert.match(qa,/25\/25 optional PDF originals verified without resave/);assert.match(qa,/Not disconnected testing/);
});
