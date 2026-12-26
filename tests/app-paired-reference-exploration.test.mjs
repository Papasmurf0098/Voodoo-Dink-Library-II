import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,until,root} from './app-fixture.mjs';
const panel='#profileAdditionalExplore';
const scope='#referenceExploreScope';
const palate='Additional palate / texture';
const word=(term='apricot')=>`${panel} [data-action="browse-reference-note"][data-stage="${palate}"][data-note="${term}"]`;
const back='[data-action="return-pairing-profile"]';
const route='?drink=jim-beam-bonded&dish=roast-chicken&family=Whiskey&q=Jim';
const choose=(ui,value)=>{const select=ui.$(scope);assert.ok(select);select.focus();select.value=value;select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
const ids=ui=>[...ui.win.document.querySelectorAll('.card-open')].map(e=>e.dataset.drinkId).sort();
const roster=['hibiki-21-year','ichiros-malt-grain-world-blended-whisky','jim-beam-bonded','proper-no-twelve','sazerac-18-year-rye','van-winkle-special-reserve-12-year-lot-b'];

test('selected pairing scope finds the exact six Whiskey palate references and restores the same source and scope',async()=>{
 const ui=await mount(route);
 try{
  const original=ui.win.location.href;
  ui.click(panel+' > summary');await until(()=>ui.$(panel).open);
  assert.equal(ui.$(scope).value,'');
  assert.match(ui.$(word()).textContent,/8 profiles/);
  choose(ui,'roast-chicken');
  assert.equal(ui.$(scope).value,'roast-chicken');
  assert.equal(ui.win.document.activeElement,ui.$(scope));
  assert.equal(ui.win.document.querySelectorAll(word()).length,1);
  assert.match(ui.$(panel).textContent,/Brick Oven Roasted Chicken/);
  assert.match(ui.$(word()).textContent,/6 profiles/);
  assert.match(ui.$(word()).getAttribute('aria-label'),/Brick Oven Roasted Chicken/);
  ui.$('.profile-scroll').scrollTop=499;
  ui.click(word());
  const params=new URL(ui.win.location.href).searchParams;
  assert.equal(params.get('dish'),'roast-chicken');assert.equal(params.get('family'),'Whiskey');
  assert.equal(params.get('tastingStage'),palate);assert.equal(params.get('q'),'apricot');
  assert.equal(ui.$('#resultCount').textContent,'6 profiles');assert.deepEqual(ids(ui),roster);
  assert.equal(ui.win.document.activeElement.id,'resultCount');
  assert.equal(ui.$(back).hidden,false);
  ui.click('.card-open[data-drink-id="hibiki-21-year"]');
  await until(()=>ui.win.document.activeElement.id==='profileIndependentTasting');
  ui.click('.profile-back');await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
  ui.click(back);await until(()=>ui.win.document.activeElement.dataset.note==='apricot');
  assert.equal(ui.win.document.activeElement.dataset.referenceDish,'roast-chicken');
  assert.equal(ui.$(scope).value,'roast-chicken');assert.equal(ui.$(panel).open,true);
  assert.equal(ui.$('.profile-scroll').scrollTop,499);assert.equal(ui.win.location.href,original);
  choose(ui,'');assert.match(ui.$(word()).textContent,/8 profiles/);
  ui.click(word());assert.equal(new URL(ui.win.location.href).searchParams.has('dish'),false);
  assert.equal(ui.$('#resultCount').textContent,'8 profiles');
 }finally{ui.close();}
});

test('cornbread has three exact matches, unpaired and missing dishes never expose scope options, singleton fallback is explicit',async()=>{
 const ui=await mount('?drink=jim-beam-bonded&dish=cornbread');
 try{
  ui.click(panel+' > summary');choose(ui,'cornbread');
  assert.match(ui.$(word()).textContent,/3 profiles/);
  ui.click(word());assert.equal(ui.$('#resultCount').textContent,'3 profiles');
  assert.deepEqual(ids(ui),['ichiros-malt-grain-world-blended-whisky','jim-beam-bonded','van-winkle-special-reserve-12-year-lot-b']);
 }finally{ui.close();}
 for(const query of ['?drink=jim-beam-bonded&dish=raw-oysters','?drink=jim-beam-bonded&dish=not-a-dish','?drink=jim-beam-bonded']){
  const x=await mount(query);try{assert.equal(x.$(scope),null);assert.match(x.$(word()).textContent,/8 profiles/);}finally{x.close();}
 }
 const lone=await mount('?drink=makers-mark&dish=prime-rib-po-boy');
 try{
  lone.click(panel+' > summary');assert.ok(lone.$(scope));
  assert.equal(lone.$(scope+' option[value="prime-rib-po-boy"]').disabled,true);
  assert.match(lone.$(panel).textContent,/no other.*matching.*Prime Rib Po/i);
  assert.ok(lone.$(panel+' [data-action="browse-reference-note"]'));
 }finally{lone.close();}
});

test('forged dish, stale detached button and changed dish selection cannot produce or retain a mismatched return',async()=>{
 const ui=await mount(route);
 try{
  ui.click(panel+' > summary');
  const original=ui.win.location.href,old=ui.$(word());
  choose(ui,'roast-chicken');
  old.click();assert.equal(ui.win.location.href,original);
  const btn=ui.$(word());btn.dataset.referenceDish='cornbread';btn.click();
  assert.equal(ui.win.location.href,original);btn.dataset.referenceDish='roast-chicken';
  const sel=ui.$(scope);sel.value=''; // DOM change without authorized change event
  btn.click();assert.equal(ui.win.location.href,original);
  choose(ui,'roast-chicken');ui.click(word());assert.equal(ui.$(back).hidden,false);
  const d=ui.$('#dishSelect');d.value='cornbread';d.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  assert.equal(ui.$(back).hidden,true);
 }finally{ui.close();}
});

test('same-tab source checkpoint restores dish scope and exact focus and rejects a stale scope',async()=>{
 const ui=await mount(route);
 let saved;
 try{
  ui.click(panel+' > summary');choose(ui,'roast-chicken');ui.click(word());ui.click(back);
  await until(()=>ui.win.document.activeElement.dataset.note==='apricot');ui.win.dispatchEvent(new ui.win.Event('pagehide'));saved=structuredClone(ui.win.history.state);
 }finally{ui.close();}
 const reopened=await mount(route,{initialHistory:saved});
 try{
  await until(()=>reopened.win.document.activeElement.dataset.note==='apricot');
  assert.equal(reopened.$(scope).value,'roast-chicken');assert.equal(reopened.win.document.activeElement.dataset.referenceDish,'roast-chicken');
 }finally{reopened.close();}
 const stale=structuredClone(saved);stale.voodoo.referenceExploreDish='cornbread';
 const wrong=await mount(route,{initialHistory:stale});
 try{assert.equal(wrong.$(scope).value,'');assert.notEqual(wrong.win.document.activeElement.dataset.note,'apricot');}finally{wrong.close();}
});

test('optional food recovery reveals confirmed scope without replacing the active unfiltered source control',async()=>{
 let failure=true;
 const ui=await mount(route,{fetch:async p=>p.endsWith('food.json')&&failure?new Response('offline',{status:503}):new Response(readFileSync(new URL(p,root),'utf8'))});
 try{
  ui.click(panel+' > summary');assert.equal(ui.$(scope),null);
  let source=ui.$(word());source.focus();
  failure=false;ui.$('[data-action="retry-food"]').click();
  await until(()=>ui.$(scope));
  assert.equal(ui.$(scope).value,'');assert.equal(ui.$(word()),source);assert.equal(ui.win.document.activeElement,source);
  choose(ui,'roast-chicken');assert.match(ui.$(word()).textContent,/6 profiles/);
 }finally{ui.close();}
});

test('a dish-specific word absent from family shortcuts is offered only inside its exact paired scope',async()=>{
 const ui=await mount('?drink=balcones-texas-pot-still-bourbon&dish=chocolate');
 try{
  ui.click(panel+' > summary');assert.equal(ui.$(word('honey')),null);
  choose(ui,'chocolate');assert.match(ui.$(word('honey')).textContent,/2 profiles/);
  ui.click(word('honey'));assert.equal(new URL(ui.win.location.href).searchParams.get('dish'),'chocolate');
  assert.deepEqual(ids(ui),['balcones-texas-pot-still-bourbon','old-forester-1910-old-fine-whisky']);
 }finally{ui.close();}
});

test('scoped collection history survives optional food outage without showing an unusable return',async()=>{
 const origin=await mount(route);
 let from,to,target;
 try{
  origin.click(panel+' > summary');choose(origin,'roast-chicken');origin.click(word());
  to=structuredClone(origin.win.history.state);target=origin.win.location.search;
  origin.click(back);await until(()=>origin.win.document.activeElement.dataset.note==='apricot');
  origin.win.dispatchEvent(new origin.win.Event('pagehide'));from=structuredClone(origin.win.history.state);
 }finally{origin.close();}
 let failure=true;
 const ui=await mount(target,{
  configureSessionStorage(win){win.history.replaceState(from,'',route);win.history.pushState(to,'',target);},
  fetch:async p=>p.endsWith('food.json')&&failure?new Response('offline',{status:503}):new Response(readFileSync(new URL(p,root),'utf8'))
 });
 try{
  assert.equal(ui.win.history.length,2);assert.equal(ui.$(back).hidden,true);
  failure=false;ui.$('[data-action="retry-food"]').click();
  await until(()=>ui.$(back).hidden===false);
  assert.equal(ui.$('#resultCount').textContent,'6 profiles');
  assert.deepEqual(ids(ui),roster);
  ui.click(back);await until(()=>ui.win.document.activeElement.dataset.note==='apricot');
  assert.equal(ui.$(scope).value,'roast-chicken');
 }finally{ui.close();}
});

test('pending dish scope is restored on recovery without stealing a deliberately focused source link',async()=>{
 const origin=await mount(route);
 let saved;
 try{
  origin.click(panel+' > summary');choose(origin,'roast-chicken');origin.click(word());origin.click(back);
  await until(()=>origin.win.document.activeElement.dataset.note==='apricot');
  origin.win.dispatchEvent(new origin.win.Event('pagehide'));saved=structuredClone(origin.win.history.state);
 }finally{origin.close();}
 let failure=true;
 const restored=await mount(route,{initialHistory:saved,fetch:async p=>p.endsWith('food.json')&&failure?new Response('offline',{status:503}):new Response(readFileSync(new URL(p,root),'utf8'))});
 try{
  assert.equal(restored.$(scope),null);
  // Wait out initial modal landing before representing an intentional focus.
  await until(()=>restored.win.document.activeElement.matches('.profile-back'));
  const link=restored.$('#profileIndependentTasting a');link.focus();
  failure=false;restored.$('[data-action="retry-food"]').click();
  await until(()=>restored.$(scope));
  assert.equal(restored.$(scope).value,'roast-chicken');
  assert.match(restored.$(word()).textContent,/6 profiles/);
  assert.equal(restored.win.document.activeElement,link);
 }finally{restored.close();}
});
