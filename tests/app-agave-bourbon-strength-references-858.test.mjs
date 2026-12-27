import test from 'node:test';import assert from 'node:assert/strict';import{mount,until,root}from'./app-fixture.mjs';import{readFileSync}from'node:fs';import{getProductStrengthReference}from'../js/provenance.js';
const entries=JSON.parse(readFileSync(new URL('data/drinks.json',root))).entries;
test('four named agave references and the 1792 archived label preserve exact numeric scope',()=>{
 for(const [id,abv,proof,scope,source] of [['fortaleza-reposado',40,80,'abv-and-proof','tequilafortaleza.com/tequila-fortaleza-reposado'],['fortaleza-anejo',40,80,'abv-and-proof','tequilafortaleza.com/tequila-fortaleza-anejo'],['casamigos-mezcal-joven',40,80,'abv-only','casamigos.com/en-us/our-tequilas/mezcal'],['del-maguey-tobala',45,90,'abv-only','delmaguey.com/wp-content/uploads/2024/01/Tobala'],['1792-small-batch',46.85,93.7,'abv-and-proof','1792bourbon.com/Cocktails-Crafted-With-1792-Bourbon.pdf#page=4']]){
 const e=entries.find(x=>x.id===id),r=getProductStrengthReference(e);assert.ok(r,id);assert.equal(r.abv,abv);assert.equal(r.proof,proof);assert.equal(r.numericScope,scope);assert.ok(r.url.includes(source));assert.equal(getProductStrengthReference({...e,name:e.name+' other release'}),null);
 }
 assert.match(getProductStrengthReference(entries.find(x=>x.id==='1792-small-batch')).supports,/2019.*page 4.*46.85%.*93.7 proof/i);
});
test('exact 1792 proof and Fortaleza source comparisons support the named bottling without verifying venue',async()=>{
 for(const [a,b,first,second]of [['1792-small-batch','evan-williams-1783-small-batch','1792bourbon','evanwilliams'],['fortaleza-reposado','fortaleza-anejo','reposado','anejo']]){
 const ui=await mount('?drink='+a+'&compare='+b);try{await until(()=>ui.$('#compareOutput:not([hidden])'));const cells=[...ui.$('#compareStrengthReference').querySelectorAll('[data-strength-evidence]')];assert.deepEqual(cells.map(c=>c.dataset.strengthEvidence),['matched','matched']);assert.match(cells[0].querySelector('a').href,new RegExp(first));assert.match(cells[1].querySelector('a').href,new RegExp(second));assert.match(ui.$('#compareStrengthReference').textContent,/not verified venue strength or serving size/);}
 finally{ui.close();}
 }
});
