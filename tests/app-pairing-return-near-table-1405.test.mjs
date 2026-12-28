import test from 'node:test';import assert from 'node:assert/strict';import{mount,until}from'./app-fixture.mjs';
const back='#pairingQuestionReturn',jump='#pairingQuestionJump',home='#pairingQuestionReturnHome';
test('shared numeric question has one reciprocal return next to the shared heading, not above long menu controls',async()=>{
 const q='Which bourbons under 100 proof pair with Filet and Pear & Pecan Salad?',u=await mount('?menu=listed&dish=burger&q='+encodeURIComponent(q));try{await until(()=>!u.$(jump).hidden);const origin=u.win.location.href;u.click(jump);await until(()=>!u.$(back).hidden);const button=u.$(back);assert.equal(button.previousElementSibling.id,'tablePairingResultsTitle');assert.equal(button.parentElement.id,'tablePairingResultsNavigation');assert.equal(u.win.document.querySelectorAll(back).length,1);assert.match(button.textContent,/Restore previous pairing search/);
 const table=u.$('#tablePairing');table.open=false;table.dispatchEvent(new u.win.Event('toggle'));await until(()=>button.previousElementSibling?.id===home.slice(1));assert.equal(button.hidden,false);table.open=true;table.dispatchEvent(new u.win.Event('toggle'));await until(()=>button.previousElementSibling?.id==='tablePairingResultsTitle');assert.equal(u.$(back),button);
 u.click(back);await until(()=>u.win.location.href===origin);assert.equal(u.$('#dishSelect').value,'burger');assert.equal(button.previousElementSibling.id,home.slice(1));
 }finally{u.close();}
});
test('zero shared exact source question places the same return just before separate choices, including after source inspection',async()=>{
 const q='Which bourbons have vanilla on the palate and pair with Filet and Brick Oven Roasted Chicken?',u=await mount('?menu=listed&q='+encodeURIComponent(q));try{await until(()=>!u.$(jump).hidden);const origin=u.win.location.href;u.click(jump);await until(()=>!u.$(back).hidden);const b=u.$(back);assert.equal(b.nextElementSibling.id,'tablePairingCount');assert.equal(b.parentElement.id,'tablePairing');assert.equal(u.$('#tablePairingSeparateNonalcoholic').previousElementSibling.id,'tablePairingCount');u.click('#tablePairingSeparateNonalcoholic summary');u.$('#tableSeparateOptions .table-separate-open').click();await until(()=>u.$('#profileTasting'));u.click('[data-action="close-profile"]');await until(()=>u.$('#profileLayer').getAttribute('aria-hidden')==='true');await until(()=>!b.hidden);assert.equal(b.nextElementSibling.id,'tablePairingCount');
 u.click(back);await until(()=>u.win.location.href===origin);assert.equal(u.$('#searchInput').value,q);
 }finally{u.close();}
});
test('changed private pair or direct selection cannot expose a stale question return alongside the new shared results',async()=>{
 const q='What wine pairs with Gumbo Ya Ya and Raw Oysters?',u=await mount('?q='+encodeURIComponent(q));try{await until(()=>!u.$(jump).hidden);u.click(jump);await until(()=>!u.$(back).hidden);const s=u.$('#tablePairingSelect');s.value='filet';s.dispatchEvent(new u.win.Event('change',{bubbles:true}));assert.equal(u.$(back).previousElementSibling.id,home.slice(1));}finally{u.close();}
 const v=await mount('?family=Wine&dish=gumbo');try{v.click('#tablePairingJump');const s=v.$('#tablePairingSelect');s.value='raw-oysters';s.dispatchEvent(new v.win.Event('change',{bubbles:true}));assert.equal(v.$(back).hidden,true);assert.equal(v.$(back).previousElementSibling.id,home.slice(1));}finally{v.close();}
});
test('nearby return inherits the full-height wrapping control and stays within both narrow table containers',async()=>{
 const {readFileSync}=await import('node:fs'),css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');assert.match(css,/\.dish-kids-jump\s*\{[^}]*min-height:\s*44px/);assert.match(css,/\.table-pairing > #pairingQuestionReturn\s*\{[^}]*max-width:\s*100%[^}]*min-width:\s*0[^}]*white-space:\s*normal[^}]*overflow-wrap:\s*anywhere/);
});
