import test from 'node:test';import assert from 'node:assert/strict';import{mount,until,root}from'./app-fixture.mjs';import{readFileSync}from'node:fs';import{getProductStrengthReference}from'../js/provenance.js';
const entries=JSON.parse(readFileSync(new URL('data/drinks.json',root))).entries;
test('ten named vodka and liqueur strengths preserve ABV-only scope and dated label/release boundaries',()=>{
 for(const [id,abv,proof,source] of [['belvedere-organic-vodka',40,80,'belvederevodka.com/en-us/nutrition-information'],['ketel-one-vodka',40,80,'ketelone.com/vodkas/ketel-one-vodka'],['skyy-vodka',40,80,'camparigroup.info/usa/skyy-vodka/'],['amaro-di-angostura',35,70,'prnewswire.com/'],['amaro-montenegro',23,46,'montenegro.it/valori-nutrizionali'],['cointreau-lunique',40,80,'remy-cointreau.com/app/uploads/2018/'],['fernet-branca',39,78,'us.fernetbranca.com'],['grand-marnier-cordon-rouge',40,80,'camparigroup.info/usa/grand-marnier/'],['luxardo-maraschino-originale',32,64,'luxardo.it/liqueurs-and-distillates/'],['pimms-no-1-cup',25,50,'thebar.com/en-us/products/']]){
  const e=entries.find(x=>x.id===id),r=getProductStrengthReference(e);assert.ok(r,id);assert.equal(r.abv,abv);assert.equal(r.proof,proof);assert.equal(r.numericScope,'abv-only');assert.ok(r.url.includes(source));assert.equal(r.accessed,'2026-12-27');assert.equal(getProductStrengthReference({...e,name:e.name+' other release'}),null);
 }
 assert.match(getProductStrengthReference(entries.find(x=>x.id==='cointreau-lunique')).supports,/2018.*700 mL.*40% ABV/i);
 assert.match(getProductStrengthReference(entries.find(x=>x.id==='amaro-di-angostura')).supports,/2014.*35% ABV/i);
});
test('same numerically referenced orange liqueurs distinguish ABV sourced versus proof recorded and no venue confirmation',async()=>{
 const ui=await mount('?drink=cointreau-lunique&compare=grand-marnier-cordon-rouge');
 try{await until(()=>ui.$('#compareOutput:not([hidden])'));const cells=[...ui.$('#compareStrengthReference').querySelectorAll('[data-strength-evidence]')];assert.deepEqual(cells.map(x=>x.dataset.strengthEvidence),['matched','matched']);for(const c of cells)assert.match(c.textContent,/40.0% ABV.*80.0 proof.*ABV explicitly sourced · proof recorded/s);assert.match(cells[0].querySelector('a').href,/Press-Kit/);assert.match(cells[1].querySelector('a').href,/cordon-rouge/);assert.match(ui.$('#compareStrengthReference').textContent,/not verified venue strength or serving size/);}
 finally{ui.close();}
});
