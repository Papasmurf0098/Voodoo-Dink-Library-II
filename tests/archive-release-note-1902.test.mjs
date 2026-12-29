import test from'node:test';import assert from'node:assert/strict';import{readFileSync}from'node:fs';import{createHash}from'node:crypto';
const root=new URL('../',import.meta.url),read=p=>readFileSync(new URL(p,root)),sha=x=>createHash('sha256').update(x).digest('hex');
test('1898 verified release notes archive retains exact previous bytes and every link remains directly reachable',()=>{
 const b=read('RELEASE_NOTES_VERIFIED_through-1898.md'),m=JSON.parse(read('audits/verified-release-notes-through-1898.json')),active=read('RELEASE_NOTES.md').toString();
 assert.equal(b.length,5230);assert.equal(sha(b),'9797cae944a61b4fbaa732e64c7ef436752a43590e50da526d3d19177e411d02');assert.equal(m.sha256,sha(b));assert.equal(m.sourceCommit,'1a486c7f5b20e1c00734d8eb185f1208182258c3');assert.ok(active.includes('](RELEASE_NOTES_VERIFIED_through-1898.md)'));
 for(const link of b.toString().matchAll(/\]\(([^)]+)\)/g))assert.ok(active.includes(']('+link[1]+')'),link[1]);
 assert.ok(['README.md','NEXT_SESSION.md','BACKLOG.md','METRICS.md','RELEASE_NOTES.md'].reduce((n,p)=>n+read(p).length,0)<42000);
});
