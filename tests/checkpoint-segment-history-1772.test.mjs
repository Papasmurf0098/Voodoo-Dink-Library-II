import test from 'node:test';import assert from 'node:assert/strict';import{readFileSync}from'node:fs';import{createHash}from'node:crypto';import{retainedCandidate}from'../scripts/verified-candidate-history.mjs';
const root=new URL('../',import.meta.url),read=p=>readFileSync(new URL(p,root)),digest=b=>createHash('sha256').update(b).digest('hex');
test('1769 verified handoff preserves archived candidates, exact source tree and actual measured narrow results',()=>{
 const bytes=read('CHECKPOINT_HANDOFF_through-1769.md'),m=JSON.parse(read('audits/checkpoint-handoff-through-1769.json')),active=read('NEXT_SESSION.md').toString();
 assert.equal(bytes.length,7466);assert.equal(digest(bytes),'fe1e0a858083bccefe66f5ff200515b093bee82b4d7fcb10c8f7e6efcaa901a7');
 assert.equal(m.sourceCommit,'4748346b60b83e5bf0f2a71c6e8959859b90839a');assert.equal(m.sourceTree,'9eab9ed2ae68d2edc8d3f6b5fe5bdef38bcfb76b');assert.match(m.verificationScope,/public-byte-comparison-unavailable/);
 for(let i=1767;i<=1769;i++){assert.doesNotMatch(active,new RegExp('\\bCandidate '+i+'\\b'));assert.ok(retainedCandidate(active,i,root),String(i));}
 for(let i=1770;i<=1772;i++)assert.ok(retainedCandidate(active,i,root),String(i));
 const qa=read('audits/release-1769.md').toString();assert.match(qa,/3581 tests per zone/);assert.match(qa,/1540→1426px/);assert.match(qa,/645→496px/);assert.match(qa,/282→218px/);
});
