import test from 'node:test';import assert from 'node:assert/strict';import{readFileSync}from'node:fs';import{createHash}from'node:crypto';import{retainedCandidate}from'../scripts/verified-candidate-history.mjs';
const root=new URL('../',import.meta.url),read=p=>readFileSync(new URL(p,root)),digest=b=>createHash('sha256').update(b).digest('hex');
test('1766 verified handoff preserves all four archived candidates and exact source tree',()=>{
 const bytes=read('CHECKPOINT_HANDOFF_through-1766.md'),m=JSON.parse(read('audits/checkpoint-handoff-through-1766.json')),active=read('NEXT_SESSION.md').toString();
 assert.equal(bytes.length,7556);assert.equal(digest(bytes),'2ad96629479d0ddd981475d41682a27f5bea385748f3ad97d30f2bbdb2d4b987');
 assert.equal(m.sourceCommit,'58decfa9dd6322cba57e008c5bbdc7aeee03d098');assert.equal(m.sourceTree,'30c207226d42bbdeb8a2ee5f99052918e357370e');assert.match(m.verificationScope,/public-byte-comparison-unavailable/);
 for(let i=1763;i<=1766;i++){assert.doesNotMatch(active,new RegExp('\\bCandidate '+i+'\\b'));assert.ok(retainedCandidate(active,i,root),String(i));}
 for(let i=1767;i<=1768;i++)assert.ok(retainedCandidate(active,i,root),String(i));
 assert.match(read('audits/release-1766.md').toString(),/3576 tests per zone/);
});
