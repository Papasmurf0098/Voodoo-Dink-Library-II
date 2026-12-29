import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as p from '../js/provenance.js';
import {mount,until} from './app-fixture.mjs';
const d=JSON.parse(readFileSync(new URL('../data/drinks.json',import.meta.url),'utf8')).entries;
test('two differing published NV strengths preserve both named source scopes, not a recorded bottle or conflict claim',()=>{
 assert.equal(typeof p.getAlternateNonVintageStrengthReference,'function');
 for(const [id,scope,domain] of [['perrier-jouet',/US 750 mL product listing/i,'wecommerce.pernod-ricard.com'],['taittinger',/June 1, 2014 issue/i,'wineenthusiast.com']]){
  const e=d.find(x=>x.id===id),base=p.getNonVintageStrengthReference(e),alt=p.getAlternateNonVintageStrengthReference(e);
  assert.equal(base.abv,12.5);assert.equal(alt.abv,12);assert.match(alt.scopeLabel,scope);assert.ok(alt.url.includes(domain));assert.equal(alt.proof,undefined);assert.equal(p.getAlternateStrengthReference(e),null);assert.equal(e.strength.abv,undefined);
 }
 assert.deepEqual(d.filter(e=>p.getAlternateNonVintageStrengthReference(e)).map(e=>e.id).sort(),['perrier-jouet','taittinger']);
});
test('exact named NV answer does not flatten differing product and dated review values into one venue strength',async()=>{
 const u=await mount('?q='+encodeURIComponent('ABV of Perrier-Jouet Grand Brut Champagne NV'));
 try{
  const text=u.$('#drinkQuestionJump').textContent;assert.match(text,/October 1, 2024 issue.*12\.5% ABV.*review listing only.*US 750 mL product listing.*12% ABV.*check bottle/i);
  u.click('#drinkQuestionJump');await until(()=>u.win.document.activeElement.id==='profileServiceStrength');assert.match(u.$('[data-requested-nonvintage-strength]').textContent,/12\.5% ABV.*12% ABV.*not the current venue bottle/i);
  u.click('[data-action="service-strength-source-jump"]');const source=u.$('[data-nonvintage-strength-reference]');assert.match(source.textContent,/12\.5% ABV.*US 750 mL product listing.*12% ABV.*check the actual cuvée and bottle label/is);
  assert.ok([...source.querySelectorAll('a')].some(a=>a.href.includes('wecommerce.pernod-ricard.com')));
  assert.doesNotMatch(source.textContent,/24 proof|25 proof|venue strength is 12/);
  let copied='';Object.defineProperty(u.win.navigator,'clipboard',{configurable:true,value:{writeText:async t=>copied=t}});u.click('[data-action="copy-profile-label-checklist"]');await until(()=>!!copied);
  assert.match(copied,/Other non-vintage source:.*US 750 mL product listing.*12% ABV.*not the current venue bottle/i);assert.match(copied,/wecommerce\.pernod-ricard\.com/);assert.doesNotMatch(copied,/24 proof|25 proof|Recorded product reference:/);
 }finally{u.close();}
});
