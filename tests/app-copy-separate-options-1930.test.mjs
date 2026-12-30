import test from 'node:test';import assert from 'node:assert/strict';import {mount,until,pause,root} from './app-fixture.mjs';
import {readFileSync} from 'node:fs';
const entries=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries;
const panel='#tablePairingSeparateNonalcoholic',action='#tableSeparateCopy',fallback='#tableSeparateCopyFallback';
const wine='Which wines pair with Raw Oysters and Brick Oven Roasted Chicken?',beer='Which beers under $8 pair with Brick Oven Roasted Chicken and Frenchmen Fried Oysters?';
async function open(u){u.click('#pairingQuestionJump');await until(()=>!u.$(panel).hidden);if(!u.$(panel).open)u.click(panel+' summary');await until(()=>u.$(panel).open);}
function groups(u){return [...u.win.document.querySelectorAll('#tableSeparateOptions section[data-separate-dish]')].map(section=>({dish:section.dataset.separateDish,ids:[...section.querySelectorAll('li[data-separate-drink]')].map(row=>row.dataset.separateDrink)}));}
for(const [q,count] of [[wine,'3 + 5'],[beer,'1 + 2']])test('copy both small complete separate reviewed groups without query or scope changes: '+count,async()=>{
 const u=await mount('?q='+encodeURIComponent(q));try{
  await open(u);assert.ok(u.$(action)&&!u.$(action).hidden&&!u.$(action).disabled);
  assert.match(u.$(action).textContent,new RegExp(count.replace('+','\\+')));
  const expected=groups(u),url=u.win.location.href;let text='';Object.defineProperty(u.win.navigator,'clipboard',{configurable:true,value:{writeText:async v=>{text=v;}}});
  u.click(action);await until(()=>text.length>0);
  assert.match(text,/separate.*reviewed.*options/i);assert.match(text,/no shared reviewed.*evidence gap/is);assert.match(text,/not.*dietary guarantee/i);
  for(const {dish,ids} of expected)for(const id of ids){
   const entry=entries.find(e=>e.id===id),pair=entry.pairings.restaurant.find(p=>p.dishId===dish);
   assert.ok(text.includes(entry.name));assert.ok(text.includes(pair.reason));assert.ok(text.includes(pair.sourceUrl));
  }
  if(q===beer){assert.match(text,/under \$8/i);assert.match(text,/\$7 each.*checked 2026-12-26/is);assert.match(text,/confirm.*price.*unit/i);}
  else assert.match(text,/no price filter applied/i);
  assert.doesNotMatch(text,/\?q=|family=|Which (?:wines|beers)/);assert.equal(u.win.location.href,url);assert.equal(u.$(panel).open,true);
 }finally{u.close();}
});
test('copy explicitly records an empty group; large, unsupported scoped or shared results do not offer incomplete copies',async()=>{
 const u=await mount('?q='+encodeURIComponent('Which wines pair with Raw Oysters and Braised Green Beans?'));try{
 await open(u);assert.ok(u.$(action)&&!u.$(action).hidden);let text='';Object.defineProperty(u.win.navigator,'clipboard',{configurable:true,value:{writeText:async v=>{text=v;}}});u.click(action);await until(()=>text);assert.match(text,/Braised Green Beans \(0\).*no reviewed.*not evidence of absence/is);
 }finally{u.close();}
 for(const q of ['Which bourbons under 100 proof pair with Filet and Brick Oven Roasted Chicken?','Which bourbons have vanilla on the palate and pair with Filet and Brick Oven Roasted Chicken?','Which wines pair with Raw Oysters and Jumbo Lump Crab Cake?']){
  const v=await mount('?q='+encodeURIComponent(q));try{v.click('#pairingQuestionJump');assert.ok(v.$(action).hidden||v.$(panel).hidden,q);}finally{v.close();}
 }
});
test('clipboard denial yields local readonly text, and changing the search invalidates a pending stale response',async()=>{
 const u=await mount('?q='+encodeURIComponent(beer));try{await open(u);Object.defineProperty(u.win.navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw Error('blocked');}}});u.click(action);await until(()=>!u.$(fallback).hidden);const field=u.$(fallback+' textarea');assert.ok(field.readOnly);assert.equal(u.win.document.activeElement,field);assert.match(field.value,/Frenchmen Fried Oysters/);
 let reject;Object.defineProperty(u.win.navigator,'clipboard',{configurable:true,value:{writeText:()=>new Promise((_,r)=>reject=r)}});u.click(action);await until(()=>typeof reject==='function');const input=u.$('#searchInput');input.value='Campari';input.dispatchEvent(new u.win.Event('input',{bubbles:true}));assert.ok(u.$(action).hidden&&u.$(fallback).hidden);reject(Error('blocked'));await pause(30);assert.ok(u.$(fallback).hidden);assert.equal(field.value,'');
 }finally{u.close();}
});

test('large ordinary separate groups and private name fragments never become a complete copy',async()=>{
 const u=await mount('?family=Whiskey&menu=listed&dish=pear');try{
  u.click('#tablePairingJump');const select=u.$('#tablePairingSelect');select.value='roast-chicken';select.dispatchEvent(new u.win.Event('change',{bubbles:true}));await until(()=>!u.$(panel).hidden);if(!u.$(panel).open)u.click(panel+' summary');assert.ok(u.$(action).hidden);
  const field=u.$('#tableSeparateSearch');field.value='Four Ros';field.dispatchEvent(new u.win.Event('input',{bubbles:true}));assert.match(u.$('#tableSeparateSearchCount').textContent,/3 matching/);assert.ok(u.$(action).hidden);assert.ok(u.$(fallback).hidden);
 }finally{u.close();}
});
test('a stale or mismatched rendered group cannot copy a different roster from the one visible',async()=>{
 const u=await mount('?q='+encodeURIComponent(beer));try{await open(u);const first=u.$('#tableSeparateOptions li[data-separate-drink]');assert.ok(first);first.dataset.separateDrink='not-the-visible-drink';let writes=0;Object.defineProperty(u.win.navigator,'clipboard',{configurable:true,value:{writeText:async()=>{writes++;}}});u.click(action);await pause(30);assert.equal(writes,0);
 }finally{u.close();}
});
