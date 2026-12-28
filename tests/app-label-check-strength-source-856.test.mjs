import test from 'node:test';import assert from 'node:assert/strict';import{mount,until,root}from'./app-fixture.mjs';import{readFileSync}from'node:fs';import{normalizeCatalog,sourceMatchedStrength,referenceStrengthStudyEligible,needsLabelCheck,strengthScope,referenceStrengthEvidence,recordedStrengthConflict}from'../js/catalog.js';
import{getAlternateStrengthReference}from'../js/provenance.js';
const catalog=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root))));
const jump='[data-action="profile-strength-source-jump"]',back='[data-action="profile-strength-source-return"]';
test('conditional numeric references provide direct exact scoped evidence and return without entering matched recall',async()=>{
 for(const [id,source,scope] of [['russells-reserve-single-barrel-bourbon','russellsreserve.com','110 proof'],['bakers-7-year-single-barrel-bourbon','breakingbourbon.com','107-proof reference']]){
  assert.equal(sourceMatchedStrength(catalog.find(e=>e.id===id)),false);assert.equal(referenceStrengthStudyEligible(catalog.find(e=>e.id===id)),false);
  const ui=await mount('?drink='+id);try{await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='false');assert.match(ui.$(jump).textContent,/Reference source/);ui.click(jump);assert.equal(ui.win.document.activeElement.id,'profileProductStrengthEvidenceTitle');const section=ui.$('#profileProductStrengthEvidence');assert.match(section.textContent,/Conditional strength reference/);assert.match(section.textContent,/Check.*label/i);assert.match(section.textContent,/not venue bottle or serving confirmation/i);assert.match(section.textContent,new RegExp(scope));assert.ok([...section.querySelectorAll('a')].some(a=>a.href.includes(source)));ui.click(back);assert.equal(ui.win.document.activeElement,ui.$(jump));assert.equal(new URL(ui.win.location.href).searchParams.get('drink'),id);}
  finally{ui.close();}
 }
});
test('label-check comparison distinguishes conditional evidence from unresolved and conflicting evidence; source matched count stays unchanged',async()=>{
 const ui=await mount('?drink=russells-reserve-single-barrel-bourbon&compare=bakers-7-year-single-barrel-bourbon');try{await until(()=>ui.$('#compareOutput:not([hidden])'));const cells=[...ui.$('#compareStrengthReference').querySelectorAll('[data-strength-evidence]')];assert.deepEqual(cells.map(c=>c.dataset.strengthEvidence),['label-check','label-check']);for(const c of cells){assert.match(c.textContent,/Label check needed · reference source available/);assert.match(c.querySelector('a').textContent,/Reference source/);}assert.match(cells[0].querySelector('a').href,/russellsreserve/);assert.match(cells[1].querySelector('a').href,/breakingbourbon/);assert.match(ui.$('#compareStrengthReference').textContent,/not verified venue strength or serving size/);}
 finally{ui.close();}
 assert.equal(catalog.filter(sourceMatchedStrength).length,175);
 const conditional=catalog.filter(e=>needsLabelCheck(e)&&strengthScope(e.strength)==='reference'&&!recordedStrengthConflict(e)&&!getAlternateStrengthReference(e)&&referenceStrengthEvidence(e).matching.length&&!referenceStrengthEvidence(e).conflicting);assert.equal(conditional.length,12);assert.ok(conditional.every(e=>!referenceStrengthStudyEligible(e)));
 for(const [a,b]of [['slaughter-house-american-whiskey','few-straight-bourbon'],['bud-light','stella']]){const next=await mount('?drink='+a+'&compare='+b);try{await until(()=>next.$('#compareOutput:not([hidden])'));assert.equal(next.$('#compareStrengthReference').querySelector('a'),null);}finally{next.close();}}
});
test('numeric candidate lookup shows conditional reference cue but not in ordinary name lookup',async()=>{
 const ui=await mount('?q=110+proof');try{const card=()=>ui.$('[data-card-id="russells-reserve-single-barrel-bourbon"]');assert.match(card().querySelector('[data-selection-strength-evidence]').textContent,/Label check needed · reference source available/);assert.equal(card().querySelector('[data-selection-strength-evidence]').dataset.selectionStrengthEvidence,'label-check');const input=ui.$('#searchInput');input.value="Russell's Reserve Single Barrel Bourbon";input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));await until(()=>card()&&!card().querySelector('[data-selection-strength-evidence]'));assert.ok(card());}
 finally{ui.close();}
});
test('conditional comparison lookup does not inflate eligible match count or persist the cue after ordinary name search',async()=>{
 const ui=await mount('?drink=green-chartreuse');try{ui.click('#profileCompare summary');ui.click('[data-action="compare-same-strength"]');const candidate=()=>ui.$('[data-compare-id="russells-reserve-single-barrel-bourbon"] [data-compare-lookup-evidence]');assert.match(candidate().textContent,/Label check needed · reference source available/);assert.equal(candidate().dataset.compareLookupEvidence,'label-check');const input=ui.$('#compareSearch');input.value="Russell's Reserve Single Barrel Bourbon";input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));assert.equal(candidate(),null);assert.equal(ui.$('#compareOutput').hidden,true);}
 finally{ui.close();}
});
