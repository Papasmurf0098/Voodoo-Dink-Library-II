import test from 'node:test';import assert from 'node:assert/strict';import {mount} from './app-fixture.mjs';import{fetchStrengthCatalog}from'./strength-synthetic-fixture.mjs';
const button='[data-action="study-start-strength"]';
test('different documented sample strengths remain browsable but never become recall cards or misleading source links',async()=>{
 for(const [q,abv] of [['Slaughter House American Whiskey','44'],['Siete Leguas Reposado','40'],['Siete Leguas Añejo','40']]){
  const ui=await mount('?strength=reference&q='+encodeURIComponent(q));try{assert.match(ui.$('#resultCount').textContent,/1 profile/);assert.equal(ui.$(button).hidden,true,q);assert.match(ui.$('#app').textContent,new RegExp(abv+'(?:\\.0)?%'));}finally{ui.close();}
 }
});
test('recorded reference with no numeric source support labels that limitation and avoids a misleading link',async()=>{
 const ui=await mount('?strength=reference&q='+encodeURIComponent('Singin in Havana'),{fetch:fetchStrengthCatalog()});try{assert.equal(ui.$(button).hidden,false);ui.click(button);ui.click('[data-action="study-reveal"]');assert.match(ui.$('#studyAnswer').textContent,/source does not explicitly confirm this number/i);assert.equal(ui.$('#studyAnswer').querySelectorAll('.training-source-link').length,0);}finally{ui.close();}
});
test('matching numeric evidence links only the exact strength source, not generic proof or mashbill text',async()=>{
 const ui=await mount('?strength=reference&q='+encodeURIComponent('WhistlePig PiggyBack 6 Year Rye'));try{assert.equal(ui.$(button).hidden,false);ui.click(button);ui.click('[data-action="study-reveal"]');assert.match(ui.$('#studyAnswer').textContent,/48\.28% ABV.*96\.56 proof/s);const links=[...ui.$('#studyAnswer').querySelectorAll('.training-source-link')];assert.equal(links.length,1);assert.match(links[0].href,/whistlepigwhiskey\.com/);}finally{ui.close();}
});
