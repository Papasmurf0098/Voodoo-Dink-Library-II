import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const jump='#pairingQuestionJump';
function submit(u,words){const input=u.$('#searchInput');input.value=words;input.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));return u.$(jump);}
test('exact category request from All narrows only on explicit action; counted Bourbon result and exact prior scope return',async()=>{
 const u=await mount('?menu=listed&dish=gumbo');try{const q='What bourbon pairs with Cajun Ribeye?',b=submit(u,q),origin=u.win.location.href;
 assert.equal(b.hidden,false);assert.match(b.textContent,/7 reviewed Bourbon pairings.*Cajun Ribeye.*select Whiskey family and Bourbon category.*keep other drink filters/i);assert.equal(b.dataset.family,'Whiskey');assert.equal(b.dataset.pairingCategory,'Bourbon');assert.equal(u.$('#dishSelect').value,'gumbo');
 b.dataset.pairingCategory='Rye whiskey';u.click(jump);assert.equal(u.win.location.href,origin);b.dataset.pairingCategory='Bourbon';u.click(jump);const now=new URL(u.win.location.href);assert.equal(now.searchParams.get('family'),'Whiskey');assert.equal(now.searchParams.get('category'),'Bourbon');assert.equal(now.searchParams.get('menu'),'listed');assert.equal(u.$('#resultCount').textContent,'7 profiles');assert.equal(u.$('#dishSelect').value,'ribeye');
 u.click('#pairingQuestionReturn');await until(()=>u.win.location.href===origin);assert.equal(u.$('#dishSelect').value,'gumbo');assert.equal(u.$('#searchInput').value,q);assert.equal(new URL(u.win.location.href).searchParams.has('category'),false);await until(()=>u.win.document.activeElement.id==='pairingQuestionJump');
 }finally{u.close();}
});
test('exact White wine table question narrows category within Wine and retains shared profile and prior selection',async()=>{
 const u=await mount('?family=Wine&dish=crab-benedict');try{const q='Which white wine pairs with Raw Oysters and Gumbo Ya Ya?',b=submit(u,q),origin=u.win.location.href;
 assert.match(b.textContent,/1 shared reviewed White wine pairing.*select White wine category/i);u.click(jump);assert.equal(new URL(u.win.location.href).searchParams.get('category'),'White wine');assert.equal(u.$('#tablePairingSelect').value,'gumbo');assert.match(u.$('#tablePairingResults').textContent,/Santa Margherita/);
 u.click('#pairingQuestionReturn');await until(()=>u.win.location.href===origin);assert.equal(u.$('#dishSelect').value,'crab-benedict');assert.equal(u.$('#searchInput').value,q);
 }finally{u.close();}
});
test('incompatible category/family is not widened; partial and ingredient/allergy constraints do not become an exact category answer',async()=>{
 for(const scope of ['?family=Wine','?family=Whiskey&category=Rye%20whiskey']){const u=await mount(scope);try{const b=submit(u,'What bourbon pairs with Cajun Ribeye?'),origin=u.win.location.href;assert.equal(b.hidden,false);assert.equal(b.disabled,true);assert.match(b.textContent,/Bourbon.*outside.*filters/i);u.click(jump);assert.equal(u.win.location.href,origin);}finally{u.close();}}
 for(const q of ['What bour pairs with Cajun Ribeye','What aged bourbon pairs with Cajun Ribeye','What bourbon pairs with Cajun Ribeye without allergens']){const u=await mount('?q='+encodeURIComponent(q));try{assert.equal(u.$(jump).hidden,true);}finally{u.close();}}
});
test('tampered prior category marker cannot restore or navigate a source detour',async()=>{
 const u=await mount('?family=Whiskey');try{submit(u,'What bourbon pairs with Cajun Ribeye?');const origin=u.win.location.href;u.click(jump);const now=u.win.location.href,record=structuredClone(u.win.history.state);assert.equal(record.voodoo.pairingQuestionReturn.category,'Bourbon');const bad=structuredClone(record);bad.voodoo.pairingQuestionReturn.category='Rye whiskey';u.win.history.replaceState(bad,'',now);u.click('#pairingQuestionReturn');assert.equal(u.win.location.href,now);u.win.history.replaceState(record,'',now);u.click('#pairingQuestionReturn');await until(()=>u.win.location.href===origin);}finally{u.close();}
});
