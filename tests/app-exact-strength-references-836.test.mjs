import test from 'node:test';import assert from 'node:assert/strict';import {mount,until,root} from './app-fixture.mjs';import {readFileSync} from 'node:fs';import * as provenance from '../js/provenance.js';
const rows=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries;
const cases=[['buffalo-trace-bourbon',45,90,'buffalotracedistillery.com'],['makers-mark',45,90,'makersmark.com'],['titos-handmade-vodka',40,80,'titosvodka.com'],['old-forester-1910-old-fine-whisky',46.5,93,'oldforester.com'],['old-forester-1897-bottled-in-bond',50,100,'oldforester.com']];
test('five independent strength checks require exact identity and numbers without rewriting older tasting sources',()=>{
 assert.equal(typeof provenance.getProductStrengthReference,'function');
 for(const [id,abv,proof,host] of cases){const entry=rows.find(e=>e.id===id),ref=provenance.getProductStrengthReference(entry);assert.ok(ref,id);assert.equal(ref.abv,abv);assert.equal(ref.proof,proof);assert.equal(ref.accessed,'2026-12-27');assert.ok(ref.url.includes(host));assert.equal(entry.research.flavorCheck.checkedAt,'2026-12-23');assert.notEqual(ref.accessed,entry.research.flavorCheck.checkedAt);for(const change of [{name:entry.name+' Cask Strength'},{family:'Wine'},{strength:{...entry.strength,abv:abv+1}},{strength:{...entry.strength,proof:proof+2}},{duplicateOf:'another'}])assert.equal(provenance.getProductStrengthReference({...entry,...change}),null);}
 assert.equal(provenance.getProductStrengthReference(rows.find(e=>e.id==='old-forester-1870-original-batch')),null);
});
test('exact producer strength source is discoverable separately in profile and study without claiming a venue pour',async()=>{
 const ui=await mount('?strength=reference&q=Old+Forester+1910+Old+Fine+Whisky');try{
  ui.click('[data-action="study-start-strength"]');ui.click('[data-action="study-reveal"]');const answer=ui.$('#studyAnswer');assert.match(answer.textContent,/46\.5% ABV.*93 proof/s);assert.match(answer.textContent,/not verified venue strength/);assert.doesNotMatch(answer.textContent,/100 proof/);assert.ok(answer.querySelector('a[href*="old-forester-1910-old-fine-whisky"]'));assert.match(answer.textContent,/2026-12-27/);
  ui.click('[data-action="study-open-profile"]');await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='false');const section=ui.$('#profileProductStrengthEvidence');assert.ok(section);assert.match(section.textContent,/93 proof/);assert.match(section.textContent,/2026-12-27/);assert.match(section.textContent,/not venue/i);assert.ok(section.querySelector('a[href*="old-forester-1910-old-fine-whisky"]'));assert.match(ui.$('#latestEvidence').textContent,/2026-12-23/);assert.equal(ui.$('#profileService').querySelector('#profileProductStrengthEvidence'),null);
  ui.click('[data-action="close-profile"]');await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');assert.match(ui.$('#studyAnswer').textContent,/93 proof/);
 }finally{ui.close();}
});
