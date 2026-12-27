import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const panel='#tablePairingSeparateNonalcoholic',scope='#tableSeparateScope',content='#tableSeparateOptions';
const route=q=>'?q='+encodeURIComponent(q),group=(u,id)=>u.$(content+' [data-separate-dish="'+id+'"]'),ids=(u,id)=>[...group(u,id).querySelectorAll('[data-separate-drink]')].map(n=>n.dataset.separateDrink).sort(),select=(u,id)=>{let n=u.$('#tablePairingSelect');n.value=id;n.dispatchEvent(new u.win.Event('change',{bubbles:true}));};
async function named(q,fn){let u=await mount(route(q));try{assert.match(u.$('#pairingQuestionJump').textContent,/Show 0 shared reviewed/i);u.click('#pairingQuestionJump');await until(()=>u.$('#tablePairing').open);assert.equal(u.$(panel).hidden,false);assert.equal(u.$(panel).open,false);await fn(u);}finally{u.close();}}
test('no shared Wine suggestion exposes separate 3 + 5 exact menu-listed suggestions without changing filters or dish, with exact profile Return',async()=>{
 await named('Which wines pair with Raw Oysters and Brick Oven Roasted Chicken?',async u=>{
  assert.equal(u.$(panel+' summary').textContent,'Separate Wine options (3 + 5)');assert.match(u.$(scope).textContent,/no shared reviewed.*Wine.*evidence gap.*separate editorial/i);const prior=u.win.location.href;u.click(panel+' summary');
  assert.deepEqual(ids(u,'raw-oysters'),['barone-fini','cave-de-lugny-les-charmes','santa-margherita']);
  assert.deepEqual(ids(u,'roast-chicken'),['belle-glos-clark-telephone','chalk-hill','mannequin','meiomi','proverb']);
  assert.equal(u.$('#tablePairingResults').hidden,true);assert.equal(u.win.location.href,prior);const button=group(u,'roast-chicken').querySelector('[data-drink-id="meiomi"]');button.click();await until(()=>u.$('#profileTitle')?.textContent==='Meiomi Pinot Noir');assert.match(u.$('#profileService').textContent,/Separate option · Brick Oven Roasted Chicken.*not a shared pairing/is);assert.equal(u.$('#dishSelect').value,'raw-oysters');u.click('.profile-back');await until(()=>u.win.location.href===prior);await until(()=>u.win.document.activeElement.dataset.drinkId==='meiomi');assert.equal(u.$(panel).open,true);
 });
});
test('no shared budget Beer result preserves under-$8 scope and all three recorded $7 placements separately, never promotions',async()=>{
 await named('Which beers under $8 pair with Brick Oven Roasted Chicken and Frenchmen Fried Oysters?',async u=>{
  assert.equal(u.$(panel+' summary').textContent,'Separate Beer options (1 + 2)');assert.match(u.$(scope).textContent,/under \$8.*recorded regular.*confirm/i);u.click(panel+' summary');
  assert.deepEqual(ids(u,'roast-chicken'),['spearfish-amber']);assert.deepEqual(ids(u,'frenchmen-fried-oysters'),['michelob-ultra','stella']);
  for(const li of u.$(content).querySelectorAll('[data-separate-drink]')){assert.match(li.textContent,/\$7 each.*(?:Drafts|Bottles & Cans).*regular/i);assert.doesNotMatch(li.textContent,/happy hour/i);}
  const stale=group(u,'roast-chicken').querySelector('button');const field=u.$('#searchInput');field.value='under $6';field.dispatchEvent(new u.win.Event('input',{bubbles:true}));assert.equal(u.$(panel).hidden,true);stale.click();assert.equal(u.$('#profileLayer').classList.contains('is-open'),false);await until(()=>new URL(u.win.location.href).searchParams.get('q')==='under $6');assert.equal(u.$(panel).hidden,true);
 });
});
test('broad Whiskey gaps show only six alphabetical options per dish with exact full counts, no preference ranking',async()=>{
 const u=await mount('?family=Whiskey&menu=listed&dish=pear');try{await until(()=>!u.$('#tablePairingJump').disabled);u.click('#tablePairingJump');await until(()=>u.$('#tablePairing').open&&!u.$('#tablePairingSelect').disabled&&u.$('#tablePairingSelect').options.length>1);select(u,'roast-chicken');await until(()=>!u.$(panel).hidden);assert.match(u.$(panel+' summary').textContent,/21 \+ 123/);u.click(panel+' summary');for(const id of ['pear','roast-chicken']){assert.equal(ids(u,id).length,6);assert.match(group(u,id).textContent,/first 6 alphabetically.*not a ranking/i);}assert.match(u.$(scope).textContent,/Swap dishes/i);}finally{u.close();}
});
test('shared results, unrestricted and private scopes, and arbitrary text search do not display a broader separate fallback',async()=>{
 for(const q of ['?dish=raw-oysters','?family=Wine&dish=raw-oysters&scope=favorites','?family=Wine&dish=raw-oysters&q=chardonnay','?family=Wine&dish=raw-oysters&confidence=High']){const u=await mount(q);try{await until(()=>!u.$('#tablePairing').hidden);u.click('#tablePairing summary');await until(()=>u.$('#tablePairingSelect').options.length>1);select(u,'roast-chicken');assert.equal(u.$(panel).hidden,true,q);}finally{u.close();}}
});

test('a single dish with no reviewed suggestions is identified as a gap and a shared match hides separate previews',async()=>{
 const u=await mount('?family=Wine&dish=raw-oysters');try{await until(()=>!u.$('#tablePairing').hidden);u.click('#tablePairing summary');await until(()=>u.$('#tablePairing').open&&!u.$('#tablePairingSelect').disabled&&u.$('#tablePairingSelect').options.length>1);
 select(u,'braised-green-beans');await until(()=>!u.$(panel).hidden);assert.equal(u.$(panel+' summary').textContent,'Separate Wine options (3 + 0)');u.click(panel+' summary');assert.match(group(u,'braised-green-beans').textContent,/No reviewed menu-listed suggestion in this selection/);assert.deepEqual(ids(u,'braised-green-beans'),[]);
 select(u,'crab');assert.match(u.$('#tablePairingCount').textContent,/3 reviewed profiles for both dishes/);assert.equal(u.$(panel).hidden,true);assert.equal(u.$(content).textContent,'');
 }finally{u.close();}
});
