import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const disclosure='#profileAdditionalExplore';
const option=(stage,note)=>`[data-action="browse-reference-note"][data-stage="${stage}"][data-note="${note}"]`;
const back='[data-action="return-pairing-profile"]';
const wineRoute='?drink=terrazas&family=Wine&q=Terrazas';
const palate='Additional palate / texture';

test('one optional source disclosure searches exact same-family recorded stage and returns to the same note',async()=>{
 const ui=await mount(wineRoute);
 try{
  const original=ui.win.location.href;
  const details=ui.$(disclosure);assert.ok(details);assert.equal(details.open,false);
  assert.ok(ui.$('#profileIndependentTasting').contains(details));
  assert.match(details.textContent,/counts include this profile/i);
  assert.match(details.textContent,/recorded words, not identical tastes/i);
  assert.match(ui.$(option(palate,'licorice')).textContent,/licorice.*2 profiles/is);
  assert.equal(ui.$(option('Additional finish','licorice')),null);
  ui.click(disclosure+' > summary');
  await until(()=>details.open);
  ui.$('.profile-scroll').scrollTop=471;
  ui.click(option(palate,'licorice'));
  const route=new URL(ui.win.location.href).searchParams;
  assert.equal(route.get('family'),'Wine');assert.equal(route.get('tasting'),'1');
  assert.equal(route.get('tastingStage'),palate);assert.equal(route.get('q'),'licorice');
  assert.equal(route.has('drink'),false);
  assert.equal(ui.$('#resultCount').textContent,'2 profiles');
  assert.deepEqual([...ui.win.document.querySelectorAll('.card-open')].map(e=>e.dataset.drinkId).sort(),['caymus','terrazas']);
  assert.equal(ui.win.document.activeElement.id,'resultCount');
  assert.match(ui.$(back).textContent,/Return to Terrazas/);
  ui.click('.card-open[data-drink-id="caymus"]');
  await until(()=>ui.win.document.activeElement.id==='profileIndependentTasting');
  ui.click('.profile-back');await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
  ui.click(back);await until(()=>ui.win.document.activeElement.dataset.note==='licorice');
  assert.equal(ui.win.document.activeElement.dataset.stage,palate);
  assert.equal(ui.win.location.href,original);assert.equal(ui.$(disclosure).open,true);
  assert.equal(ui.$('.profile-scroll').scrollTop,471);
 }finally{ui.close();}
});

test('exact affirmative term counts exclude stage absence, singleton terms and ambiguous prefixes',async()=>{
 const ui=await mount('?drink=jim-beam-bonded');
 try{
  assert.match(ui.$(option(palate,'apricot')).textContent,/apricot.*8 profiles/is);
  assert.equal(ui.$(disclosure+' [data-stage="Additional finish"]'),null);
  ui.click(disclosure+' > summary');
  ui.click(option(palate,'apricot'));
  assert.equal(ui.$('#resultCount').textContent,'8 profiles');
  assert.deepEqual([...ui.win.document.querySelectorAll('.card-open')].map(e=>e.dataset.drinkId).sort(),['four-roses-bourbon-formerly-yellow-label','hibiki-21-year','ichiros-malt-grain-world-blended-whisky','jim-beam-bonded','oban-14-year','proper-no-twelve','sazerac-18-year-rye','van-winkle-special-reserve-12-year-lot-b']);
 }finally{ui.close();}
 const rye=await mount('?drink=milam-greene-straight-rye-whiskey');
 try{assert.equal(rye.$(option('Additional aroma','pine')),null,'do not promise pine when query includes pineapple');}
 finally{rye.close();}
 const garryana=await mount('?drink=westland-garryana-american-single-malt');
 try{assert.equal(garryana.$(option(palate,'peppermint')),null,'no other matching profile');}
 finally{garryana.close();}
});

test('closed, altered or forged controls cannot change route, and a changed scope drops the return',async()=>{
 const ui=await mount(wineRoute);
 try{
  const original=ui.win.location.href;
  const btn=ui.$(option(palate,'licorice'));assert.ok(btn);btn.click();
  assert.equal(ui.win.location.href,original);
  ui.click(disclosure+' > summary');
  btn.dataset.stage='Additional finish';btn.click();assert.equal(ui.win.location.href,original);
  btn.dataset.stage=palate;btn.dataset.note='green';btn.click();assert.equal(ui.win.location.href,original);
  btn.dataset.note='licorice';btn.click();assert.equal(ui.$(back).hidden,false);
  const input=ui.$('#searchInput');input.value='berry';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  await until(()=>new URL(ui.win.location.href).searchParams.get('q')==='berry');
  assert.equal(ui.$(back).hidden,true);
 }finally{ui.close();}
});

test('source exploration is absent in study inspection and ordinary profiles without independent sources',async()=>{
 const ui=await mount('?family=Wine&tasting=1&tastingStage=Additional+palate+%2F+texture&q=licorice');
 try{
  ui.click('[data-action="study-start"]');ui.click('[data-action="study-reveal"]');
  const answer=ui.$('#studyAnswer').textContent;
  ui.click('[data-action="study-open-profile"]');await until(()=>ui.$('#profileIndependentTasting'));
  assert.equal(ui.$(disclosure),null);
  ui.click('.profile-back');await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
  assert.equal(ui.$('#studyAnswer').textContent,answer);
 }finally{ui.close();}
 const ordinary=await mount('?drink=abita-root-beer');try{assert.equal(ordinary.$(disclosure),null);}
 finally{ordinary.close();}
});

test('same-tab checkpoint restores the same stage and note after reload; changed source refuses stale focus',async()=>{
 const ui=await mount(wineRoute);
 let history;
 try{
  ui.click(disclosure+' > summary');await until(()=>ui.$(disclosure).open);
  ui.click(option(palate,'licorice'));
  ui.click(back);await until(()=>ui.win.document.activeElement.dataset.note==='licorice');
  ui.win.dispatchEvent(new ui.win.Event('pagehide'));
  history=JSON.parse(JSON.stringify(ui.win.history.state));
 }finally{ui.close();}
 const reload=await mount(wineRoute,{initialHistory:history});
 try{
  await until(()=>reload.win.document.activeElement.dataset.note==='licorice');
  assert.equal(reload.$(disclosure).open,true);assert.equal(reload.win.document.activeElement.dataset.stage,palate);
 }finally{reload.close();}
 const corrupt=structuredClone(history);corrupt.voodoo.referenceExploreKey='different';
 const changed=await mount(wineRoute,{initialHistory:corrupt});
 try{assert.equal(changed.$(disclosure).open,false);assert.notEqual(changed.win.document.activeElement.dataset.note,'licorice');}
 finally{changed.close();}
});

test('standalone result without prior history never offers an unusable source return',async()=>{
 const original=await mount(wineRoute);
 let checkpoint,route;
 try{
  original.click(disclosure+' > summary');await until(()=>original.$(disclosure).open);
  original.click(option(palate,'licorice'));
  assert.equal(original.$(back).hidden,false);
  checkpoint=structuredClone(original.win.history.state);route=original.win.location.search;
 }finally{original.close();}
 const stranded=await mount(route,{initialHistory:checkpoint});
 try{
  assert.equal(stranded.win.history.length,1);
  assert.equal(stranded.$(back).hidden,true);
  assert.equal(stranded.$('#resultCount').textContent,'2 profiles');
  stranded.click('.card-open[data-drink-id="terrazas"]');
  await until(()=>stranded.$('#profileIndependentTasting'));
 }finally{stranded.close();}
});
