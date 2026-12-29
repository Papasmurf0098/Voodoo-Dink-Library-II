import test from 'node:test';import assert from 'node:assert/strict';import{readFileSync}from'node:fs';import{createHash}from'node:crypto';import{retainedCandidate}from'../scripts/verified-candidate-history.mjs';
const root=new URL('../',import.meta.url),read=p=>readFileSync(new URL(p,root)),sha=b=>createHash('sha256').update(b).digest('hex');
test('verified 1921 recovery preserves exact prior handoff, public evidence, ordinary cache upgrade and measured copy placement',()=>{
 const b=read('CHECKPOINT_HANDOFF_through-1921.md'),m=JSON.parse(read('audits/checkpoint-handoff-through-1921.json')),e=read('audits/public-release-1921-bytes.json'),d=JSON.parse(e),n=read('RELEASE_NOTES_VERIFIED_through-1921.md'),nm=JSON.parse(read('audits/verified-release-notes-through-1921.json')),active=read('NEXT_SESSION.md').toString(),notes=read('RELEASE_NOTES.md').toString();
 assert.equal(b.length,7428);assert.equal(sha(b),'9bb31ad1c35b1e92f0c16f591342112da45d574fcef31bcc73dcc10eea30d4b2');assert.equal(m.sourceCommit,'c8bd917c4fe61da56ee25c9057bb3673efbf84c6');assert.equal(m.sourceTree,'653c2df265efc3a739f45d563d648f48d71752ac');assert.equal(m.publicEvidenceSha256,sha(e));assert.equal(d.results.length,98);assert.ok(d.results.every(x=>x.ok&&x.expected===x.actual));
 for(let id=1919;id<=1921;id++){assert.doesNotMatch(active,new RegExp('\\bCandidate '+id+'\\b'));assert.ok(retainedCandidate(active,id,root),String(id));}
 for(let id=1922;id<=1923;id++)assert.ok(retainedCandidate(active,id,root),String(id));
 assert.equal(n.length,5476);assert.equal(sha(n),'05d59fafc769d2c8670d5c64d255f050c80d6209ed75530e680e5bb1af0ba374');assert.equal(nm.sha256,sha(n));for(const link of n.toString().matchAll(/\]\(([^)]+)\)/g))assert.ok(notes.includes(']('+link[1]+')'),link[1]);
 assert.match(read('audits/release-1921.md').toString(),/3893 tests per zone.*98\/98 selected public files.*19\/19 core and food verified.*25\/25 original PDFs without resave.*1519→660px.*2364→711px/is);
 assert.ok(['README.md','NEXT_SESSION.md','BACKLOG.md','METRICS.md','RELEASE_NOTES.md'].reduce((n,p)=>n+read(p).length,0)<42000);
});
