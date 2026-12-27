import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validateFood} from '../js/data.js';
import * as cat from '../js/catalog.js';
const food=validateFood(JSON.parse(readFileSync(new URL('../data/food.json',import.meta.url),'utf8')));
const get=id=>structuredClone(food.find(d=>d.id===id));
const change=(d,label,mutate)=>{const note=d.serviceEvidence.find(n=>n.label===label);mutate(note);return d;};
const hh='program:happy-hour',bites='program:happy-hour-bar-bites',tue='program:fat-tuesdays',wed='program:wild-oyster-wednesday',thu='program:prime-rib-thursday',combo='program:you-pick-2';
test('updated same-URL note invalidates only the corresponding dated rate',()=>{
 const burger=change(get('burger'),'Happy Hour bar bites',n=>{n.checkedAt='2026-12-27';n.detail='Synthetic revision: portion and price no longer stated.';});
 assert.ok(cat.dishServiceMatches(burger,bites));assert.equal(cat.getPublishedDishHappyHourRate(burger,hh),null);assert.equal(cat.getPublishedDishLookupRate(burger,'Happy Hour Voodoo Smash Burger',''),null);assert.ok(cat.getPublishedRegularDishRate(burger,'Lunch'));
 const wings=change(get('wings'),'Fat Tuesday wings special',n=>{n.checkedAt='2026-12-27';n.detail='Synthetic revised wing terms.';});
 assert.equal(cat.getPublishedDishDailyRate(wings,tue),null);assert.ok(cat.getPublishedDishHappyHourRate(wings,hh));assert.ok(cat.getPublishedLunchComboScope(wings,'',combo));assert.ok(cat.dishServiceMatches(wings,tue));
 const prime=change(get('thursday-prime-rib'),'Thursday special · October 12, 2026 PDF',n=>{n.checkedAt='2026-12-27';});
 assert.equal(cat.getPublishedDishDailyRate(prime,thu),null);assert.ok(cat.dishServiceMatches(prime,thu));
});
test('ambiguous or undated exact rate notes never revive old prices',()=>{
 const oysters=get('raw-oysters'),note=oysters.serviceEvidence.find(n=>n.label==='Wednesday oyster special');oysters.serviceEvidence.push({...note,checkedAt:'2026-12-27'});
 assert.equal(cat.getPublishedDishDailyRate(oysters,wed),null);assert.ok(cat.getPublishedDishHappyHourRate(oysters,hh));
 for(const patch of [{checkedAt:''},{detail:' '}]){const d=change(get('raw-oysters'),'Wednesday oyster special',n=>Object.assign(n,patch));assert.equal(cat.getPublishedDishDailyRate(d,wed),null);}
});
test('standard combo price requires an audited exact single choice note',()=>{
 const gumbo=get('gumbo');assert.ok(cat.getPublishedLunchComboScope(gumbo,'',combo));
 const newer=change(get('gumbo'),'You Pick 2 lunch special',n=>{n.checkedAt='2026-12-27';n.detail='Synthetic new choice note; group and price not restated.';});
 assert.equal(cat.getPublishedLunchComboScope(newer,'',combo),null);assert.equal(cat.getPublishedLunchComboScope(newer,'You Pick 2',''),null);assert.ok(cat.dishServiceMatches(newer,combo));
 const unknown={...gumbo,id:'synthetic-new-choice'};assert.equal(cat.getPublishedLunchComboScope(unknown,'',combo),null);
 const duplicate=get('gumbo');duplicate.serviceEvidence.push({...duplicate.serviceEvidence.find(n=>n.label==='You Pick 2 lunch special')});assert.equal(cat.getPublishedLunchComboScope(duplicate,'',combo),null);
});
