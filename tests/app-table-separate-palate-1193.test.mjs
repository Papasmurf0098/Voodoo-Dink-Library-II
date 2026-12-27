import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const panel='#tablePairingSeparateNonalcoholic',row=(u,id)=>u.$('#tableSeparateOptions [data-separate-drink="'+id+'"]');
async function open(q,fn){const u=await mount('?q='+encodeURIComponent(q));try{u.click('#pairingQuestionJump');await until(()=>!u.$(panel).hidden);u.click(panel+' summary');await fn(u);}finally{u.close();}}
test('separate Wine options show exact compact palate references before the individual editorial reason, preserving conditional vintage and product scope',async()=>{
 await open('Which wines pair with Raw Oysters and Brick Oven Roasted Chicken?',u=>{
  const barone=row(u,'barone-fini');assert.ok(barone.querySelector('.table-separate-palate'));assert.match(barone.querySelector('.table-separate-palate').textContent,/Conditional reference.*honeydew.*ripe apple/i);assert.match(barone.querySelector('.preview-reference').textContent,/Valdadige/i);
  const cave=row(u,'cave-de-lugny-les-charmes');assert.match(cave.querySelector('.table-separate-palate').textContent,/Reference palate.*Subtle spice.*specific palate fruits are not separately listed/i);
  const meiomi=row(u,'meiomi');assert.match(meiomi.querySelector('.table-separate-palate').textContent,/Reference palate.*Boysenberry/i);assert.match(meiomi.querySelector('.preview-reference').textContent,/2017.*confirm current vintage/i);
  for(const r of [barone,cave,meiomi]){assert.ok(r.querySelector('.table-separate-palate').nextElementSibling);assert.match(r.textContent,/pairing|contrast|character|acidity|fruit/i);}
 });
});
test('budget separate option retains matching regular rate and practical documented palate without adding unqualified strength',async()=>{
 await open('Which beers under $8 pair with Brick Oven Roasted Chicken and Frenchmen Fried Oysters?',u=>{const r=row(u,'stella');assert.match(r.querySelector('.table-separate-price').textContent,/\$7 each.*Drafts regular/);assert.match(r.querySelector('.table-separate-palate').textContent,/Reference palate.*balanced malt.*mild hop bitterness/i);assert.doesNotMatch(r.querySelector('.table-separate-palate').textContent,/5\.2%|venue ABV/);});
});
