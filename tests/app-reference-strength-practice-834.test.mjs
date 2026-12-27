import test from 'node:test';import assert from 'node:assert/strict';import {mount,until,root} from './app-fixture.mjs';import {readFileSync} from 'node:fs';
const button='[data-action="study-start-strength"]',key='voodoo:study-session:v1';
const payload=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8'));
const ref=entry=>entry.strength?.abv;
test('explicit product-reference strength practice excludes label conflicts and recalls source-scoped numbers only',async()=>{
 const ui=await mount('?family=Beer&strength=reference');try{
  assert.ok(ui.$(button));assert.equal(ui.$(button).hidden,false);assert.match(ui.$(button).textContent,/Study reference strengths \(9\)/);
  const before=JSON.stringify(ui.win.localStorage),route=ui.win.location.href;
  ui.click(button);assert.equal(ui.$(button).hidden,true);assert.match(ui.$('#studyProgress').textContent,/1 of 9.*Product reference/i);
  const name=ui.$('#studyQuestion').textContent;const entry=payload.entries.find(x=>x.name===name);assert.ok(entry);assert.ok(!['stella','bud-light','corona-light','victory-golden-monkey'].includes(entry.id));assert.equal(ui.$('#studyAnswer'),null);
  ui.click('[data-action="study-reveal"]');const answer=ui.$('#studyAnswer').textContent;assert.ok(answer.includes(String(ref(entry))+'% ABV'));assert.match(answer,/not.*(?:venue|served bottle)/i);assert.match(answer,/verify|confirm/i);assert.equal(ui.win.location.href,route);assert.equal(JSON.stringify(ui.win.localStorage),before);
  ui.click('[data-action="study-exit"]');assert.match(ui.$(button).textContent,/Resume reference strengths/);const paused=JSON.parse(ui.win.sessionStorage.getItem(key));assert.equal(paused.version,1);assert.ok(paused.rounds['strength:reference'].sourceFingerprint);assert.doesNotMatch(JSON.stringify(paused),/ABV|Product reference|\bvenue\b/);
  ui.click(button);assert.equal(ui.$('#studyQuestion').textContent,name);assert.ok(ui.$('#studyAnswer'));
 }finally{ui.close();}
 for(const route of ['?family=Beer','?family=Beer&strength=label-check-needed','?family=Beer&strength=reference&q=4.2%25+ABV','?family=Cocktail&strength=reference','?family=Beer&strength=reference&tasting=1']){
  const other=await mount(route);try{assert.equal(other.$(button).hidden,true,route);}finally{other.close();}
 }
});
test('reference strength checkpoint is invalidated by changed exact ABV with same profile IDs',async()=>{
 let snapshot,hist;const route='?family=Beer&strength=reference&q=Abita+Purple+Haze';
 const ui=await mount(route);try{
  assert.match(ui.$(button).textContent,/\(1\)/);ui.click(button);ui.click('[data-action="study-reveal"]');assert.match(ui.$('#studyAnswer').textContent,/4\.2% ABV/);ui.click('[data-action="study-exit"]');snapshot=ui.win.sessionStorage.getItem(key);hist=structuredClone(ui.win.history.state);
 }finally{ui.close();}
 const modified=structuredClone(payload);const target=modified.entries.find(e=>e.id==='abita-purple-haze');target.strength.abv=4.3;target.strength.abvDisplay='4.3% ABV';target.research.sources.find(s=>s.url==='https://abita.com/brew/purple-haze/'&&s.accessStatus==='retrieved').supports='Synthetic 4.3% reference';
 const next=await mount(route,{sessionStorage:{[key]:snapshot},initialHistory:hist,fetch:async path=>new Response(path==='./data/drinks.json'||path.endsWith('/drinks.json')?JSON.stringify(modified):readFileSync(new URL(path,root),'utf8'))});try{
  assert.match(next.$(button).textContent,/Study reference strengths \(1\)/);assert.doesNotMatch(next.$(button).textContent,/Resume/);next.click(button);assert.equal(next.$('#studyAnswer'),null);next.click('[data-action="study-reveal"]');assert.match(next.$('#studyAnswer').textContent,/4\.3% ABV/);
 }finally{next.close();}
});

test('reference bands keep separate rounds, permit exact profile inspection and reject pending stale start controls',async()=>{
 const ui=await mount('?family=Whiskey&strength=reference-over-40&q=Maker%27s+Mark');try{
  assert.equal(ui.$(button).hidden,false);ui.click(button);const name=ui.$('#studyQuestion').textContent;ui.click('[data-action="study-reveal"]');const answer=ui.$('#studyAnswer').textContent;const entry=payload.entries.find(e=>e.name===name);assert.ok(entry?.strength?.abv>40);assert.match(answer,new RegExp(String(entry.strength.proof).replace('.','\\.')+' proof'));
  ui.click('[data-action="study-open-profile"]');await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='false');assert.match(ui.$('#profileTitle').textContent,new RegExp(name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')));
  ui.click('[data-action="close-profile"]');await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');assert.ok(ui.$('#studyAnswer'));ui.click('[data-action="study-exit"]');assert.match(ui.$(button).textContent,/Resume reference strengths/);
  const sel=ui.$('#strengthScopeSelect');sel.value='reference';sel.dispatchEvent(new ui.win.Event('change',{bubbles:true}));assert.match(ui.$(button).textContent,/Study reference strengths/);ui.click(button);ui.click('[data-action="study-exit"]');
  const saved=JSON.parse(ui.win.sessionStorage.getItem(key));assert.ok(saved.rounds['strength:reference-over-40']);assert.ok(saved.rounds['strength:reference']);
  sel.value='reference-over-40';sel.dispatchEvent(new ui.win.Event('change',{bubbles:true}));assert.match(ui.$(button).textContent,/Resume reference strengths/);
  const stale=ui.$(button),input=ui.$('#searchInput');input.value='unmatched profile';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));stale.click();assert.equal(ui.$('#studyPanel').hidden,true);await until(()=>ui.$('#resultCount').textContent==='0 profiles');assert.equal(ui.$(button).hidden,true);
 }finally{ui.close();}
});

test('strength answer offers a named retrieved reference when its support explicitly records a number, not the venue menu claim',async()=>{
 const ui=await mount('?family=Beer&strength=reference&q=Abita+Purple+Haze');try{
  ui.click(button);ui.click('[data-action="study-reveal"]');const links=[...ui.$('#studyAnswer').querySelectorAll('a[href]')];assert.ok(links.some(a=>/Abita Purple Haze/i.test(a.getAttribute('aria-label')||'')&&a.href.includes('abita.com')));assert.ok(!links.some(a=>a.href.includes('voodoobayou.com/menu')));assert.match(ui.$('#studyAnswer').textContent,/4\.2% ABV/);
 }finally{ui.close();}
});
