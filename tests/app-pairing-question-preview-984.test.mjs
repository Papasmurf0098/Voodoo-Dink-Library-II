import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const jump='#drinkQuestionJump';
function submit(u,words){const input=u.$('#searchInput');input.value=words;input.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));return u.$(jump).textContent;}
test('short complete reviewed relationship is visible at a glance with its editorial and reference scope',async()=>{
 const u=await mount('?family=Wine&dish=gumbo');try{const label=submit(u,'Does Santa Margherita Pinot Grigio pair with Raw Oysters?');assert.match(label,/Reviewed pairing.*Santa Margherita.*Raw Oysters.*bright, dry style offers a contrast to oyster salinity; specific body weight and oak intensity are not asserted\..*editorial suggestion.*confirm reference bottle or recipe/i);assert.equal(u.$('#dishSelect').value,'gumbo');assert.equal(u.$('#profileLayer').classList.contains('is-open'),false);u.click(jump);await until(()=>u.win.document.activeElement.dataset.pairingDish==='raw-oysters');assert.match(u.$('#profilePairings [data-pairing-dish="raw-oysters"]').textContent,/bright, dry style/i);}finally{u.close();}
});
test('a missing relationship is an evidence gap immediately; extra service cautions are not discarded in inline answers',async()=>{
 const u=await mount();try{const absent=submit(u,'Does Meiomi Pinot Noir go with Raw Oysters?');assert.match(absent,/No reviewed pairing recorded.*evidence gap, not unsuitable/i);
 const cautioned=submit(u,"Does Angel's Envy Kentucky Straight Bourbon Finished in Port Wine Barrels pair with Cajun Ribeye?");assert.match(cautioned,/Reviewed pairing.*read rationale and considerations/i);assert.doesNotMatch(cautioned,/Roasted beef and bourbon jus/);
 assert.equal(u.$('#profileLayer').classList.contains('is-open'),false);
 }finally{u.close();}
});
test('partial reference stays explicitly qualified rather than becoming a quick recommendation',async()=>{
 const u=await mount();try{const text=submit(u,'Does Acqua Panna Natural Spring Water pair with Raw Oysters?');assert.match(text,/Reviewed pairing.*confirmation needed.*read rationale and considerations/i);assert.doesNotMatch(text,/Water keeps the oyster/);}finally{u.close();}
});
