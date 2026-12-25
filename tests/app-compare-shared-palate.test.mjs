import test from 'node:test';
import assert from 'node:assert/strict';
import {mount} from './app-fixture.mjs';
test('comparison shows a compact exact common reference palate without replacing either original list',async()=>{
 const ui=await mount('?drink=lagavulin-16-year&compare=laphroaig-10-year');
 try{
  const shared=ui.$('#compareSharedPalate');assert.ok(shared);
  assert.match(shared.textContent,/Both reference palates mention: salinity/i);
  assert.doesNotMatch(shared.textContent,/peat|smoked barley|orange|seaweed|sweet impression/i);
  const names=ui.$('#compareOutput .compare-name-row').textContent;
  assert.match(names,/Lagavulin 16 Year.*Laphroaig 10 Year/s);
  const palate=[...ui.$('#compareOutput').querySelectorAll('.compare-row')].find(r=>r.querySelector('h4')?.textContent==='Palate');
  assert.match(palate.textContent,/smoked barley.*salinity.*orange.*earthy peat.*seaweed/is);
  assert.match(palate.textContent,/peat.*salinity.*sweet impression/is);
 }finally{ui.close();}
});
test('ingredient expectations, conditional samples and unresolved references never get presented as common reference palate',async()=>{
 for(const query of ['?drink=bourbon-peach-tea&compare=black-magic-lemonade','?drink=lagavulin-16-year&compare=bardstown-bourbon-company-cabernet-finished-bourbon','?drink=amador-double-barrel-bourbon&compare=basil-hayden']){
  const ui=await mount(query);
  try{assert.equal(ui.$('#compareOutput').hidden,false);assert.equal(ui.$('#compareSharedPalate'),null);}
  finally{ui.close();}
 }
});
