import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const start='[data-action="study-start-price"]',panel='#studyPanel',question='#studyQuestion',answer='#studyAnswer';
const scan='#regularPriceScanToggle',reveal='[data-action="study-reveal"]',exit='[data-action="study-exit"]',key='voodoo:study-session:v1';
const rounds=ui=>JSON.parse(ui.win.sessionStorage.getItem(key)||'{"rounds":{}}').rounds;
const search=(ui,value)=>{const n=ui.$('#searchInput');n.value=value;n.dispatchEvent(new ui.win.Event('input',{bubbles:true}));};
const begin=ui=>ui.click(start);
const openAnswer=ui=>{ui.click(reveal);assert.ok(ui.$(answer));};
test('explicit Beer scope offers exact eligible price practice, named Stella answer and source, scan/focus restored',async()=>{
 const ui=await mount('?family=Beer&q=Stella');
 try{
  const btn=ui.$(start);assert.ok(btn);assert.equal(btn.hidden,false);assert.match(btn.textContent,/Study published prices \(1\)/);
  ui.click(scan);assert.match(ui.$(scan).textContent,/Hide regular prices/);
  begin(ui);assert.equal(ui.$('#studyTitle').textContent,'Published menu price practice');
  assert.equal(ui.$(question).textContent,'Stella Artois');assert.equal(ui.$(answer),null);
  assert.doesNotMatch(ui.$(panel).textContent,/\$7/);assert.equal(ui.$(scan).hidden,true);
  openAnswer(ui);const text=ui.$(answer).textContent;
  assert.match(text,/\$7 each.*Drafts|Drafts.*\$7 each/is);assert.match(text,/2026-12-26.*confirm current/i);
  assert.equal(ui.$(answer+' a').getAttribute('href'),'https://voodoobayou.com/menu/');
  assert.equal(ui.win.document.activeElement,ui.$(answer));
  ui.click('[data-action="study-open-profile"]');assert.equal(new URL(ui.win.location.href).searchParams.get('drink'),'stella');
  ui.click('.profile-back');await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true'&&ui.win.document.activeElement===ui.$('[data-action="study-open-profile"]'));
  assert.match(ui.$(answer).textContent,/\$7 each/);assert.equal(ui.win.document.activeElement,ui.$('[data-action="study-open-profile"]'));
  ui.click(exit);assert.match(ui.$(start).textContent,/Resume.*prices.*1 of 1/i);assert.equal(ui.win.document.activeElement,ui.$(start));
  assert.match(ui.$(scan).textContent,/Hide regular prices/);assert.equal(ui.$(scan).hidden,false);
  assert.match(ui.$('.card-regular-rate').textContent,/\$7 each/);
 }finally{ui.close();}
});
test('priced roster includes exact 13 Beer cards; unscoped/all/special/whiskey/zero do not expose an action',async()=>{
 let ui=await mount('?family=Beer');try{assert.match(ui.$(start).textContent,/\(13\)/);begin(ui);assert.match(ui.$('#studyProgress').textContent,/1 of 10/);const s=rounds(ui)['price:family:Beer'];assert.equal(s.cards.length,10);assert.equal(s.remaining.length,3);assert.equal(new Set([...s.cards,...s.remaining]).size,13);}
 finally{ui.close();}
 for(const route of ['', '?family=Whiskey', '?family=Cocktail', '?family=Cocktail&menuSection=happy-hour', '?family=Beer&q=zzzxxyyzz']){
  ui=await mount(route);try{assert.equal(ui.$(start).hidden,true,route);assert.equal(ui.$(start).disabled,true,route);ui.$(start).dispatchEvent(new ui.win.MouseEvent('click',{bubbles:true}));assert.equal(ui.$(panel).hidden,true);}
  finally{ui.close();}
 }
});
test('Brunch seven profiles expose exactly nine scoped rates with distinct units and windows',async()=>{
 const ui=await mount('?family=Cocktail&menuSection=brunch');
 const expected={
  'Mimosa':[/\$18 per person/,/Bottomless/,/\$17\.99 \(unit not restated\)/,/Daily Specials/,/2-hour limit/,/Dine-in only/,/duration not restated/i],
  'Endless Bloody Mary':[/\$18 per person/,/Bottomless/,/\$17\.99 \(unit not restated\)/,/Daily Specials/,/2-hour limit/,/Dine-in only/,/duration not restated/i],
  'Boujie Mimosa':[/\$80 \(unit not restated\)/,/Bottomless/,/2-hour limit/],
  'Bellini':[/\$11/,/Bubbles/],
  'Aperol Spritz':[/\$14/,/Bubbles/],
  "Shakey's Cajun Bloody Mary":[/\$15/,/Brunch cocktails/],
  'Breakfast Old Fashioned':[/\$16/,/Brunch cocktails/],
 };
 try{
  assert.match(ui.$(start).textContent,/\(7\)/);begin(ui);
  const seen=new Set();let count=0;
  for(let n=0;n<7;n++){
   const q=ui.$(question).textContent;assert.ok(expected[q],q);assert.ok(!seen.has(q));seen.add(q);
   assert.doesNotMatch(ui.$(panel).textContent,/\$\d/);openAnswer(ui);
   const rows=[...ui.$(answer).querySelectorAll('.study-price-row')];count+=rows.length;
   const txt=ui.$(answer).textContent;for(const re of expected[q])assert.match(txt,re,q);
   assert.match(txt,/2026-12-26/);
   if(q==='Bellini'||q==='Aperol Spritz')assert.doesNotMatch(txt,/Daily Special|2-hour limit|Dine-in only/);
   ui.click('[data-action="study-next"]');
  }
  assert.equal(seen.size,7);assert.equal(count,9);assert.match(ui.$(question).textContent,/Round complete/);
 }finally{ui.close();}
});
test('same drink in different exact menu sections keeps distinct checkpoint and same-tab reload scope',async()=>{
 const frozen='?family=Cocktail&menuSection=frozen&q=Frozen%20Bourbon%20Milk%20Punch';
 const other='?family=Cocktail&menuSection=after-dinner&q=Frozen%20Bourbon%20Milk%20Punch';
 let ui=await mount(frozen);let session;
 try{begin(ui);openAnswer(ui);assert.match(ui.$(answer).textContent,/Frozen.*\$15\.99|\$15\.99.*Frozen/is);ui.click(exit);
  assert.ok(rounds(ui)['price:section:frozen']?.sourceFingerprint);session={[key]:ui.win.sessionStorage.getItem(key)};
 }finally{ui.close();}
 ui=await mount(other,{sessionStorage:session});try{
  assert.match(ui.$(start).textContent,/Study published prices/);begin(ui);openAnswer(ui);assert.match(ui.$(answer).textContent,/After-dinner drinks.*\$15\.99|\$15\.99.*After-dinner drinks/is);
  ui.click(exit);assert.ok(rounds(ui)['price:section:frozen']);assert.ok(rounds(ui)['price:section:after-dinner']);session={[key]:ui.win.sessionStorage.getItem(key)};
 }finally{ui.close();}
 ui=await mount(frozen,{sessionStorage:session});try{
  assert.match(ui.$(start).textContent,/Resume.*prices/);begin(ui);assert.ok(ui.$(answer));assert.match(ui.$(answer).textContent,/Frozen/);assert.ok(rounds(ui)['price:section:after-dinner']);
 }finally{ui.close();}
});
test('source fingerprint changed or missing must not offer a stale resume; keep unrelated existing study slot',async()=>{
 const route='?family=Beer&q=Stella';let ui=await mount(route),snapshot;
 try{ui.click('[data-action="study-start"]');ui.click('[data-action="study-reveal"]');ui.click(exit);begin(ui);openAnswer(ui);ui.click(exit);snapshot=JSON.parse(ui.win.sessionStorage.getItem(key));}
 finally{ui.close();}
 for(const mutate of [s=>{s.sourceFingerprint='changed';},s=>{delete s.sourceFingerprint;}]){
  const stored=structuredClone(snapshot);mutate(stored.rounds['price:family:Beer']);
  ui=await mount(route,{sessionStorage:{[key]:JSON.stringify(stored)}});try{
   assert.match(ui.$(start).textContent,/Study published prices/);assert.equal(rounds(ui)['price:family:Beer'],undefined);
   assert.ok(rounds(ui).tasting);assert.match(ui.$('#studyRecoveryNotice').textContent,/price.*source changed/i);
   assert.doesNotMatch(ui.win.sessionStorage.getItem(key),/\$7 each/);
   begin(ui);assert.equal(ui.$(answer),null);
  }finally{ui.close();}
 }
});
test('pending query cannot start stale practice; exact scoped round survives filtering detour',async()=>{
 const ui=await mount('?family=Beer&q=Stella');try{begin(ui);openAnswer(ui);ui.click(exit);
  const stale=ui.$(start);search(ui,'zzzxxyyzz');assert.equal(stale.hidden,true);stale.dispatchEvent(new ui.win.MouseEvent('click',{bubbles:true}));assert.equal(ui.$(panel).hidden,true);
  await until(()=>ui.$('#resultCount').textContent==='0 profiles');assert.equal(ui.$(start).hidden,true);assert.ok(rounds(ui)['price:family:Beer']);
  search(ui,'Stella');await until(()=>!ui.$(start).hidden);assert.match(ui.$(start).textContent,/Resume.*prices/);begin(ui);assert.ok(ui.$(answer));
  search(ui,'Abita');await until(()=>ui.$(panel).hidden);assert.ok(rounds(ui)['price:family:Beer']);
  search(ui,'Stella');await until(()=>/Resume/.test(ui.$(start).textContent));begin(ui);assert.ok(ui.$(answer));assert.match(ui.$(answer).textContent,/\$7 each/);
 }finally{ui.close();}
});
test('independent practice round does not save answers persistently, ending only clears its scope',async()=>{
 const ui=await mount('?family=Beer&q=Stella');try{
  ui.click('[data-action="study-start"]');openAnswer(ui);ui.click(exit);const before=structuredClone(rounds(ui).tasting);assert.ok(before);
  begin(ui);openAnswer(ui);assert.deepEqual(rounds(ui).tasting,before);assert.equal(ui.win.localStorage.length,0);
  ui.click('[data-action="study-end"]');assert.deepEqual(rounds(ui).tasting,before);assert.equal(rounds(ui)['price:family:Beer'],undefined);
  assert.match(ui.$(start).textContent,/Study published prices/);assert.equal(ui.win.document.activeElement,ui.$(start));
 }finally{ui.close();}
});
test('all ten exact program-independent price scopes use the same roster as the existing scan',async()=>{
 const scopes=[
  ...[['cocktails',12],['spirit-forward',4],['frozen',2],['after-dinner',5],['brunch',7]].map(([name,count])=>({route:'?family=Cocktail&menuSection='+name,slot:'section:'+name,count})),
  ...[['Beer',13],['RTD',1],['Mocktail',2],['Soft Drink',7],['Water',2]].map(([name,count])=>({route:'?family='+encodeURIComponent(name),slot:'family:'+name,count})),
 ];
 for(const {route,slot,count} of scopes){
  const ui=await mount(route);
  try{
   assert.match(ui.$(start).textContent,new RegExp('\\('+count+'\\)'));
   ui.click(scan);
   const cards=[...ui.win.document.querySelectorAll('[data-card-id]')].filter(card=>card.querySelector('.card-regular-rate')).map(card=>card.dataset.cardId).sort();
   assert.equal(cards.length,count,route);
   begin(ui);
   const round=rounds(ui)['price:'+slot];
   assert.deepEqual([...round.cards,...round.remaining].sort(),cards,route);
   assert.equal(ui.$('#catalogDeck').hidden,true);
   assert.equal(ui.$('#drinkRegularPriceScope').hidden,true);
   assert.equal(ui.$(answer),null);
   openAnswer(ui);
   assert.ok(ui.$(answer).querySelector('.study-price-row'));
   assert.equal(ui.$(answer+' a').getAttribute('href'),'https://voodoobayou.com/menu/');
  }finally{ui.close();}
 }
});
