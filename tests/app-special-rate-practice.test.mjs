import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const start='[data-action="study-start-price"]',answer='#studyAnswer',question='#studyQuestion',panel='#studyPanel';
const reveal='[data-action="study-reveal"]',exit='[data-action="study-exit"]',next='[data-action="study-next"]',key='voodoo:study-session:v1';
const rounds=ui=>JSON.parse(ui.win.sessionStorage.getItem(key)||'{"rounds":{}}').rounds;
const query=(ui,value)=>{const n=ui.$('#searchInput');n.value=value;n.dispatchEvent(new ui.win.Event('input',{bubbles:true}));};
const snapshot=ui=>({[key]:ui.win.sessionStorage.getItem(key)});
const special='?family=Cocktail&menuSection=happy-hour';
test('eight exact Happy Hour cocktails recall category-specific rates and the bar-only published hours, without giving clues',async()=>{
 const ui=await mount(special);
 try{
  assert.match(ui.$(start).textContent,/Study published special rates \(8\)/);assert.equal(ui.$(start).hidden,false);
  ui.$('#beverageHappyHourRates').open=true;
  ui.click(start);
  assert.equal(ui.$('#drinkProgramPriceScope').hidden,true);
  assert.equal(ui.$('#beverageHappyHourRates').hidden,true);
  assert.equal(ui.$('#beverageHappyHourRates').open,true);
  assert.doesNotMatch(ui.$('#stageSummary').textContent,/bar only|open–7/i);
  assert.equal(ui.$('#menuSectionScope').hidden,true);
  assert.doesNotMatch(ui.$('#menuSectionSelect').getAttribute('aria-describedby')||'',/menuSectionScope/);
  const seen=new Set(),rates={};
  for(let i=0;i<8;i++){
   assert.equal(ui.$(answer),null);const q=ui.$(question).textContent;assert.ok(!seen.has(q));seen.add(q);
   ui.click(reveal);const a=ui.$(answer).textContent;
   const matched=a.match(/\$[89]\.50 each/);assert.ok(matched,q);rates[matched[0]]=(rates[matched[0]]||0)+1;
   assert.match(a,/bar only/i);assert.match(a,/Mon–Fri open–7 PM/);assert.match(a,/Mon–Thu 10 PM–close/);
   assert.match(a,/2026-12-26.*confirm current/i);assert.equal(ui.$(answer+' a').getAttribute('href'),'https://voodoobayou.com/menu/');
   if(i===0){ui.click(exit);assert.equal(ui.$('#beverageHappyHourRates').hidden,false);assert.equal(ui.$('#beverageHappyHourRates').open,true);assert.equal(ui.$('#menuSectionScope').hidden,false);assert.match(ui.$('#menuSectionSelect').getAttribute('aria-describedby')||'',/menuSectionScope/);assert.match(ui.$('#stageSummary').textContent,/bar only/i);assert.equal(ui.$('#drinkProgramPriceScope').hidden,false);assert.match(ui.$(start).textContent,/Resume published special rates/);ui.click(start);assert.ok(ui.$(answer));}
   ui.click(next);
  }
  assert.deepEqual(rates,{'$8.50 each':5,'$9.50 each':3});assert.match(ui.$(question).textContent,/Round complete/);
 }finally{ui.close();}
});
test('Bourbon Bash exact named cocktail has only its $5 dine-in special, never a group bourbon rate',async()=>{
 const ui=await mount('?family=Cocktail&menuSection=bourbon-bash-monday');
 try{assert.match(ui.$(start).textContent,/Study published special rates \(1\)/);ui.click(start);assert.equal(ui.$(question).textContent,'Black Magic Lemonade');ui.click(reveal);const t=ui.$(answer).textContent;
 assert.match(t,/\$5(?!\.\d)/);assert.match(t,/dine-in only/i);assert.match(t,/Monday/i);assert.doesNotMatch(t,/\$8\.50|\$13\.99|half off|50%|bar only/i);assert.match(t,/2026-12-26/);
 }finally{ui.close();}
});
test('Monday wine roster is the exact eleven marked bottles, not other wines or a made-up price',async()=>{
 const ui=await mount('?family=Wine&menuSection=monday-wines');
 try{assert.match(ui.$(start).textContent,/Study published special rates \(11\)/);ui.click(start);assert.equal(ui.$('#menuSectionScope').hidden,true);assert.doesNotMatch(ui.$('#stageSummary').textContent,/50% off/);
 const round=rounds(ui)['price:section:monday-wines'];assert.deepEqual([...round.cards,...round.remaining].sort(),['barone-fini','beeker','boneshaker','fleurs-de-prairie','meiomi','moet-chandon','opera-prima','proverb','sterling-vintners','thomas-schmitt','wither-hills']);
 ui.click(reveal);const t=ui.$(answer).textContent;assert.match(t,/50% off selected bottles/i);assert.match(t,/every Monday/i);assert.match(t,/2026-12-26/);assert.match(t,/confirm current.*eligibility/i);assert.doesNotMatch(t,/\$|per glass/i);
 }finally{ui.close();}
 for(const route of ['?family=Wine','?family=Whiskey','?family=Spirit','?family=Wine&menuSection=monday-wines&q=Darioush','']){
  const x=await mount(route);try{assert.equal(x.$(start).hidden,true,route);assert.equal(x.$(start).disabled,true,route);}
  finally{x.close();}
 }
});
test('regular and special price checkpoints for same drink are independent, exact, source-guarded',async()=>{
 const regular='?family=Cocktail&menuSection=cocktails&q=Black%20Magic%20Lemonade';
 const hh=special+'&q=Black%20Magic%20Lemonade';let ui=await mount(regular),saved;
 try{ui.click(start);ui.click(reveal);assert.match(ui.$(answer).textContent,/\$13\.99/);ui.click(exit);saved=snapshot(ui);}
 finally{ui.close();}
 ui=await mount(hh,{sessionStorage:saved});try{ui.click(start);ui.click(reveal);assert.match(ui.$(answer).textContent,/\$8\.50 each/);ui.click(exit);assert.ok(rounds(ui)['price:section:cocktails']);assert.ok(rounds(ui)['price:section:happy-hour']);saved=snapshot(ui);}
 finally{ui.close();}
 ui=await mount(regular,{sessionStorage:saved});try{assert.match(ui.$(start).textContent,/Resume published prices/);ui.click(start);assert.match(ui.$(answer).textContent,/\$13\.99/);}
 finally{ui.close();}
 const stored=JSON.parse(saved[key]);stored.rounds['price:section:happy-hour'].sourceFingerprint='changed';
 ui=await mount(hh,{sessionStorage:{[key]:JSON.stringify(stored)}});try{assert.match(ui.$(start).textContent,/Study published special rates/);assert.ok(rounds(ui)['price:section:cocktails']);assert.equal(rounds(ui)['price:section:happy-hour'],undefined);assert.match(ui.$('#studyRecoveryNotice').textContent,/price.*source changed/i);}
 finally{ui.close();}
});
test('special practice rejects stale query action and resumes only the original exact roster',async()=>{
 const ui=await mount(special+'&q=Black%20Magic%20Lemonade');try{ui.click(start);ui.click(reveal);ui.click(exit);
 const stale=ui.$(start);query(ui,'no-such-drink-426');assert.equal(stale.hidden,true);stale.dispatchEvent(new ui.win.MouseEvent('click',{bubbles:true}));assert.equal(ui.$(panel).hidden,true);
 await until(()=>ui.$('#resultCount').textContent==='0 profiles');assert.equal(ui.$(start).hidden,true);
 query(ui,'Black Magic Lemonade');await until(()=>/Resume published special rates/.test(ui.$(start).textContent));ui.click(start);assert.match(ui.$(answer).textContent,/\$8\.50 each/);assert.equal(ui.win.localStorage.length,0);
 }finally{ui.close();}
});
test('Brunch compact answer uses short heading and unindented rate rows without dropping source or units',async()=>{
 const ui=await mount('?family=Cocktail&menuSection=brunch&q=Endless%20Bloody%20Mary');
 try{ui.click(start);ui.click(reveal);assert.equal(ui.$(answer+' h4').textContent,'Published rates');assert.ok(ui.$('.study-price-rows'));assert.equal(ui.$(answer+' .study-price-row').querySelector('strong').textContent,'$18 per person');
 const a=ui.$(answer).textContent;assert.match(a,/\$17\.99 \(unit not restated\)/);assert.match(a,/2-hour limit/);assert.match(a,/Dine-in only/);assert.match(a,/duration not restated/i);assert.match(a,/2026-12-26.*confirm current/i);
 }finally{ui.close();}
});
