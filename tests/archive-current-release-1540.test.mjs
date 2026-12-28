import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {retainedCandidate} from '../scripts/verified-candidate-history.mjs';
const root=new URL('../',import.meta.url),source='b1435f164326740258b0e11e14994c7dab9339bb',tree='bb5c2fe2bead0b9deaa4c0a6ee5b0660eac12119',next=()=>readFileSync(new URL('NEXT_SESSION.md',root),'utf8');
test('the verified live 1529 deployment has durable recovery status and all prior candidates remain exact',()=>{
 const handoff=next(),readme=readFileSync(new URL('README.md',root),'utf8'),metrics=readFileSync(new URL('METRICS.md',root),'utf8');
 const live=Number(readme.match(/Verified(\d+):/)?.[1]);assert.ok(live>=1529);assert.ok(readme.includes('](README_HISTORY_through-1529.md)'));if(live===1529)assert.match(readme,/Verified1529:.*PR346.*3154 tests\/zone,708 paths/);
 assert.ok(handoff.includes(source));assert.ok(handoff.includes(tree));assert.match(handoff,/3154\/zone,708 paths/);
 if(live===1529)assert.match(metrics,/Live1529.*320.*568.*200%.*203.*99/);
 for(let i=1520;i<=1529;i++){assert.doesNotMatch(handoff,new RegExp('\\bCandidate '+i+'\\b'));assert.ok(retainedCandidate(handoff,i,root),'missing archived '+i);}
 for(let i=1530;i<=1540;i++)assert.ok(retainedCandidate(handoff,i,root),'missing current '+i);
 const docs=['README.md','NEXT_SESSION.md','BACKLOG.md','METRICS.md','RELEASE_NOTES.md'];assert.ok(docs.reduce((n,p)=>n+readFileSync(new URL(p,root)).length,0)<43000);
});
