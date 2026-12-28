import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const card=(u,id)=>u.$('[data-card-id="'+id+'"]');
test('alternate market scope appears beside the explicit numeric card and profile evidence but not on ordinary browse cards',async()=>{
 const u=await mount('?q=90+proof');
 try{
  const id='buffalo-trace-bourbon',badge=()=>card(u,id).querySelector('[data-selection-strength-evidence]');
  assert.equal(badge().dataset.selectionStrengthEvidence,'label-check');
  assert.match(badge().textContent,/40% ABV \(Sweden Systembolaget 700 mL\).*check label/);
  assert.doesNotMatch(badge().textContent,/80 proof/);
  u.click('.card-open[data-drink-id="'+id+'"]');
  u.click('[data-action="profile-strength-source-jump"]');
  const p=u.$('#profileProductStrengthEvidence');
  assert.match(p.textContent,/Another market listing: 40% ABV \(Sweden Systembolaget 700 mL\).*not verified venue strength/s);
  assert.match(p.textContent,/Alternate proof is not explicitly stated/);
  u.click('[data-action="close-profile"]');
  await until(()=>u.$("#profileLayer").getAttribute("aria-hidden")==="true");
  const search=u.$('#searchInput');search.value='Buffalo Trace Bourbon';search.dispatchEvent(new u.win.Event('input',{bubbles:true}));
  await until(()=>new URL(u.win.location.href).searchParams.get('q')==='Buffalo Trace Bourbon');
  assert.equal(badge(),null);
 }finally{u.close();}
});
test('ABV-only market references appear beside their own named samples without changing recorded proof or producing a new comparison claim',async()=>{
 const u=await mount('?q=Which+has+higher+proof+Buffalo+Trace+Bourbon+or+Jack+Daniel%27s+Single+Barrel+Select%3F');
 try{
  const blocks=[...u.$('#drinkQuestionJump').querySelectorAll('.direct-answer-block')].map(x=>x.textContent);
  assert.equal(blocks.length,4);
  assert.match(blocks[0],/Buffalo Trace Bourbon.*90 proof.*40% ABV \(Sweden Systembolaget 700 mL\).*alternate proof not stated/s);
  assert.match(blocks[1],/Jack Daniel's Single Barrel Select.*94 proof.*45% ABV \(Finland Alko 700 mL\).*alternate proof not stated/s);
  assert.match(blocks[2],/4 proof/);assert.match(blocks[3],/Alternate references are separate from the recorded ranking/);
 }finally{u.close();}
});
