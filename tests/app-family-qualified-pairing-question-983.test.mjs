import test from 'node:test';import assert from 'node:assert/strict';import {mount,until} from './app-fixture.mjs';
const jump='#pairingQuestionJump';
function submit(u,words){const input=u.$('#searchInput');input.value=words;input.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));return u.$(jump);}
test('exact family-qualified pairing question counts the requested family without changing it until explicit action, and restores original scope',async()=>{
 const u=await mount('?menu=listed&dish=gumbo');try{
  const words='What wine pairs with Raw Oysters?',button=submit(u,words),origin=u.win.location.href;
  assert.equal(button.hidden,false);assert.match(button.textContent,/3 reviewed Wine pairings.*Raw Oysters.*select Wine family.*keep other drink filters/i);assert.equal(new URL(origin).searchParams.has('family'),false);assert.equal(u.$('#dishSelect').value,'gumbo');assert.equal(button.dataset.family,'Wine');
  button.dataset.family='Beer';u.click(jump);assert.equal(u.win.location.href,origin);button.dataset.family='Wine';u.click(jump);const current=new URL(u.win.location.href);assert.equal(current.searchParams.get('family'),'Wine');assert.equal(current.searchParams.get('menu'),'listed');assert.equal(u.$('#dishSelect').value,'raw-oysters');assert.equal(u.$('#catalogDeck .card-open').textContent.trim().length>0,true);assert.equal(u.$('#pairingQuestionReturn').hidden,false);
  u.click('#pairingQuestionReturn');await until(()=>u.win.location.href===origin);assert.equal(u.$('#dishSelect').value,'gumbo');assert.equal(u.$('#searchInput').value,words);await until(()=>u.win.document.activeElement.id==='pairingQuestionJump');
 }finally{u.close();}
});
test('exact family-qualified two-dish question preserves shared result and exact old table context',async()=>{
 const u=await mount('?family=Wine&dish=crab-benedict');try{const words='Which wines pair with Raw Oysters and Gumbo Ya Ya?',b=submit(u,words),origin=u.win.location.href;assert.match(b.textContent,/1 shared reviewed Wine pairing/);u.click(jump);assert.equal(u.$('#tablePairingSelect').value,'gumbo');assert.match(u.$('#tablePairingCount').textContent,/1 reviewed profile for both dishes/);assert.match(u.$('#tablePairingResults').textContent,/Santa Margherita/);u.click('#pairingQuestionReturn');await until(()=>u.win.location.href===origin);assert.equal(u.$('#dishSelect').value,'crab-benedict');assert.equal(u.$('#searchInput').value,words);}finally{u.close();}
});
test('incompatible selected family or category is explained without automatic widening; partial and unsupported words remain ordinary searches',async()=>{
 for(const scope of ['?family=Beer','?category=Red%20wine']){const u=await mount(scope);try{const b=submit(u,'What wine pairs with Raw Oysters?');assert.equal(b.hidden,false);assert.equal(b.disabled,true);assert.match(b.textContent,/Wine.*outside.*filters/i);const current=u.win.location.href;u.click(jump);assert.equal(u.win.location.href,current);}finally{u.close();}}
 for(const q of ['What wine pairs with Raw Oyster','What aged bourbon pairs with Raw Oysters','What wine pairs with Raw Oysters without shellfish','What nonalcoholic drink pairs with Raw Oysters']){const u=await mount('?q='+encodeURIComponent(q));try{assert.equal(u.$(jump).hidden,true);}finally{u.close();}}
});
test('tampered family in the exact return marker cannot navigate to the prior question',async()=>{
 const u=await mount();try{submit(u,'What wine pairs with Raw Oysters?');const origin=u.win.location.href;u.click(jump);const now=u.win.location.href,record=structuredClone(u.win.history.state);assert.equal(record.voodoo.pairingQuestionReturn.family,'Wine');const bad=structuredClone(record);bad.voodoo.pairingQuestionReturn.family='Beer';u.win.history.replaceState(bad,'',now);u.click('#pairingQuestionReturn');assert.equal(u.win.location.href,now);u.win.history.replaceState(record,'',now);u.click('#pairingQuestionReturn');await until(()=>u.win.location.href===origin);}finally{u.close();}
});
