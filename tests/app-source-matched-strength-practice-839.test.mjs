import test from 'node:test';import assert from 'node:assert/strict';import {mount,until,root} from './app-fixture.mjs';import {readFileSync} from 'node:fs';import{strengthCatalogBeforeSingleSource,fetchStrengthCatalog}from'./strength-synthetic-fixture.mjs';
const all='[data-action="study-start-strength"]',sourced='[data-action="study-start-strength-source"]',storage='voodoo:study-session:v1';
const payload=strengthCatalogBeforeSingleSource();
test('only mixed explicit reference rosters offer source-matched recall without narrowing library results',async()=>{
 const ui=await mount('?strength=reference',{fetch:fetchStrengthCatalog(payload)});try{
  assert.equal(ui.$('#resultCount').textContent,'223 profiles');assert.match(ui.$(all).textContent,/\(182\)/);assert.equal(ui.$(sourced)?.hidden,false);assert.match(ui.$(sourced).textContent,/Study sourced strengths \(181\)/);
  const before=JSON.stringify(ui.win.localStorage),route=ui.win.location.href;ui.click(sourced);assert.equal(ui.$(all).hidden,true);assert.match(ui.$('#studyTitle').textContent,/source-matched/i);assert.match(ui.$('#studyProgress').textContent,/1 of 10/);ui.click('[data-action="study-reveal"]');assert.ok(ui.$('#studyAnswer .training-source-link'));assert.doesNotMatch(ui.$('#studyAnswer').textContent,/catalog reference only until checked/);assert.equal(ui.win.location.href,route);assert.equal(JSON.stringify(ui.win.localStorage),before);
  ui.click('[data-action="study-exit"]');assert.match(ui.$(sourced).textContent,/Resume sourced strengths \(1 of 10\)/);assert.equal(ui.win.document.activeElement,ui.$(sourced));
  const snapshot=JSON.parse(ui.win.sessionStorage.getItem(storage));assert.equal(snapshot.rounds['strength-source:reference'].cards.length,10);assert.equal(snapshot.rounds['strength-source:reference'].remaining.length,171);
 }finally{ui.close();}
 for(const route of ['?family=Beer','?strength=label-check-needed','?strength=reference&q=Abita+Purple+Haze','?strength=reference&q=Angel%27s+Envy+Kentucky+Straight+Bourbon+Finished+in+Port+Wine+Barrels','?strength=reference&q=45%25+ABV']){const next=await mount(route,{fetch:fetchStrengthCatalog(payload)});try{assert.equal(next.$(sourced).hidden,true,route);}finally{next.close();}}
});
test('sourced and all reference checkpoint slots remain independent across detours and same-tab reload',async()=>{
 let snapshot,history,question;
 const route='?family=Beer&strength=reference';
 const ui=await mount(route,{fetch:fetchStrengthCatalog(payload)});try{
  assert.match(ui.$(all).textContent,/\(9\)/);assert.match(ui.$(sourced).textContent,/\(8\)/);
  ui.click(sourced);ui.click('[data-action="study-reveal"]');question=ui.$('#studyQuestion').textContent;ui.click('[data-action="study-exit"]');ui.click(all);ui.click('[data-action="study-exit"]');
  snapshot=ui.win.sessionStorage.getItem(storage);history=structuredClone(ui.win.history.state);const rounds=JSON.parse(snapshot).rounds;assert.ok(rounds['strength-source:reference']);assert.ok(rounds['strength:reference']);
 }finally{ui.close();}
 const next=await mount(route,{sessionStorage:{[storage]:snapshot},initialHistory:history,fetch:fetchStrengthCatalog(payload)});try{
  assert.match(next.$(sourced).textContent,/Resume sourced strengths/);assert.match(next.$(all).textContent,/Resume reference strengths/);next.click(sourced);assert.equal(next.$('#studyQuestion').textContent,question);assert.ok(next.$('#studyAnswer'));
  next.click('[data-action="study-open-profile"]');await until(()=>next.$('#profileLayer').getAttribute('aria-hidden')==='false');next.click('[data-action="close-profile"]');await until(()=>next.$('#profileLayer').getAttribute('aria-hidden')==='true');assert.equal(next.$('#studyQuestion').textContent,question);
  next.click('[data-action="study-end"]');assert.match(next.$(all).textContent,/Resume reference strengths/);assert.match(next.$(sourced).textContent,/Study sourced strengths/);
 }finally{next.close();}
});
test('a changed source description invalidates the exact source-only checkpoint and a pending query cannot start stale practice',async()=>{
 let snapshot,history;const route='?family=Beer&strength=reference';
 const ui=await mount(route,{fetch:fetchStrengthCatalog(payload)});try{ui.click(sourced);ui.click('[data-action="study-reveal"]');ui.click('[data-action="study-exit"]');snapshot=ui.win.sessionStorage.getItem(storage);history=structuredClone(ui.win.history.state);}finally{ui.close();}
 const modified=structuredClone(payload);modified.entries.find(e=>e.id==='abita-purple-haze').research.sources.find(s=>s.accessStatus==='retrieved'&&s.url.includes('abita.com')).supports='Synthetic revised support for 4.2% reference';
 const next=await mount(route,{sessionStorage:{[storage]:snapshot},initialHistory:history,fetch:async path=>new Response(path==='./data/drinks.json'||path.endsWith('/drinks.json')?JSON.stringify(modified):readFileSync(new URL(path,root),'utf8'))});try{
  assert.match(next.$(sourced).textContent,/Study sourced strengths \(8\)/);assert.doesNotMatch(next.$(sourced).textContent,/Resume/);
  const stale=next.$(sourced),input=next.$('#searchInput');input.value='unmatched profile';input.dispatchEvent(new next.win.Event('input',{bubbles:true}));stale.click();assert.equal(next.$('#studyPanel').hidden,true);await until(()=>next.$('#resultCount').textContent==='0 profiles');assert.equal(next.$(sourced).hidden,true);
 }finally{next.close();}
});
