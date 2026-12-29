import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {getVintageStrengthReference} from '../js/provenance.js';
import {mount,until} from './app-fixture.mjs';
const d=JSON.parse(readFileSync(new URL('../data/drinks.json',import.meta.url),'utf8')).entries;
test('four further dated wine strength references retain distributor, bottling format and appellation limits',()=>{
 const cases=[['whispering-angel',2024,13,'distributor',/2024.*Côtes de Provence/i],['wither-hills',2025,13,'independent review',/2025.*Marlborough.*review sample/i],['santa-margherita',2024,12.5,'independent review',/2024.*Valdadige.*1\.5 L.*listing/i],['josh-cellars',2022,14,'independent review',/2022.*Lodi.*review sample/i]];
 for(const [id,year,abv,authority,scope] of cases){const e=d.find(x=>x.id===id),r=getVintageStrengthReference(e);assert.ok(r,id);assert.deepEqual([r.vintage,r.abv,r.authority],[year,abv,authority]);assert.match(r.scopeLabel,scope);assert.match(r.supports,/not.*venue/i);assert.equal(e.strength.abv,undefined);assert.equal(e.strength.proof,undefined);}
});
test('Canadian large-format product listing does not state that the reviewed or venue bottle was a magnum',async()=>{
 const u=await mount('?q='+encodeURIComponent('ABV of Santa Margherita Pinot Grigio'));
 try{assert.match(u.$('#drinkQuestionJump').textContent,/2024.*Valdadige.*1\.5 L.*listing.*12\.5% ABV.*check bottle/i);u.click('#drinkQuestionJump');await until(()=>u.win.document.activeElement.id==='profileServiceStrength');u.click('[data-action="service-strength-source-jump"]');assert.match(u.$('#profileProductStrengthEvidence').textContent,/sample format.*not stated.*not.*venue/i);}finally{u.close();}
});
