import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const route=(q,scope='')=>'?q='+encodeURIComponent(q)+scope,first='#comparisonFirstNameChoices',second='#availabilityNameChoices',answer='#drinkQuestionJump',back='#nameChoiceReturn';
const buttons=(u,selector)=>[...u.$(selector).querySelectorAll('button')];
test('two short names require two explicit ordered choices, retain proof direction, filters and exact Back focus',async()=>{
 const u=await mount(route('Which has higher proof Weller or Bernheim?','&family=Whiskey'));
 try{const origin=u.win.location.href;assert.ok(u.$(first),'first exact name group');assert.equal(u.$(first).hidden,false);assert.equal(u.$(second).hidden,true);assert.equal(u.$(answer).hidden,true);
 assert.match(u.$(first).textContent,/choose the first exact name.*proof.*then.*second/i);
 assert.deepEqual(buttons(u,first).map(b=>b.textContent.trim()),['W.L. Weller Antique 107','W.L. Weller Special Reserve']);
 assert.equal(u.win.document.activeElement,buttons(u,first)[0]);
 buttons(u,first)[0].click();const intermediate=u.win.location.href;
 assert.equal(u.$(first).hidden,true);assert.equal(u.$(answer).hidden,true);assert.equal(u.$(second).hidden,false);
 assert.deepEqual(buttons(u,second).map(b=>b.textContent.trim()),['Bernheim Original Wheat Whiskey']);assert.equal(u.win.document.activeElement,buttons(u,second)[0]);
 assert.match(u.$(back).textContent,/Change first name/i);
 buttons(u,second)[0].click();assert.equal(u.$(answer).dataset.drink,'wl-weller-antique-107');assert.equal(u.$(answer).dataset.second,'bernheim-original-wheat-whiskey');assert.equal(u.$(answer).dataset.unit,'proof-compare');assert.match(u.$(answer).textContent,/W.L. Weller Antique 107 higher recorded proof/i);assert.equal(new URL(u.win.location.href).searchParams.get('family'),'Whiskey');assert.equal(u.$('#profileLayer').classList.contains('is-open'),false);
 u.click(back);await until(()=>u.win.location.href===intermediate);await until(()=>u.win.document.activeElement===buttons(u,second)[0]);u.click(back);await until(()=>u.win.location.href===origin);await until(()=>u.win.document.activeElement===buttons(u,first)[0]);
 }finally{u.close();}
});
test('two partial tasting names retain requested stage and require both exact identities',async()=>{
 const u=await mount(route('Compare independent finish of Monkey and Glenlivet'));
 try{assert.equal(u.$(first).hidden,false);assert.match(u.$(first).textContent,/independent finish/i);assert.deepEqual(buttons(u,first).map(b=>b.textContent.trim()),['Monkey 47 Schwarzwald Dry Gin','Monkey Shoulder','Victory Golden Monkey']);buttons(u,first).find(b=>b.textContent.trim()==='Monkey Shoulder').click();assert.equal(u.$(answer).hidden,true);const target=buttons(u,second).find(b=>b.textContent.trim()==='The Glenlivet 12 Year');assert.ok(target);target.click();assert.equal(u.$(answer).dataset.unit,'independent-compare-finish');assert.match(u.$(answer).textContent,/Separate independent|Independent finish/i);}finally{u.close();}
});
test('no broad category, same-only, nonexistent, historical, private, bare or incompatible query offers first-name choices',async()=>{
 for(const [q,s] of [['Which has higher proof Whiskey or Bernheim?',''],['Which has higher proof Bernheim or Bernheim?',''],['Which has higher proof Weller or fictitious drink?',''],['Which has higher proof Weller or Bernheim?','&family=Wine'],['Which has higher proof Weller or Bernheim?','&scope=favorites'],['Weller vs Bernheim',''],['Study independent finish of Monkey and Glenlivet',''],['Which has higher proof Weller or Plymouth?','']]){const u=await mount(route(q,s));try{assert.ok(u.$(first));assert.equal(u.$(first).hidden,true,q);}finally{u.close();}}
});
test('explicit general Weller and Bernheim comparison still requires two exact choices, no numeric ranking, and both Returns',async()=>{
 const u=await mount(route('Compare Weller and Bernheim','&family=Whiskey'));
 try{const origin=u.win.location.href;assert.equal(u.$(first).hidden,false);assert.equal(u.$(second).hidden,true);assert.equal(u.$(answer).hidden,true);assert.match(u.$(first).textContent,/general drink comparison.*no comparison yet/i);assert.deepEqual(buttons(u,first).map(b=>b.textContent.trim()),['W.L. Weller Antique 107','W.L. Weller Special Reserve']);buttons(u,first)[0].click();const intermediate=u.win.location.href;
 assert.equal(u.$(answer).hidden,true);assert.equal(u.$(second).hidden,false);assert.deepEqual(buttons(u,second).map(b=>b.textContent.trim()),['Bernheim Original Wheat Whiskey']);buttons(u,second)[0].click();assert.equal(u.$(answer).dataset.drink,'wl-weller-antique-107');assert.equal(u.$(answer).dataset.second,'bernheim-original-wheat-whiskey');assert.match(u.$(answer).textContent,/Compare W.L. Weller Antique 107.*Bernheim Original Wheat Whiskey/i);assert.doesNotMatch(u.$(answer).textContent,/higher recorded proof|lower recorded proof/i);assert.equal(u.$('#profileLayer').classList.contains('is-open'),false);assert.equal(new URL(u.win.location.href).searchParams.get('family'),'Whiskey');
 u.click(back);await until(()=>u.win.location.href===intermediate);await until(()=>u.win.document.activeElement===buttons(u,second)[0]);u.click(back);await until(()=>u.win.location.href===origin);await until(()=>u.win.document.activeElement===buttons(u,first)[0]);}finally{u.close();}
});
test('two-part first-name choice cannot forge a different drink or activate after an edit',async()=>{
 const u=await mount(route('Which has lower proof Bernheim or Weller?'));
 try{const origin=u.win.location.href,b=buttons(u,first)[0];assert.ok(b);b.dataset.drink='wl-weller-antique-107';b.click();assert.equal(u.win.location.href,origin);
 const f=u.$('#searchInput');f.value='Bellini';f.dispatchEvent(new u.win.Event('input',{bubbles:true}));assert.equal(u.$(first).hidden,true);b.click();assert.equal(u.win.location.href,origin);}finally{u.close();}
});
