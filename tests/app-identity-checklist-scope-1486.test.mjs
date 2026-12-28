import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
test('exported identity shortlist records the evidence scope explicitly without including query, private route, or false bottle confirmations',async()=>{
 const u=await mount('?family=Wine&strength=label-identity-needed&sort=label-check-priority');try{
  let copied=[];Object.defineProperty(u.win.navigator,'clipboard',{configurable:true,value:{writeText:async t=>copied.push(t)}});
  u.click('[data-action="copy-label-checklist"]');await until(()=>copied.length===1);
  const t=copied[0];assert.match(t,/Current label candidates \(3 matching profiles\)\nExact identity or expression unresolved only\./);
  assert.match(t,/not automatically saved.*not confirmation of the served bottle/is);assert.equal((t.match(/Observed label/g)||[]).length,3);assert.match(t,/Chalk Hill Chardonnay/);assert.doesNotMatch(t,/family=Wine|sort=label-check-priority|nightcap:/);
  u.click('#labelScopeShortcut');u.click('[data-action="show-label-checklist"]');assert.doesNotMatch(u.$('#labelChecklistText').value,/Exact identity or expression unresolved only/);assert.match(u.$('#labelChecklistText').value,/36 matching profiles/);
 }finally{u.close();}
});
test('switching review scope clears old preview even when both scopes contain exactly the same single matching profile',async()=>{
 const u=await mount('?family=Wine&strength=label-identity-needed&q=Chalk+Hill');try{
  u.click('[data-action="show-label-checklist"]');assert.match(u.$('#labelChecklistText').value,/Exact identity or expression unresolved only/);
  u.click('#labelScopeShortcut');assert.equal(u.$('#resultCount').textContent,'1 profile');assert.equal(u.$('#labelChecklistFallback').hidden,true);assert.equal(u.$('#labelChecklistText').value,'');
  u.click('[data-action="show-label-checklist"]');assert.doesNotMatch(u.$('#labelChecklistText').value,/Exact identity or expression unresolved only/);
 }finally{u.close();}
});
