import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until,root} from './app-fixture.mjs';
import {readFileSync} from 'node:fs';
const source=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries;
const entry=source.find(e=>e.id==='san-pellegrino'),pairs=entry.pairings.restaurant;
const route='?drink=san-pellegrino';
const picker='#profilePairingJumpSelect',jump='[data-action="profile-jump-pairing"]',back='[data-action="profile-return-pairing-picker"]';
const group=id=>'[data-pairing-dish="'+id+'"]';
function choose(ui,id){const field=ui.$(picker);field.value=id;field.dispatchEvent(new ui.win.Event('change',{bubbles:true}));}
test('long service overview is compact but every original exact pairing remains directly reachable',async()=>{
 const ui=await mount(route);
 try{
  const svc=ui.$('#profileService .service-pairings'),card=ui.$('#profilePairings');
  assert.match(svc.querySelector('h3').textContent,new RegExp('\\('+pairs.length+'\\)'));
  assert.match(svc.textContent,new RegExp((pairs.length-3)+' more'));
  assert.ok(svc.textContent.length<250,'long source list no longer duplicates the full detailed section');
  const cards=()=>[...card.querySelectorAll('[data-pairing-dish]')];
  assert.deepEqual(cards().map(n=>n.dataset.pairingDish),pairs.map(p=>p.dishId));
  for(const p of pairs)assert.ok(ui.$(group(p.dishId)).textContent.includes(p.reason),p.dishId);
  assert.deepEqual([...ui.$(picker).options].slice(1).map(o=>o.value),[...pairs].sort((a,b)=>a.name.localeCompare(b.name)||a.dishId.localeCompare(b.dishId)).map(p=>p.dishId));
  const href=ui.win.location.href,stored=JSON.stringify(ui.win.localStorage);
  ui.click('[data-action="profile-pairing-picker"]');assert.equal(ui.win.document.activeElement,ui.$(picker));
  assert.ok(ui.$(jump).disabled);choose(ui,'steak-eggs');
  assert.equal(ui.win.document.activeElement,ui.$(picker),'choosing alone does not move focus');
  assert.ok(!ui.$(jump).disabled);ui.click(jump);assert.equal(ui.win.document.activeElement,ui.$(group('steak-eggs')));
  assert.equal(card.querySelectorAll(back+':not([hidden])').length,1);
  assert.equal(ui.$(group('steak-eggs')+' '+back).hidden,false);
  ui.click(group('steak-eggs')+' '+back);assert.equal(ui.win.document.activeElement,ui.$(picker));
  assert.equal(card.querySelectorAll(back+':not([hidden])').length,0);
  assert.equal(ui.$(picker).value,'steak-eggs');assert.equal(ui.win.location.href,href);assert.equal(JSON.stringify(ui.win.localStorage),stored);
 }finally{ui.close();}
});
test('exact active picker destination and return survive reload while mismatched checkpoint cannot jump',async()=>{
 let afterJump,afterReturn,search;
 const ui=await mount(route);try{
  ui.click('[data-action="profile-pairing-picker"]');choose(ui,'steak-eggs');ui.click(jump);
  afterJump=JSON.parse(JSON.stringify(ui.win.history.state));search=ui.win.location.search;
  ui.click(group('steak-eggs')+' '+back);afterReturn=JSON.parse(JSON.stringify(ui.win.history.state));
 }finally{ui.close();}
 for(const [state,selector,active] of [[afterJump,group('steak-eggs'),true],[afterReturn,picker,false]]){
  const next=await mount(search,{initialHistory:state});try{
   await until(()=>next.win.document.activeElement===next.$(selector));assert.equal(next.$(picker).value,'steak-eggs');
   assert.equal(next.$(group('steak-eggs')+' '+back).hidden,!active);
  }finally{next.close();}
 }
 const tamper=structuredClone(afterJump);tamper.voodoo.pairingNavChoice='fake';tamper.voodoo.pairingNavActive='fake';
 const next=await mount(search,{initialHistory:tamper});try{
  assert.equal(next.$(picker).value,'');assert.equal(next.$('#profilePairings').querySelectorAll(back+':not([hidden])').length,0);
 }finally{next.close();}
});
test('ordinary short profiles remain unchanged and a selected dish retains its existing evidence summary',async()=>{
 const short=await mount('?drink=mellow-corn');try{assert.equal(short.$(picker),null);assert.equal(short.$('[data-action="profile-pairing-picker"]'),null);}finally{short.close();}
 const selected=await mount('?drink=san-pellegrino&dish=steak-eggs');
 try{
  assert.match(selected.$('#profileService .service-pairings').textContent,/Selected dish.*Wood-Fired Steak.*Bourbon au jus/is);
  assert.ok(selected.$('.service-primary-pairing-jump'));assert.equal(selected.$('[data-action="profile-pairing-picker"]'),null);
  assert.equal(selected.$('#profilePairings .pairing-group').dataset.pairingDish,'steak-eggs');
  assert.ok(selected.$(picker));const url=selected.win.location.href;
  choose(selected,'ribeye');selected.click(jump);assert.equal(selected.win.document.activeElement,selected.$(group('ribeye')));
  assert.equal(selected.win.location.href,url);assert.equal(selected.$('#dishSelect').value,'steak-eggs');
 }finally{selected.close();}
});
test('recorded pairing picker works with optional food unavailable while unavailable dish actions remain disabled',async()=>{
 const ui=await mount(route,{fetch:async path=>String(path).includes('data/food.json')?new Response('unavailable',{status:503}):new Response(readFileSync(new URL(path,root),'utf8'))});
 try{
  await until(()=>ui.$(picker)&&ui.$('#profilePairings .pairing-explore').disabled);
  const b=ui.$(jump);ui.click('[data-action="profile-pairing-picker"]');choose(ui,'raw-oysters');ui.click(jump);
  assert.equal(ui.win.document.activeElement,ui.$(group('raw-oysters')));
  assert.ok(ui.$(group('raw-oysters')+' .pairing-explore').disabled);
  ui.click(group('raw-oysters')+' '+back);ui.click('.profile-back');await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
  b.click();assert.notEqual(ui.win.document.activeElement,b);
 }finally{ui.close();}
});
test('fast explicit pairing jump is not overwritten by stale initial profile focus during food recovery',async()=>{
 let unavailable=true;
 const ui=await mount(route,{fetch:async path=>String(path).includes('data/food.json')&&unavailable?new Response('unavailable',{status:503}):new Response(readFileSync(new URL(path,root),'utf8'))});
 try{
  await until(()=>ui.$(picker)&&ui.$('#profilePairings .pairing-explore').disabled);
  ui.click('[data-action="profile-pairing-picker"]');choose(ui,'steak-eggs');ui.click(jump);
  const target=ui.$(group('steak-eggs'));assert.equal(ui.win.document.activeElement,target);
  unavailable=false;ui.click('[data-action="retry-food"]');target.focus();
  await until(()=>!ui.$(group('steak-eggs')+' .pairing-explore').disabled);
  assert.equal(ui.win.document.activeElement,target);
  assert.equal(ui.$(group('steak-eggs')+' '+back).hidden,false);
 }finally{ui.close();}
});
