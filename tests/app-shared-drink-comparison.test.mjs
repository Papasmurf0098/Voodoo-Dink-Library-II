import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,until,root} from './app-fixture.mjs';
import {REFERENCE_ROSTER} from './reference-expectations.mjs';
const entries=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries;
const origin='angels-envy-finished-rye', alternative='basil-hayden-dark-rye', primary='roast-chicken', second='cornbread', key='table:roast-chicken|cornbread';
const exact=entries.filter(e=>e.id!==origin&&!e.duplicateOf&&[primary,second].every(d=>e.pairings.restaurant.some(p=>p.dishId===d)));
const scope='[data-action="compare-dish-scope"]', row='#comparePairingRow';
const select=(ui,s,v)=>{const el=ui.$(s);assert.ok(el);el.focus();el.value=v;el.dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
const search=(ui,q)=>{const e=ui.$('#compareSearch');e.value=q;e.dispatchEvent(new ui.win.Event('input',{bubbles:true}));};
const shown=ui=>[...ui.$('#compareResults').querySelectorAll('[data-compare-id]')].map(b=>b.dataset.compareId);
const reason=(id,d)=>entries.find(e=>e.id===id).pairings.restaurant.find(p=>p.dishId===d)?.reason;
async function open(ui,picker=false){
 ui.click('#tablePairingJump');await until(()=>ui.$('#tablePairingSelect').options.length>1);select(ui,'#tablePairingSelect',second);
 if(picker){select(ui,'#tableDrinkSelect',origin);ui.click('#tableDrinkOpen');}else ui.click('.table-pairing-open[data-drink-id="'+origin+'"]');
 ui.click('#profileCompare > summary');
}
test('shared comparison scopes the exact 92 alternatives and keeps both reasons for both drinks',async()=>{
 const ui=await mount('?dish=roast-chicken');
 try{
  await open(ui);const url=ui.win.location.href;
  assert.equal(exact.length,92);assert.match(ui.$(scope).textContent,/Both dish matches.*92/);
  assert.equal(ui.$(scope).getAttribute('aria-pressed'),'false');
  ui.click(scope);assert.equal(ui.$(scope).getAttribute('aria-pressed'),'true');
  assert.match(ui.$('#compareStatus').textContent,/92.*Brick Oven Roasted Chicken.*Famous Cornbread/);
  while(!ui.$('[data-action="compare-more"]').hidden)ui.click('[data-action="compare-more"]');
  assert.deepEqual(shown(ui).sort(),exact.map(e=>e.id).sort());
  search(ui,'Bernheim Original Wheat Whiskey');assert.deepEqual(shown(ui),[]);
  search(ui,'Basil Hayden Dark Rye');assert.deepEqual(shown(ui),[alternative]);ui.click('[data-compare-id="'+alternative+'"]');
  assert.equal(ui.$('#compareDishSelect').value,key);
  assert.equal(ui.$(row+' h4').textContent,'Both selected dishes');
  for(const d of [primary,second]){
   const group=ui.$(row+' [data-compare-table-dish="'+d+'"]');assert.ok(group);
   for(const id of [origin,alternative])assert.ok(group.textContent.includes(reason(id,d)));
  }
  const jump=ui.$('[data-action="compare-jump-pairings"]');
  assert.match(jump.textContent,/both dishes/i);jump.click();assert.equal(ui.win.document.activeElement,ui.$(row+' h4'));
  ui.click('[data-action="compare-return-overview"]');assert.equal(ui.win.document.activeElement,jump);
  assert.equal(ui.win.location.href,url);
  select(ui,'#compareDishSelect',second);assert.match(ui.$(scope).textContent,/97/);assert.equal(ui.$(row+' [data-compare-table-dish]'),null);
  select(ui,'#compareDishSelect',key);assert.match(ui.$(scope).textContent,/92/);
  assert.equal(ui.$(scope).getAttribute('aria-pressed'),'true');
  select(ui,'#compareDishSelect','library');assert.match(ui.$(scope).textContent,/Brick Oven Roasted Chicken.*162/);assert.equal(ui.$(scope).getAttribute('aria-pressed'),'true');
  select(ui,'#compareDishSelect',key);assert.match(ui.$(scope).textContent,/92/);
 }finally{ui.close();}
});
test('explicit both-dish comparison displays a missing reason honestly without claiming shared support',async()=>{
 const ui=await mount('?dish=roast-chicken');
 try{
  await open(ui,true);const base=ui.win.location.href;search(ui,'Bernheim Original Wheat Whiskey');
  ui.click('[data-compare-id="bernheim-original-wheat-whiskey"]');
  assert.equal(ui.$('#compareDishSelect').value,'library');
  select(ui,'#compareDishSelect',key);
  assert.equal(ui.$(scope).getAttribute('aria-pressed'),'false');
  assert.ok(ui.$(row+' [data-compare-table-dish="'+primary+'"]').textContent.includes(reason('bernheim-original-wheat-whiskey',primary)));
  assert.match(ui.$(row+' [data-compare-table-dish="'+second+'"]').textContent,/Bernheim Original Wheat Whiskey.*No reviewed suggestion for this dish/is);
  assert.equal(ui.win.location.href,base);
  ui.click(scope);assert.deepEqual(shown(ui),[]);
  ui.click('[data-action="compare-open-profile"]');await until(()=>ui.$('#profileTitle').textContent==='Bernheim Original Wheat Whiskey');
  assert.doesNotMatch(ui.$(scope).textContent,/Both dish matches/);
  ui.click('[data-action="previous-profile"]');await until(()=>ui.$('#profileTitle').textContent==="Angel's Envy Finished Rye");
  assert.equal(ui.$('#compareDishSelect').value,key);assert.equal(ui.$(scope).getAttribute('aria-pressed'),'true');
  assert.match(ui.$(row+' [data-compare-table-dish="'+second+'"]').textContent,/No reviewed suggestion/);
  ui.click('.profile-back');await until(()=>ui.win.document.activeElement.id==='tableDrinkOpen');
 }finally{ui.close();}
});
test('ordinary public profile and invalid shared history cannot expose a both-dish selector',async()=>{
 const ui=await mount('?drink='+origin+'&dish='+primary);
 try{
  ui.click('#profileCompare > summary');assert.match(ui.$(scope).textContent,/162/);
  search(ui,'Basil Hayden Dark Rye');ui.click('[data-compare-id="'+alternative+'"]');
  assert.equal([...ui.$('#compareDishSelect').options].some(o=>o.value===key),false);
  ui.$('#compareDishSelect').append(new ui.win.Option('fabricated',key));select(ui,'#compareDishSelect',key);
  assert.equal(ui.$('#compareDishSelect').value,'library');assert.equal(ui.$(row+' [data-compare-table-dish]'),null);
 }finally{ui.close();}
});
test('same-tab shared comparison restores exact scope and reasons after temporary food failure',async()=>{
 let ui=await mount('?dish='+primary),base,profile,saved;
 try{
  await open(ui,true);ui.click(scope);search(ui,'Basil Hayden Dark Rye');ui.click('[data-compare-id="'+alternative+'"]');
  ui.click('[data-action="compare-jump-pairings"]');ui.win.dispatchEvent(new ui.win.Event('pagehide'));profile=ui.win.location.search;saved=structuredClone(ui.win.history.state);
  ui.click('.profile-back');await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');base=structuredClone(ui.win.history.state);
 }finally{ui.close();}
 let failure=true;
 ui=await mount(profile,{configureSessionStorage(win){win.history.replaceState(base,'','?dish='+primary);win.history.pushState(saved,'',profile);},
 fetch:async p=>p.endsWith('food.json')&&failure?new Response('offline',{status:503}):new Response(readFileSync(new URL(p,root),'utf8'))});
 try{
  assert.equal(ui.$('#compareDishSelect').disabled,true);
  assert.equal(ui.$(row+' [data-compare-table-dish]'),null);
  assert.deepEqual(shown(ui),[]);assert.match(ui.$('#compareStatus').textContent,/both.*food menu/i);
  failure=false;ui.$('[data-action="retry-food"]').click();await until(()=>!ui.$('#compareDishSelect').disabled&&ui.$('#compareDishSelect').value===key&&ui.$(row+' [data-compare-table-dish]'));
  assert.equal(ui.$(scope).getAttribute('aria-pressed'),'true');assert.deepEqual(shown(ui),[alternative]);
  assert.ok(ui.$(row+' [data-compare-table-dish="'+second+'"]').textContent.includes(reason(alternative,second)));
  assert.equal(ui.win.location.search,profile);
 }finally{ui.close();}
});

test('exact shared, current library and additional review scopes intersect independently',async()=>{
 const ui=await mount('?dish=roast-chicken&family=Whiskey&tasting=1&tastingStage=Additional+finish');
 try{
  await open(ui,true);
  const ref='[data-action="compare-reference-scope"]',library='[data-action="compare-library-scope"]';
  const stageIds=new Set(REFERENCE_ROSTER.filter(r=>r.includes('Finish')).map(r=>r[0]));
  const finish=exact.filter(e=>stageIds.has(e.id)),whiskey=finish.filter(e=>e.family==='Whiskey');
  assert.ok(finish.length>whiskey.length&&whiskey.length>0);
  ui.click(scope);ui.click(ref);
  assert.equal(ui.$(scope).textContent,'Both dish matches ('+finish.length+')');
  assert.equal(ui.$(ref).textContent,'Additional finish ('+finish.length+')');
  while(!ui.$('[data-action="compare-more"]').hidden)ui.click('[data-action="compare-more"]');
  assert.deepEqual(shown(ui).sort(),finish.map(e=>e.id).sort());
  ui.click(library);assert.match(ui.$('#compareStatus').textContent,/current library selection.*Brick Oven Roasted Chicken.*Famous Cornbread.*Additional finish/);
  assert.equal(ui.$(scope).textContent,'Both dish matches ('+whiskey.length+')');
  while(!ui.$('[data-action="compare-more"]').hidden)ui.click('[data-action="compare-more"]');
  assert.deepEqual(shown(ui).sort(),whiskey.map(e=>e.id).sort());
  ui.click(library);assert.equal(ui.$(ref).getAttribute('aria-pressed'),'true');assert.equal(ui.$(scope).getAttribute('aria-pressed'),'true');
  assert.equal(ui.$(scope).textContent,'Both dish matches ('+finish.length+')');
 }finally{ui.close();}
});

test('expanded shared candidate page survives optional food failure and exact recovery',async()=>{
 let ui=await mount('?dish='+primary),base,profile,saved,expanded;
 try{
  await open(ui,true);ui.click(scope);ui.click('[data-action="compare-more"]');expanded=shown(ui);
  assert.equal(expanded.length,16);ui.win.dispatchEvent(new ui.win.Event('pagehide'));profile=ui.win.location.search;saved=structuredClone(ui.win.history.state);
  ui.click('.profile-back');await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');base=structuredClone(ui.win.history.state);
 }finally{ui.close();}
 let failure=true;
 ui=await mount(profile,{configureSessionStorage(win){win.history.replaceState(base,'','?dish='+primary);win.history.pushState(saved,'',profile);},
 fetch:async p=>p.endsWith('food.json')&&failure?new Response('offline',{status:503}):new Response(readFileSync(new URL(p,root),'utf8'))});
 try{
  assert.deepEqual(shown(ui),[]);failure=false;ui.$('[data-action="retry-food"]').click();
  await until(()=>ui.$(scope).getAttribute('aria-pressed')==='true');
  assert.deepEqual(shown(ui),expanded);
 }finally{ui.close();}
});
test('same-proof shortcut respects shared scope and public comparison share omits both private dishes',async()=>{
 const ui=await mount('?dish='+primary);
 try{
  await open(ui);ui.click(scope);
  const expected=exact.filter(e=>e.strength.proof===100&&e.strength.confirmation==='reference-bottling').map(e=>e.id);
  // Raw reviewed records with exact numeric reference strength only.
  assert.equal(expected.length,12);
  const same='[data-action="compare-same-strength"]';assert.equal(ui.$(same).textContent,'Same 100 proof reference (12)');
  ui.click(same);assert.equal(ui.$('#compareSearch').value,'100 proof');
  while(!ui.$('[data-action="compare-more"]').hidden)ui.click('[data-action="compare-more"]');
  assert.deepEqual(shown(ui).sort(),expected.sort());
  ui.click('[data-compare-id="jim-beam-bonded"]');
  assert.equal(ui.$('#compareDishSelect').value,key);
  ui.click('[data-action="share-comparison"]');await until(()=>!ui.$('#shareLink').hidden);
  assert.equal(ui.$('#profileLink').value,'https://example.com/library/?drink='+origin+'&compare=jim-beam-bonded');
 }finally{ui.close();}
});
