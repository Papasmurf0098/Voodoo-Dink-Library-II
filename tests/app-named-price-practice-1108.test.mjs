import test from 'node:test';import assert from 'node:assert/strict';import {mount,until,root} from './app-fixture.mjs';import {readFileSync} from 'node:fs';import {normalizeCatalog,getPublishedRegularDrinkPriceRates} from '../js/catalog.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const brunch='Which is cheaper Bellini or Aperol Spritz?',cocktails='Which is cheaper Turbo Lover Espresso Martini or Black Magic Lemonade?',start='[data-action="study-start-price"]',inspect='[data-action="study-open-profile"]',checkpoint='voodoo:study-session:v1';
function submit(u,q){const f=u.$('#searchInput');f.value=q;f.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));return u.$(start);}
for(const [q,heading,names] of [[brunch,'Bubbles',['Bellini','Aperol Spritz']],[cocktails,'Cocktails',['Turbo Lover Espresso Martini','Black Magic Lemonade']]])test('exact named price comparison practices only shared regular placement: '+heading,async()=>{
 const u=await mount();try{
  const b=submit(u,q),route=u.win.location.href;assert.equal(b.hidden,false);assert.equal(b.disabled,false);assert.match(b.textContent,/Study named prices \(2\)/);
  b.click();await until(()=>u.$('#studyQuestion'));const seen=[];
  for(let i=0;i<2;i++){
   const name=u.$('#studyQuestion').textContent,entry=entries.find(e=>e.name===name),rate=getPublishedRegularDrinkPriceRates(entry).find(r=>r.heading===heading);seen.push(name);
   assert.match(u.$('#studyProgress').textContent,/Shared regular placement/i);assert.ok(u.$('#studyPanel').textContent.includes(heading));assert.equal(u.$('#studyAnswer'),null);
   u.click('[data-action="study-reveal"]');const ans=u.$('#studyAnswer');assert.equal(ans.querySelectorAll('.study-price-row').length,1);assert.ok(ans.textContent.includes(rate.rate));assert.ok(ans.textContent.includes(rate.checkedAt));assert.match(ans.textContent,/shared placement only.*not an overall ranking/i);assert.equal(ans.querySelector('a').getAttribute('href'),rate.sourceUrl);
   u.click(inspect);await until(()=>u.win.document.activeElement.id==='profilePriceLookup');const source=u.$('#profilePriceLookup');assert.ok(source.textContent.includes(rate.rate));assert.ok(source.textContent.includes(heading));assert.equal(source.querySelectorAll('strong').length,1);assert.doesNotMatch(source.textContent,/After-dinner drinks/);
   u.click('.profile-back');await until(()=>u.win.document.activeElement?.matches(inspect));assert.equal(u.$('#studyQuestion').textContent,name);
   if(i===0){u.click('[data-action="study-next"]');await until(()=>u.$('#studyQuestion').textContent!==name);}
  }
  assert.deepEqual(seen.sort(),names.sort());assert.equal(u.win.location.href,route);
 }finally{u.close();}
});
test('named two-drink price practice remains separate from broad menu-section practice and other named placements',async()=>{
 const u=await mount('?family=Cocktail&menuSection=brunch');let route,storage,name,answer;try{
  u.click(start);u.click('[data-action="study-reveal"]');u.click('[data-action="study-exit"]');submit(u,brunch).click();name=u.$('#studyQuestion').textContent;u.click('[data-action="study-reveal"]');answer=u.$('#studyAnswer').textContent;u.click('[data-action="study-exit"]');
  const raw=JSON.parse(u.win.sessionStorage.getItem(checkpoint));assert.ok(raw.rounds['price:section:brunch']);assert.ok(raw.rounds['price:named']);assert.ok(raw.rounds['price:named'].sourceFingerprint);assert.equal(raw.rounds['price:named'].cards.length,2);assert.doesNotMatch(JSON.stringify(raw),/\$11|\$14|Bubbles/);
  route=u.win.location.search;storage=Object.fromEntries(Object.entries(u.win.sessionStorage));
 }finally{u.close();}
 const v=await mount(route,{sessionStorage:storage});try{assert.match(v.$(start).textContent,/Resume named prices \(1 of 2\)/i);submit(v,'Which is more expensive Aperol Spritz or Bellini?').click();assert.equal(v.$('#studyQuestion').textContent,name);assert.equal(v.$('#studyAnswer').textContent,answer);v.click('[data-action="study-exit"]');submit(v,'');assert.match(v.$(start).textContent,/Resume published prices/i);}
 finally{v.close();}
});
test('different or missing regular units and placements, excluded filters, and fuzzy identity do not offer named prices',async()=>{
 const u=await mount();try{for(const q of ['Which is cheaper Mimosa or Bellini?','Which is cheaper Stella Artois or Michelob ULTRA?','Which is cheaper Meiomi Pinot Noir or Bellini?','Which is cheaper Monkey Shoulder or Maker\'s Mark?','Which is cheaper Bellini or Aperol?']){const b=submit(u,q);assert.equal(b.disabled,true,q);assert.equal(b.hidden,true,q);}}
 finally{u.close();}
 const v=await mount('?family=Wine');try{assert.equal(submit(v,brunch).disabled,true);}finally{v.close();}
});

test('named price inspection reload keeps its exact revealed price and never consumes unrelated program price rounds',async()=>{
 const u=await mount('?q='+encodeURIComponent(cocktails));let route,initialHistory,initialBackEntry,sessionStorage,name,answer;
 try{u.click(start);u.click('[data-action="study-reveal"]');name=u.$('#studyQuestion').textContent;answer=u.$('#studyAnswer').textContent;const backRoute=u.win.location.search;
  assert.match(answer,/unit not separately stated/i);u.click(inspect);await until(()=>u.win.document.activeElement.id==='profilePriceLookup');assert.match(u.$('#profilePriceLookup').textContent,/unit not separately stated/i);
  route=u.win.location.search;initialHistory=structuredClone(u.win.history.state);sessionStorage=Object.fromEntries(Object.entries(u.win.sessionStorage));
  u.win.history.back();await until(()=>!u.$('#profileLayer').classList.contains('is-open'));initialBackEntry={route:backRoute,state:structuredClone(u.win.history.state)};
 }finally{u.close();}
 const v=await mount(route,{initialHistory,initialBackEntry,sessionStorage});try{assert.match(v.$('.profile-back-label').textContent,/Back to practice/);await until(()=>v.win.document.activeElement.id==='profilePriceLookup');v.click('.profile-back');await until(()=>v.win.document.activeElement?.matches(inspect));assert.equal(v.$('#studyQuestion').textContent,name);assert.equal(v.$('#studyAnswer').textContent,answer);}
 finally{v.close();}
});
test('a changed named price source invalidates the named selection without changing a previous broad price round',async()=>{
 const u=await mount('?family=Cocktail&menuSection=brunch');let route,storage;
 try{u.click(start);u.click('[data-action="study-reveal"]');u.click('[data-action="study-exit"]');submit(u,brunch).click();u.click('[data-action="study-reveal"]');u.click('[data-action="study-exit"]');const raw=JSON.parse(u.win.sessionStorage.getItem(checkpoint));raw.rounds['price:named'].sourceFingerprint='changed';storage={[checkpoint]:JSON.stringify(raw)};route=u.win.location.search;}
 finally{u.close();}
 const v=await mount(route,{sessionStorage:storage});try{assert.match(v.$(start).textContent,/Study named prices/);assert.match(v.$('#studyRecoveryNotice').textContent,/Paused price practice source changed/);submit(v,'');assert.match(v.$(start).textContent,/Resume published prices/);}
 finally{v.close();}
});
