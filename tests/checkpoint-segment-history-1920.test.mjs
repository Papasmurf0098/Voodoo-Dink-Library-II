import test from 'node:test';import assert from 'node:assert/strict';import{readFileSync}from'node:fs';import{createHash}from'node:crypto';import{retainedCandidate}from'../scripts/verified-candidate-history.mjs';
const root=new URL('../',import.meta.url),read=p=>readFileSync(new URL(p,root)),sha=b=>createHash('sha256').update(b).digest('hex');
test('verified 1918 handoff and release evidence remain byte-exact and active history remains complete',()=>{
 const b=read('CHECKPOINT_HANDOFF_through-1918.md'),m=JSON.parse(read('audits/checkpoint-handoff-through-1918.json')),e=read('audits/public-release-1918-bytes.json'),data=JSON.parse(e),n=read('RELEASE_NOTES_VERIFIED_through-1918.md'),nm=JSON.parse(read('audits/verified-release-notes-through-1918.json')),active=read('NEXT_SESSION.md').toString(),notes=read('RELEASE_NOTES.md').toString();
 assert.equal(b.length,7519);assert.equal(sha(b),'8638d55f69f38eec50201bee424c89347096d546ec87bcf6771dc27684526d01');assert.equal(m.sourceCommit,'80695d875e90fbd4e1f8b76a5a3e215076ad7416');assert.equal(m.sourceTree,'0ea2f8422cffc16ea9c9909e5907308ba8eb46e9');assert.equal(m.publicEvidenceSha256,sha(e));assert.equal(data.results.length,78);assert.ok(data.results.every(x=>x.ok&&x.expected===x.actual));
 for(let id=1913;id<=1918;id++){assert.doesNotMatch(active,new RegExp('\\bCandidate '+id+'\\b'));assert.ok(retainedCandidate(active,id,root),String(id));}
 for(let id=1919;id<=1920;id++)assert.ok(retainedCandidate(active,id,root),String(id));
 assert.equal(n.length,5328);assert.equal(sha(n),'fe777b0a15539e16b0723de27dedcc06894b7933552359b700887c2a6ed62662');assert.equal(nm.sha256,sha(n));
 for(const link of n.toString().matchAll(/\]\(([^)]+)\)/g))assert.ok(notes.includes(']('+link[1]+')'),link[1]);
 assert.match(read('audits/release-1918.md').toString(),/3886 tests per zone.*78\/78 selected public files.*19\/19 core.*0\/25 optional originals.*1767px→1519px.*2572px→367px/is);
 assert.ok(['README.md','NEXT_SESSION.md','BACKLOG.md','METRICS.md','RELEASE_NOTES.md'].reduce((n,p)=>n+read(p).length,0)<42000);
});
