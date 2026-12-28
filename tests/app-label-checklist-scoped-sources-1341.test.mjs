import test from 'node:test';
import assert from 'node:assert/strict';
import {mount} from './app-fixture.mjs';
const ids=['sazerac-18-year-rye','don-julio-70-cristalino','bud-light','jeffersons-reserve-very-old-very-small-batch-style-bottling'];
test('private label checklist carries conditional and alternate sources with correct numeric scope and blank observed label fields',async()=>{
 const storage={'nightcap:v2:favorites':ids,'nightcap:v2:saved-groups':[{name:'Label checks',ids}]};
 const u=await mount('?scope=favorites&q=PRIVATE',{storage});
 try{
  const select=u.$('#savedGroupSelect');select.value='label checks';select.dispatchEvent(new u.win.Event('change',{bubbles:true}));
  u.click('[data-action="show-label-checklist"]');
  const text=u.$('#labelChecklistText').value,rows=text.split(/\n\n/).slice(1);
  const sazerac=rows.find(r=>r.includes('Sazerac 18 Year Rye')),don=rows.find(r=>r.includes('Don Julio 70 Cristalino')),bud=rows.find(r=>r.includes('Bud Light')),sag=rows.find(r=>r.includes('Jefferson'));
  assert.match(sazerac,/Recorded product reference: 45% ABV; 90 proof/);
  assert.match(sazerac,/Recorded reference source: .*Fall 2025.*Proof explicitly sourced · ABV recorded.*Saz18-2025\.pdf/s);
  assert.match(don,/Alternate market listing: 35% ABV\..*Mexico producer.*alternate proof not stated.*Alternate source: .*es-mx/is);
  assert.match(don,/Recorded reference source: .*https:\/\//s);
  assert.doesNotMatch(don,/70 proof/);
  for(const missing of [bud,sag])assert.doesNotMatch(missing,/Recorded reference source:|Alternate source:/);
  assert.equal((text.match(/Observed ABV \/ proof: *\n/g)||[]).length,4);
  assert.equal((text.match(/Observed label \/ vintage \/ batch: *\n/g)||[]).length,4);
  assert.doesNotMatch(text,/PRIVATE|scope=favorites|nightcap:/);
 }finally{u.close();}
});
