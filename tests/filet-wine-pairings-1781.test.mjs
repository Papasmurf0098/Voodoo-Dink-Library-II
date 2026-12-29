import test from 'node:test';import assert from 'node:assert/strict';import{createHash}from'node:crypto';import{readFileSync}from'node:fs';import{mount,until}from'./app-fixture.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8'),catalog=JSON.parse(read('data/drinks.json')),ids=['darioush','josh-cellars','silver-oak','sterling-vintners','terrazas'];
test('five new Filet wine pairings preserve every prior catalog field and historical relationship',()=>{
 assert.equal(read('data/drinks.json'),read('drinks.json'));
 const wine=catalog.entries.filter(e=>e.family==='Wine'&&e.pairings.restaurant.some(p=>p.dishId==='filet'));assert.deepEqual(wine.map(e=>e.id).sort(),ids);
 const ledger=JSON.parse(read('audits/filet-wine-pairings-1781.json'));assert.equal(ledger.additions.length,5);
 for(const e of wine){const p=e.pairings.restaurant.find(p=>p.dishId==='filet');assert.deepEqual(p,ledger.additions.find(a=>a.drinkId===e.id).pair);assert.ok(p.conditional);assert.ok(p.editorialReview.drinkSourceUrl);assert.match(p.editorialReview.dishFacts,/Regular Filet.*Bourbon Au Jus and Chili Butter/);assert.match(p.editorialReview.scope,/not a tested pairing or venue endorsement/);assert.match(p.editorialReview.scope,/actual preparation/i);}
 const baseline=structuredClone(catalog);const later=JSON.parse(read('audits/chicken-biscuit-wine-pairings-1782.json')).additions;for(const e of baseline.entries)e.pairings.restaurant=e.pairings.restaurant.filter(p=>!later.some(a=>a.drinkId===e.id&&a.pair.dishId===p.dishId));for(const e of baseline.entries)if(ids.includes(e.id))e.pairings.restaurant=e.pairings.restaurant.filter(p=>p.dishId!=='filet');assert.equal(createHash('sha256').update(JSON.stringify(baseline)).digest('hex'),'592c1dc6785b6e66e4d44b237fe74bd3a8055ac74a01a401a3652d93b3b66d32');
});
test('natural Filet recommendation offers five reviewed wines while retaining prior dish and exact escape',async()=>{
 const question='Recommend a wine for Filet',u=await mount('?menu=listed&dish=burger&q='+encodeURIComponent(question));try{
  await until(()=>!u.$('#pairingQuestionJump').hidden);assert.equal(u.$('#pairingQuestionJump').dataset.count,'5');assert.equal(u.$('#dishSelect').value,'burger');const origin=u.win.location.href;u.click('#pairingQuestionJump');assert.equal(u.$('#dishSelect').value,'filet');assert.equal(new URL(u.win.location.href).searchParams.get('family'),'Wine');u.click('#pairingQuestionReturn');await until(()=>u.win.location.href===origin);assert.equal(u.$('#dishSelect').value,'burger');assert.equal(u.$('#searchInput').value,question);
 }finally{u.close();}
});
