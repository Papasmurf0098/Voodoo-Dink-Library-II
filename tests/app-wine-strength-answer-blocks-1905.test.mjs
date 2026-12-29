import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const jump='#drinkQuestionJump';
test('differing non-vintage ABV sources have separate scoped rows within one accessible service action',async()=>{
 const u=await mount('?q='+encodeURIComponent('ABV of Perrier-Jouet Grand Brut Champagne NV'));
 try{const b=u.$(jump),rows=[...b.querySelectorAll('.direct-answer-block')];assert.equal(b.tagName,'BUTTON');assert.equal(rows.length,4);assert.match(rows[0].textContent,/Vintage \/ label needed.*Perrier-Jouet/i);assert.match(rows[1].textContent,/October 1, 2024 issue.*12\.5% ABV.*review listing only/i);assert.doesNotMatch(rows[1].textContent,/US 750 mL|12% ABV/);assert.match(rows[2].textContent,/US 750 mL product listing.*12% ABV/i);assert.match(rows[3].textContent,/check bottle.*read scoped reference/i);assert.equal(rows.map(x=>x.textContent).join(''),b.textContent);assert.equal(b.querySelectorAll('a,button,strong').length,0);u.click(jump);await until(()=>u.win.document.activeElement.id==='profileServiceStrength');}finally{u.close();}
});
test('proof, unsupported vintage and single scoped ABV do not gain unsupported source rows',async()=>{
 for(const [q,expected] of [['Proof of Perrier-Jouet Grand Brut Champagne NV',/No exact proof assigned/],['ABV of Eric Louis Pinot Noir',/Vintage \/ label needed/],['ABV of Chalk Hill Chardonnay',/2024 Sonoma Coast Chardonnay.*14\.5% ABV/]]){const u=await mount('?q='+encodeURIComponent(q));try{const b=u.$(jump);assert.match(b.textContent,expected);assert.equal(b.querySelectorAll('.direct-answer-block').length,0);if(!q.includes('Chalk Hill'))assert.doesNotMatch(b.textContent,/\d+(?:\.\d+)?% ABV/);}finally{u.close();}}
});
