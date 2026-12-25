import {EXPECTED_REFERENCE_TOTAL} from './reference-expectations.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount} from './app-fixture.mjs';
const key='voodoo:study-session:v1';
const added179=new Set(['del-maguey-chichicapa','del-maguey-vida','casamigos-reposado','casamigos-anejo','fernet-branca']);
const added191=new Set(['few-straight-bourbon','patron-silver','grey-goose-vodka','svedka-vodka','ketel-one-vodka']);
const added194=new Set(['don-julio-1942','del-maguey-tobala','plymouth-gin','hendricks-gin','the-botanist-islay-dry-gin']);
const added199=new Set(['kim-crawford','meiomi','perrier-jouet','veuve-clicquot-yellow-label','darioush']);
const added201=new Set(['abita-purple-haze','voodoo-ranger','bud-light','corona-light','michelob-ultra']);
const added210=new Set(['veuve-clicquot-rose','moet-chandon','belle-glos-clark-telephone','abstract','8-years-in-the-desert']);
const added236=new Set(['basil-hayden','woodford-reserve-kentucky-straight-bourbon-whiskey','makers-mark','buffalo-trace-bourbon','four-roses-small-batch','elijah-craig-small-batch']);
const added238=new Set(['bacardi-superior-rum','diplomatico-reserva-exclusiva','planteray-3-stars','planteray-stiggins-fancy-pineapple','ron-zacapa-no-23','sailor-jerry-spiced-rum']);
const added244=new Set(['chalk-hill','wither-hills','far-niente','josh-cellars','caymus']);
const added253=new Set(['bulleit-95-rye','elijah-craig-straight-rye','michters-us1-single-barrel-straight-rye','sazerac-18-year-rye','thomas-h-handy-sazerac-rye']);
const added263=new Set(['old-forester-house-bourbon','old-forester-1910-old-fine-whisky','old-forester-1920-prohibition-style','corazon-tequila-blanco','titos-handmade-vodka']);
const added267=new Set(['laurent-perrier-brut-champagne','laurent-perrier-rose-brut','taittinger','santa-margherita','martin-ray']);
const added268=new Set(['suntory-toki','green-spot','redbreast-12-year','jameson-caskmates-stout-edition','compass-box-peat-monster']);
const added272=new Set(['chivas-regal-12-year','redbreast-15-year','jameson-caskmates-ipa-edition','monkey-shoulder','lagavulin-16-year']);
const added276=new Set(['fortaleza-blanco','fortaleza-reposado','fortaleza-anejo','siete-leguas-blanco','siete-leguas-anejo']);
const added=new Set([...added179,...added191,...added194,...added199,...added201,...added210,...added236,...added238,...added244,...added253,...added263,...added267,...added268,...added272,...added276]);
const payload=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8'));
const legacy={...payload,entries:payload.entries.filter(x=>!added.has(x.id))};
const oldFetch=async path=>new Response(path==='./data/drinks.json'?JSON.stringify(legacy):readFileSync(new URL(path,root),'utf8'));
const start='[data-action="study-start"]', reveal='[data-action="study-reveal"]', pause='[data-action="study-exit"]';
async function oldCheckpoint(url,{stripMeta=false}={}){
 const ui=await mount(url,{fetch:oldFetch});
 try{
  ui.click(start);ui.click(reveal);const card=ui.$('#studyQuestion').textContent,answer=ui.$('#studyAnswer').textContent;
  ui.click(pause);
  const saved=JSON.parse(ui.win.sessionStorage.getItem(key));
  if(stripMeta){delete saved.rounds.reference.referenceStage;delete saved.rounds.reference.referenceContext;delete saved.rounds.reference.referenceCatalogIds;}
  return {saved,card,answer};
 }finally{ui.close();}
}
test('a legacy all-reference round resumes the same revealed card after additive source waves and queues each new card once',async()=>{
 const url='?tasting=1&tastingStage=Additional+references';
 const old=await oldCheckpoint(url,{stripMeta:true}), before=old.saved.rounds.reference;
 assert.equal(before.cards.length,10);assert.equal(before.remaining.length,33);
 const ui=await mount(url,{sessionStorage:{[key]:JSON.stringify(old.saved)}});
 try{
  assert.match(ui.$(start).textContent,/Resume additional references/);
  const migrated=JSON.parse(ui.win.sessionStorage.getItem(key)).rounds.reference;
  assert.deepEqual(migrated.cards,before.cards);assert.deepEqual(migrated.remaining.slice(0,33),before.remaining);
  assert.deepEqual(new Set(migrated.remaining.slice(33)),added);
  assert.equal(migrated.index,before.index);assert.equal(migrated.revealed,true);
  assert.equal(migrated.referenceCatalogIds.length,EXPECTED_REFERENCE_TOTAL);
  ui.click(start);assert.equal(ui.$('#studyQuestion').textContent,old.card);assert.equal(ui.$('#studyAnswer').textContent,old.answer);
 }finally{ui.close();}
});
test('new checkpoint metadata permits an additive upgrade only in the same filtered stage and never on a different query',async()=>{
 const url='?family=Spirit&tasting=1&tastingStage=Additional+finish';
 const old=await oldCheckpoint(url);
 assert.equal(old.saved.rounds['reference:Finish'].referenceCatalogIds.length,43);
 assert.ok(old.saved.rounds['reference:Finish'].referenceContext);
 assert.doesNotMatch(old.saved.rounds['reference:Finish'].referenceContext,/Spirit|finish|http/);
 const different=await mount(url+'&q=melon',{sessionStorage:{[key]:JSON.stringify(old.saved)}});
 try{assert.doesNotMatch(different.$(start).textContent,/Resume additional finish/);}
 finally{different.close();}
 const ui=await mount(url,{sessionStorage:{[key]:JSON.stringify(old.saved)}});
 try{
  assert.match(ui.$(start).textContent,/Resume additional finish/);
  const migrated=JSON.parse(ui.win.sessionStorage.getItem(key)).rounds['reference:Finish'];
  const appended=migrated.remaining.slice(old.saved.rounds['reference:Finish'].remaining.length);
  assert.deepEqual(new Set(appended),new Set([...added179,'corazon-tequila-blanco','titos-handmade-vodka','patron-silver','ketel-one-vodka','don-julio-1942','del-maguey-tobala','bacardi-superior-rum','diplomatico-reserva-exclusiva','planteray-3-stars','ron-zacapa-no-23','fortaleza-anejo','fortaleza-blanco','fortaleza-reposado','siete-leguas-anejo']));
  ui.click(start);assert.equal(ui.$('#studyAnswer').textContent,old.answer);
 }finally{ui.close();}
});
test('an unchanged route cannot migrate a checkpoint whose old evidence signature is no longer identical',async()=>{
 const url='?family=Spirit&tasting=1&tastingStage=Additional+finish';
 const old=await oldCheckpoint(url);
 const snapshot=old.saved.rounds['reference:Finish'];
 snapshot.key=snapshot.key.replace(/^reference:[^:]+:/,'reference:00000000:');
 const serialized=JSON.stringify(old.saved);
 const ui=await mount(url,{sessionStorage:{[key]:serialized}});
 try{
  assert.doesNotMatch(ui.$(start).textContent,/Resume additional finish/);
  assert.equal(ui.win.sessionStorage.getItem(key),serialized,'do not rewrite incompatible checkpoint');
 }finally{ui.close();}
});

test('a modern 48-reference checkpoint resumes through all later reviews without replaying old cards',async()=>{
 const url='?tasting=1&tastingStage=Additional+references';
 const payload48={...payload,entries:payload.entries.filter(x=>!added191.has(x.id)&&!added194.has(x.id)&&!added199.has(x.id)&&!added201.has(x.id)&&!added210.has(x.id)&&!added236.has(x.id)&&!added238.has(x.id)&&!added244.has(x.id)&&!added253.has(x.id)&&!added263.has(x.id)&&!added267.has(x.id)&&!added268.has(x.id)&&!added272.has(x.id)&&!added276.has(x.id))};
 const fetch48=async path=>new Response(path==='./data/drinks.json'?JSON.stringify(payload48):readFileSync(new URL(path,root),'utf8'));
 const old=await mount(url,{fetch:fetch48});let saved,answer;
 try{
  old.click(start);old.click(reveal);answer=old.$('#studyAnswer').textContent;old.click(pause);
  saved=JSON.parse(old.win.sessionStorage.getItem(key));
  assert.equal(saved.rounds.reference.referenceCatalogIds.length,48);assert.equal(saved.rounds.reference.remaining.length,38);
 }finally{old.close();}
 const ui=await mount(url,{sessionStorage:{[key]:JSON.stringify(saved)}});
 try{
  assert.match(ui.$(start).textContent,/Resume additional references/);
  const n=JSON.parse(ui.win.sessionStorage.getItem(key)).rounds.reference;
  assert.deepEqual(n.cards,saved.rounds.reference.cards);assert.deepEqual(n.remaining.slice(0,38),saved.rounds.reference.remaining);
  assert.deepEqual(new Set(n.remaining.slice(38)),new Set([...added191,...added194,...added199,...added201,...added210,...added236,...added238,...added244,...added253,...added263,...added267,...added268,...added272,...added276]));
  assert.equal(n.referenceCatalogIds.length,EXPECTED_REFERENCE_TOTAL);ui.click(start);assert.equal(ui.$('#studyAnswer').textContent,answer);
 }finally{ui.close();}
});

test('a modern 53-reference checkpoint preserves all old cards and appends only exact later samples',async()=>{
 const url='?tasting=1&tastingStage=Additional+references';
 const payload53={...payload,entries:payload.entries.filter(x=>!added194.has(x.id)&&!added199.has(x.id)&&!added201.has(x.id)&&!added210.has(x.id)&&!added236.has(x.id)&&!added238.has(x.id)&&!added244.has(x.id)&&!added253.has(x.id)&&!added263.has(x.id)&&!added267.has(x.id)&&!added268.has(x.id)&&!added272.has(x.id)&&!added276.has(x.id))};
 const fetch53=async path=>new Response(path==='./data/drinks.json'?JSON.stringify(payload53):readFileSync(new URL(path,root),'utf8'));
 const old=await mount(url,{fetch:fetch53});let saved,answer;
 try{
  old.click(start);old.click(reveal);answer=old.$('#studyAnswer').textContent;old.click(pause);
  saved=JSON.parse(old.win.sessionStorage.getItem(key));
  assert.equal(saved.rounds.reference.referenceCatalogIds.length,53);assert.equal(saved.rounds.reference.remaining.length,43);
 }finally{old.close();}
 const ui=await mount(url,{sessionStorage:{[key]:JSON.stringify(saved)}});
 try{
  assert.match(ui.$(start).textContent,/Resume additional references/);
  const n=JSON.parse(ui.win.sessionStorage.getItem(key)).rounds.reference;
  assert.deepEqual(n.cards,saved.rounds.reference.cards);
  assert.deepEqual(n.remaining.slice(0,43),saved.rounds.reference.remaining);
  assert.deepEqual(new Set(n.remaining.slice(43)),new Set([...added194,...added199,...added201,...added210,...added236,...added238,...added244,...added253,...added263,...added267,...added268,...added272,...added276]));
  assert.equal(n.referenceCatalogIds.length,EXPECTED_REFERENCE_TOTAL);ui.click(start);assert.equal(ui.$('#studyAnswer').textContent,answer);
 }finally{ui.close();}
});

test('the 58-reference checkpoint migrates subsequent reviews once, retaining revealed answer and prior queue',async()=>{
 const url='?tasting=1&tastingStage=Additional+references';
 const payload58={...payload,entries:payload.entries.filter(x=>!added199.has(x.id)&&!added201.has(x.id)&&!added210.has(x.id)&&!added236.has(x.id)&&!added238.has(x.id)&&!added244.has(x.id)&&!added253.has(x.id)&&!added263.has(x.id)&&!added267.has(x.id)&&!added268.has(x.id)&&!added272.has(x.id)&&!added276.has(x.id))};
 const fetch58=async path=>new Response(path==='./data/drinks.json'?JSON.stringify(payload58):readFileSync(new URL(path,root),'utf8'));
 const old=await mount(url,{fetch:fetch58});let saved,answer;
 try{
  old.click(start);old.click(reveal);answer=old.$('#studyAnswer').textContent;old.click(pause);
  saved=JSON.parse(old.win.sessionStorage.getItem(key));
  assert.equal(saved.rounds.reference.referenceCatalogIds.length,58);assert.equal(saved.rounds.reference.remaining.length,48);
 }finally{old.close();}
 const ui=await mount(url,{sessionStorage:{[key]:JSON.stringify(saved)}});
 try{
  assert.match(ui.$(start).textContent,/Resume additional references/);
  const n=JSON.parse(ui.win.sessionStorage.getItem(key)).rounds.reference;
  assert.deepEqual(n.cards,saved.rounds.reference.cards);
  assert.deepEqual(n.remaining.slice(0,48),saved.rounds.reference.remaining);
  assert.deepEqual(new Set(n.remaining.slice(48)),new Set([...added199,...added201,...added210,...added236,...added238,...added244,...added253,...added263,...added267,...added268,...added272,...added276]));
  assert.equal(n.referenceCatalogIds.length,EXPECTED_REFERENCE_TOTAL);ui.click(start);assert.equal(ui.$('#studyAnswer').textContent,answer);
 }finally{ui.close();}
});

test('the 63-reference checkpoint survives later additions in exact prior order',async()=>{
 const url='?tasting=1&tastingStage=Additional+references';
 const payload63={...payload,entries:payload.entries.filter(x=>!added201.has(x.id)&&!added210.has(x.id)&&!added236.has(x.id)&&!added238.has(x.id)&&!added244.has(x.id)&&!added253.has(x.id)&&!added263.has(x.id)&&!added267.has(x.id)&&!added268.has(x.id)&&!added272.has(x.id)&&!added276.has(x.id))};
 const fetch63=async path=>new Response(path==='./data/drinks.json'?JSON.stringify(payload63):readFileSync(new URL(path,root),'utf8'));
 const old=await mount(url,{fetch:fetch63});let saved,answer;
 try{
  old.click(start);old.click(reveal);answer=old.$('#studyAnswer').textContent;old.click(pause);
  saved=JSON.parse(old.win.sessionStorage.getItem(key));
  assert.equal(saved.rounds.reference.referenceCatalogIds.length,63);assert.equal(saved.rounds.reference.remaining.length,53);
 }finally{old.close();}
 const ui=await mount(url,{sessionStorage:{[key]:JSON.stringify(saved)}});
 try{
  assert.match(ui.$(start).textContent,/Resume additional references/);
  const n=JSON.parse(ui.win.sessionStorage.getItem(key)).rounds.reference;
  assert.deepEqual(n.cards,saved.rounds.reference.cards);assert.deepEqual(n.remaining.slice(0,53),saved.rounds.reference.remaining);
  assert.deepEqual(new Set(n.remaining.slice(53)),new Set([...added201,...added210,...added236,...added238,...added244,...added253,...added263,...added267,...added268,...added272,...added276]));
  assert.equal(n.referenceCatalogIds.length,EXPECTED_REFERENCE_TOTAL);ui.click(start);assert.equal(ui.$('#studyAnswer').textContent,answer);
 }finally{ui.close();}
});

test('the 68-reference checkpoint survives later additions without restarting the revealed card',async()=>{
 const url='?tasting=1&tastingStage=Additional+references';
 const payload68={...payload,entries:payload.entries.filter(x=>!added210.has(x.id)&&!added236.has(x.id)&&!added238.has(x.id)&&!added244.has(x.id)&&!added253.has(x.id)&&!added263.has(x.id)&&!added267.has(x.id)&&!added268.has(x.id)&&!added272.has(x.id)&&!added276.has(x.id))};
 const fetch68=async path=>new Response(path==='./data/drinks.json'?JSON.stringify(payload68):readFileSync(new URL(path,root),'utf8'));
 const old=await mount(url,{fetch:fetch68});let saved,answer;
 try{
  old.click(start);old.click(reveal);answer=old.$('#studyAnswer').textContent;old.click(pause);
  saved=JSON.parse(old.win.sessionStorage.getItem(key));assert.equal(saved.rounds.reference.referenceCatalogIds.length,68);assert.equal(saved.rounds.reference.remaining.length,58);
 }finally{old.close();}
 const ui=await mount(url,{sessionStorage:{[key]:JSON.stringify(saved)}});
 try{
  assert.match(ui.$(start).textContent,/Resume additional references/);
  const n=JSON.parse(ui.win.sessionStorage.getItem(key)).rounds.reference;
  assert.deepEqual(n.cards,saved.rounds.reference.cards);assert.deepEqual(n.remaining.slice(0,58),saved.rounds.reference.remaining);
  assert.deepEqual(new Set(n.remaining.slice(58)),new Set([...added210,...added236,...added238,...added244,...added253,...added263,...added267,...added268,...added272,...added276]));
  assert.equal(n.referenceCatalogIds.length,EXPECTED_REFERENCE_TOTAL);ui.click(start);assert.equal(ui.$('#studyAnswer').textContent,answer);
 }finally{ui.close();}
});

test('a 73-reference checkpoint survives later reviews preserving exact revealed answer and queue order',async()=>{
 const url='?tasting=1&tastingStage=Additional+references';
 const payload73={...payload,entries:payload.entries.filter(x=>!added236.has(x.id)&&!added238.has(x.id)&&!added244.has(x.id)&&!added253.has(x.id)&&!added263.has(x.id)&&!added267.has(x.id)&&!added268.has(x.id)&&!added272.has(x.id)&&!added276.has(x.id))};
 const fetch73=async path=>new Response(path==='./data/drinks.json'?JSON.stringify(payload73):readFileSync(new URL(path,root),'utf8'));
 const old=await mount(url,{fetch:fetch73});let saved,answer;
 try{
  old.click(start);old.click(reveal);answer=old.$('#studyAnswer').textContent;old.click(pause);
  saved=JSON.parse(old.win.sessionStorage.getItem(key));assert.equal(saved.rounds.reference.referenceCatalogIds.length,73);assert.equal(saved.rounds.reference.remaining.length,63);
 }finally{old.close();}
 const ui=await mount(url,{sessionStorage:{[key]:JSON.stringify(saved)}});
 try{
  assert.match(ui.$(start).textContent,/Resume additional references/);
  const n=JSON.parse(ui.win.sessionStorage.getItem(key)).rounds.reference;
  assert.deepEqual(n.cards,saved.rounds.reference.cards);
  assert.deepEqual(n.remaining.slice(0,63),saved.rounds.reference.remaining);
  assert.deepEqual(new Set(n.remaining.slice(63)),new Set([...added236,...added238,...added244,...added253,...added263,...added267,...added268,...added272,...added276]));
  assert.equal(n.referenceCatalogIds.length,EXPECTED_REFERENCE_TOTAL);ui.click(start);assert.equal(ui.$('#studyAnswer').textContent,answer);
 }finally{ui.close();}
});

test('a 79-reference checkpoint appends all later reviews without replay or answer changes',async()=>{
 const url='?tasting=1&tastingStage=Additional+references';
 const payload79={...payload,entries:payload.entries.filter(x=>!added238.has(x.id)&&!added244.has(x.id)&&!added253.has(x.id)&&!added263.has(x.id)&&!added267.has(x.id)&&!added268.has(x.id)&&!added272.has(x.id)&&!added276.has(x.id))};
 const fetch79=async path=>new Response(path==='./data/drinks.json'?JSON.stringify(payload79):readFileSync(new URL(path,root),'utf8'));
 const old=await mount(url,{fetch:fetch79});let saved,answer;
 try{
  old.click(start);old.click(reveal);answer=old.$('#studyAnswer').textContent;old.click(pause);
  saved=JSON.parse(old.win.sessionStorage.getItem(key));assert.equal(saved.rounds.reference.referenceCatalogIds.length,79);assert.equal(saved.rounds.reference.remaining.length,69);
 }finally{old.close();}
 const ui=await mount(url,{sessionStorage:{[key]:JSON.stringify(saved)}});
 try{
  assert.match(ui.$(start).textContent,/Resume additional references/);
  const n=JSON.parse(ui.win.sessionStorage.getItem(key)).rounds.reference;
  assert.deepEqual(n.cards,saved.rounds.reference.cards);
  assert.deepEqual(n.remaining.slice(0,69),saved.rounds.reference.remaining);
  assert.deepEqual(new Set(n.remaining.slice(69)),new Set([...added238,...added244,...added253,...added263,...added267,...added268,...added272,...added276]));
  assert.equal(n.referenceCatalogIds.length,EXPECTED_REFERENCE_TOTAL);ui.click(start);assert.equal(ui.$('#studyAnswer').textContent,answer);
 }finally{ui.close();}
});
test('a legacy checkpoint with an invalid historical evidence fingerprint is not silently migrated',async()=>{
 const url='?tasting=1&tastingStage=Additional+references';
 const old=await oldCheckpoint(url,{stripMeta:true});
 old.saved.rounds.reference.key=old.saved.rounds.reference.key.replace(/^reference:[^:]+:/,'reference:00000000:');
 const serialized=JSON.stringify(old.saved);
 const ui=await mount(url,{sessionStorage:{[key]:serialized}});
 try{
  assert.doesNotMatch(ui.$(start).textContent,/Resume additional references/);
  assert.equal(ui.win.sessionStorage.getItem(key),serialized);
 }finally{ui.close();}
});

test('85-reference checkpoint queues exact later additions, keeping the revealed answer',async()=>{
 const url='?tasting=1&tastingStage=Additional+references';
 const payload85={...payload,entries:payload.entries.filter(x=>!added244.has(x.id)&&!added253.has(x.id)&&!added263.has(x.id)&&!added267.has(x.id)&&!added268.has(x.id)&&!added272.has(x.id)&&!added276.has(x.id))};
 const old=await mount(url,{fetch:async path=>new Response(path==='./data/drinks.json'?JSON.stringify(payload85):readFileSync(new URL(path,root),'utf8'))});let saved,answer;
 try{
  old.click(start);old.click(reveal);answer=old.$('#studyAnswer').textContent;old.click(pause);
  saved=JSON.parse(old.win.sessionStorage.getItem(key));assert.equal(saved.rounds.reference.referenceCatalogIds.length,85);assert.equal(saved.rounds.reference.remaining.length,75);
 }finally{old.close();}
 const ui=await mount(url,{sessionStorage:{[key]:JSON.stringify(saved)}});
 try{
  assert.match(ui.$(start).textContent,/Resume additional references/);
  const n=JSON.parse(ui.win.sessionStorage.getItem(key)).rounds.reference;
  assert.deepEqual(n.cards,saved.rounds.reference.cards);
  assert.deepEqual(n.remaining.slice(0,75),saved.rounds.reference.remaining);
  assert.deepEqual(new Set(n.remaining.slice(75)),new Set([...added244,...added253,...added263,...added267,...added268,...added272,...added276]));
  assert.equal(n.referenceCatalogIds.length,EXPECTED_REFERENCE_TOTAL);ui.click(start);assert.equal(ui.$('#studyAnswer').textContent,answer);
 }finally{ui.close();}
});


test('90-reference checkpoint appends exact later additions and retains the revealed answer',async()=>{
 const url='?tasting=1&tastingStage=Additional+references';
 const payload90={...payload,entries:payload.entries.filter(x=>!added253.has(x.id)&&!added263.has(x.id)&&!added267.has(x.id)&&!added268.has(x.id)&&!added272.has(x.id)&&!added276.has(x.id))};
 const old=await mount(url,{fetch:async path=>new Response(path==='./data/drinks.json'?JSON.stringify(payload90):readFileSync(new URL(path,root),'utf8'))});let saved,answer;
 try{
  old.click(start);old.click(reveal);answer=old.$('#studyAnswer').textContent;old.click(pause);
  saved=JSON.parse(old.win.sessionStorage.getItem(key));assert.equal(saved.rounds.reference.referenceCatalogIds.length,90);assert.equal(saved.rounds.reference.remaining.length,80);
 }finally{old.close();}
 const ui=await mount(url,{sessionStorage:{[key]:JSON.stringify(saved)}});
 try{
  assert.match(ui.$(start).textContent,/Resume additional references/);
  const n=JSON.parse(ui.win.sessionStorage.getItem(key)).rounds.reference;
  assert.deepEqual(n.cards,saved.rounds.reference.cards);
  assert.deepEqual(n.remaining.slice(0,80),saved.rounds.reference.remaining);
  assert.deepEqual(new Set(n.remaining.slice(80)),new Set([...added253,...added263,...added267,...added268,...added272,...added276]));
  assert.equal(n.referenceCatalogIds.length,EXPECTED_REFERENCE_TOTAL);ui.click(start);assert.equal(ui.$('#studyAnswer').textContent,answer);
 }finally{ui.close();}
});

test('95-reference checkpoint appends exact later reviews without replay or answer changes',async()=>{
 const url='?tasting=1&tastingStage=Additional+references';
 const payload95={...payload,entries:payload.entries.filter(x=>!added263.has(x.id)&&!added267.has(x.id)&&!added268.has(x.id)&&!added272.has(x.id)&&!added276.has(x.id))};
 const old=await mount(url,{fetch:async path=>new Response(path==='./data/drinks.json'?JSON.stringify(payload95):readFileSync(new URL(path,root),'utf8'))});let saved,answer;
 try{
  old.click(start);old.click(reveal);answer=old.$('#studyAnswer').textContent;old.click(pause);
  saved=JSON.parse(old.win.sessionStorage.getItem(key));assert.equal(saved.rounds.reference.referenceCatalogIds.length,95);assert.equal(saved.rounds.reference.remaining.length,85);
 }finally{old.close();}
 const ui=await mount(url,{sessionStorage:{[key]:JSON.stringify(saved)}});
 try{
  assert.match(ui.$(start).textContent,/Resume additional references/);
  const n=JSON.parse(ui.win.sessionStorage.getItem(key)).rounds.reference;
  assert.deepEqual(n.cards,saved.rounds.reference.cards);
  assert.deepEqual(n.remaining.slice(0,85),saved.rounds.reference.remaining);
  assert.deepEqual(new Set(n.remaining.slice(85)),new Set([...added263,...added267,...added268,...added272,...added276]));
  assert.equal(n.referenceCatalogIds.length,EXPECTED_REFERENCE_TOTAL);ui.click(start);assert.equal(ui.$('#studyAnswer').textContent,answer);
 }finally{ui.close();}
});

test('100-reference checkpoint appends exact later reviews without replay or answer changes',async()=>{
 const url='?tasting=1&tastingStage=Additional+references';
 const payload100={...payload,entries:payload.entries.filter(x=>!added267.has(x.id)&&!added268.has(x.id)&&!added272.has(x.id)&&!added276.has(x.id))};
 const old=await mount(url,{fetch:async path=>new Response(path==='./data/drinks.json'?JSON.stringify(payload100):readFileSync(new URL(path,root),'utf8'))});let saved,answer;
 try{
  old.click(start);old.click(reveal);answer=old.$('#studyAnswer').textContent;old.click(pause);
  saved=JSON.parse(old.win.sessionStorage.getItem(key));assert.equal(saved.rounds.reference.referenceCatalogIds.length,100);assert.equal(saved.rounds.reference.remaining.length,90);
 }finally{old.close();}
 const ui=await mount(url,{sessionStorage:{[key]:JSON.stringify(saved)}});
 try{
  assert.match(ui.$(start).textContent,/Resume additional references/);
  const n=JSON.parse(ui.win.sessionStorage.getItem(key)).rounds.reference;
  assert.deepEqual(n.cards,saved.rounds.reference.cards);
  assert.deepEqual(n.remaining.slice(0,90),saved.rounds.reference.remaining);
  assert.deepEqual(new Set(n.remaining.slice(90)),new Set([...added267,...added268,...added272,...added276]));
  assert.equal(n.referenceCatalogIds.length,EXPECTED_REFERENCE_TOTAL);ui.click(start);assert.equal(ui.$('#studyAnswer').textContent,answer);
 }finally{ui.close();}
});

test('105-reference checkpoint appends exact later reviews without replay or answer changes',async()=>{
 const url='?tasting=1&tastingStage=Additional+references';
 const payload105={...payload,entries:payload.entries.filter(x=>!added268.has(x.id)&&!added272.has(x.id)&&!added276.has(x.id))};
 const old=await mount(url,{fetch:async path=>new Response(path==='./data/drinks.json'?JSON.stringify(payload105):readFileSync(new URL(path,root),'utf8'))});let saved,answer;
 try{
  old.click(start);old.click(reveal);answer=old.$('#studyAnswer').textContent;old.click(pause);
  saved=JSON.parse(old.win.sessionStorage.getItem(key));assert.equal(saved.rounds.reference.referenceCatalogIds.length,105);assert.equal(saved.rounds.reference.remaining.length,95);
 }finally{old.close();}
 const ui=await mount(url,{sessionStorage:{[key]:JSON.stringify(saved)}});
 try{
  assert.match(ui.$(start).textContent,/Resume additional references/);
  const n=JSON.parse(ui.win.sessionStorage.getItem(key)).rounds.reference;
  assert.deepEqual(n.cards,saved.rounds.reference.cards);
  assert.deepEqual(n.remaining.slice(0,95),saved.rounds.reference.remaining);
  assert.deepEqual(new Set(n.remaining.slice(95)),new Set([...added268,...added272,...added276]));
  assert.equal(n.referenceCatalogIds.length,EXPECTED_REFERENCE_TOTAL);ui.click(start);assert.equal(ui.$('#studyAnswer').textContent,answer);
 }finally{ui.close();}
});

test('110-reference checkpoint appends exact later reviews without replay or answer changes',async()=>{
 const url='?tasting=1&tastingStage=Additional+references';
 const payload110={...payload,entries:payload.entries.filter(x=>!added272.has(x.id)&&!added276.has(x.id))};
 const old=await mount(url,{fetch:async path=>new Response(path==='./data/drinks.json'?JSON.stringify(payload110):readFileSync(new URL(path,root),'utf8'))});let saved,answer;
 try{
  old.click(start);old.click(reveal);answer=old.$('#studyAnswer').textContent;old.click(pause);
  saved=JSON.parse(old.win.sessionStorage.getItem(key));assert.equal(saved.rounds.reference.referenceCatalogIds.length,110);assert.equal(saved.rounds.reference.remaining.length,100);
 }finally{old.close();}
 const ui=await mount(url,{sessionStorage:{[key]:JSON.stringify(saved)}});
 try{
  assert.match(ui.$(start).textContent,/Resume additional references/);
  const n=JSON.parse(ui.win.sessionStorage.getItem(key)).rounds.reference;
  assert.deepEqual(n.cards,saved.rounds.reference.cards);
  assert.deepEqual(n.remaining.slice(0,100),saved.rounds.reference.remaining);
  assert.deepEqual(new Set(n.remaining.slice(100)),new Set([...added272,...added276]));
  assert.equal(n.referenceCatalogIds.length,EXPECTED_REFERENCE_TOTAL);ui.click(start);assert.equal(ui.$('#studyAnswer').textContent,answer);
 }finally{ui.close();}
});

test('115-reference checkpoint appends exact later reviews without replay or answer changes',async()=>{
 const url='?tasting=1&tastingStage=Additional+references';
 const payload115={...payload,entries:payload.entries.filter(x=>!added276.has(x.id))};
 const old=await mount(url,{fetch:async path=>new Response(path==='./data/drinks.json'?JSON.stringify(payload115):readFileSync(new URL(path,root),'utf8'))});let saved,answer;
 try{
  old.click(start);old.click(reveal);answer=old.$('#studyAnswer').textContent;old.click(pause);
  saved=JSON.parse(old.win.sessionStorage.getItem(key));assert.equal(saved.rounds.reference.referenceCatalogIds.length,115);assert.equal(saved.rounds.reference.remaining.length,105);
 }finally{old.close();}
 const ui=await mount(url,{sessionStorage:{[key]:JSON.stringify(saved)}});
 try{
  assert.match(ui.$(start).textContent,/Resume additional references/);
  const n=JSON.parse(ui.win.sessionStorage.getItem(key)).rounds.reference;
  assert.deepEqual(n.cards,saved.rounds.reference.cards);
  assert.deepEqual(n.remaining.slice(0,105),saved.rounds.reference.remaining);
  assert.deepEqual(new Set(n.remaining.slice(105)),added276);
  assert.equal(n.referenceCatalogIds.length,EXPECTED_REFERENCE_TOTAL);ui.click(start);assert.equal(ui.$('#studyAnswer').textContent,answer);
 }finally{ui.close();}
});
