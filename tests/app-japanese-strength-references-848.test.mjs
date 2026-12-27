import test from 'node:test';import assert from 'node:assert/strict';import{mount,until,root}from'./app-fixture.mjs';import{readFileSync}from'node:fs';import{getProductStrengthReference}from'../js/provenance.js';
const entries=JSON.parse(readFileSync(new URL('data/drinks.json',root))).entries;
const expected=[['nikka-coffey-grain-whisky',45,'coffey-grain-malt'],['nikka-yoichi-single-malt',45,'yoichi_miyagikyo/products'],['nikka-miyagikyo-single-malt',45,'yoichi_miyagikyo/products'],['nikka-taketsuru-pure-malt',43,'awards/wwa/2023'],['hakushu-12-year',43,'whisky/hakushu'],['hibiki-21-year',43,'hibiki-21-years-old'],['suntory-toki',43,'introduction-suntory-whisky-toki']];
test('seven exact Japanese product strengths retain ABV-only scope and historical or market context',()=>{
 for(const [id,abv,url] of expected){const e=entries.find(x=>x.id===id),ref=getProductStrengthReference(e);assert.ok(ref,id);assert.equal(ref.abv,abv);assert.equal(ref.proof,e.strength.proof);assert.equal(ref.numericScope,'abv-only');assert.equal(ref.accessed,'2026-12-27');assert.match(ref.url,new RegExp(url));assert.match(ref.supports,/proof.*recorded/i);assert.equal(getProductStrengthReference({...e,name:e.name+' different edition'}),null);}
 assert.equal(getProductStrengthReference(entries.find(x=>x.id==='hibiki-17-year')).numericScope,'abv-only');assert.equal(getProductStrengthReference(entries.find(x=>x.id==='ichiros-malt-grain-world-blended-whisky')),null);
 assert.match(getProductStrengthReference(entries.find(x=>x.id==='nikka-taketsuru-pure-malt')).supports,/2023/);
 assert.match(getProductStrengthReference(entries.find(x=>x.id==='hakushu-12-year')).supports,/Japan.*700 mL/);
 assert.match(getProductStrengthReference(entries.find(x=>x.id==='suntory-toki')).supports,/2016.*U\.S\./);
});
test('matched Japanese reference practice and profile identify ABV-only source without converting to verified venue proof',async()=>{
 const ui=await mount('?strength=reference-source-matched&q=Suntory+Toki');
 try{ui.click('[data-action="study-start-strength"]');ui.click('[data-action="study-reveal"]');assert.match(ui.$('#studyAnswer').textContent,/43% ABV.*86 proof/s);assert.match(ui.$('#studyAnswer').textContent,/2016.*U\.S\./);assert.match(ui.$('#studyAnswer').textContent,/proof.*recorded/i);assert.match(ui.$('#studyAnswer').textContent,/not verified venue strength/);ui.click('[data-action="study-open-profile"]');await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='false');ui.click('[data-action="profile-strength-source-jump"]');assert.match(ui.$('#profileProductStrengthEvidence').textContent,/2016.*U\.S\./);}
 finally{ui.close();}
});
