import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
async function copied(u,action){let t='';Object.defineProperty(u.win.navigator,'clipboard',{configurable:true,value:{writeText:async v=>t=v}});u.click('[data-action="'+action+'"]');await until(()=>!!t);return t;}
test('ordinary service reference copy includes exact vintage evidence with source, not private context or venue numeric strength',async()=>{
 const u=await mount('?drink=chalk-hill&q=synthetic%20private%20query');try{
  const t=await copied(u,'copy-service-brief');assert.match(t,/Strength: Check bottle vintage/);assert.match(t,/Documented producer vintage reference: 2024 Sonoma Coast Chardonnay.*14\.5% ABV.*not the current venue bottle/i);assert.match(t,/Wine strength source: https:\/\/www\.chalkhill\.com/);assert.doesNotMatch(t,/synthetic private query|[?&]q=|29 proof/);
 }finally{u.close();}
});
test('comparison service copy retains each scoped wine value and conflicting listing with no numeric ranking',async()=>{
 const u=await mount('?drink=perrier-jouet&compare=opera-prima');try{
  await until(()=>u.$('#compareStrengthReference'));const t=await copied(u,'copy-comparison-reference');assert.match(t,/not a verified venue comparison or ranking/i);assert.match(t,/Non-vintage review listing: NV.*October 1, 2024 issue.*12\.5% ABV.*not the current venue bottle/i);assert.match(t,/Other wine strength listing: US 750 mL product listing.*12% ABV.*not the current venue bottle/i);assert.match(t,/Producer cuvée specification: Brut sparkling.*11% ABV.*not the current venue bottle/i);assert.doesNotMatch(t,/24 proof|25 proof|22 proof|ABV percentage points/);
 }finally{u.close();}
});
test('exact proof-directed copy omits separate wine ABV values, while the generic label checklist remains available',async()=>{
 const u=await mount('?q='+encodeURIComponent('Proof of Chalk Hill Chardonnay'));try{u.click('#drinkQuestionJump');await until(()=>u.win.document.activeElement.id==='profileServiceStrength');let s=await copied(u,'copy-service-brief');assert.doesNotMatch(s,/14\.5% ABV|29 proof|Wine strength source:/);s=await copied(u,'copy-profile-label-checklist');assert.match(s,/2024 Sonoma Coast Chardonnay.*14\.5% ABV/);}finally{u.close();}
 const v=await mount('?q='+encodeURIComponent('Which has higher proof Proverb Chardonnay California or Chalk Hill Chardonnay?'));try{v.click('#drinkQuestionJump');await until(()=>v.win.document.activeElement.id==='compareStrengthHeading');const s=await copied(v,'copy-comparison-reference');assert.doesNotMatch(s,/13% ABV|14\.5% ABV|26 proof|29 proof|Wine strength source:/);}finally{v.close();}
});
