import test from 'node:test';import assert from 'node:assert/strict';import{mount,until}from'./app-fixture.mjs';
const q='Which bourbons under 100 proof have coffee in the aroma?';
test('opening exact compound tasting match leads directly to the matching primary source stage and returns to the same card',async()=>{
 const scrolled=[],u=await mount('?family=Whiskey&menu=listed&q='+encodeURIComponent(q),{onScrollIntoView:id=>scrolled.push(id)});
 try{assert.equal(u.$('#resultCount').textContent,'1 profile');const card=u.$('.catalog-card'),id=card.dataset.cardId,origin=u.win.location.href;u.click('[data-card-id="'+id+'"] .card-open');await until(()=>u.$('#profileTitle'));
 assert.equal(u.$('#profileTasting [data-primary-tasting-stage]').dataset.primaryTastingStage,'Aroma');assert.match(u.$('#profileTasting [data-primary-tasting-stage="Aroma"]').textContent,/coffee/i);
 assert.match(u.$('#profileTasting .tasting-stage-order').textContent,/Aroma first.*all recorded stages/i);assert.match(u.$('#profileTasting .compound-tasting-evidence').textContent,/separate.*not necessarily the same/i);
 await until(()=>u.win.document.activeElement===u.$('#profileTasting'));assert.ok(scrolled.includes('profileTasting'));
 u.click('.profile-back');await until(()=>u.win.location.href===origin);await until(()=>u.win.document.activeElement===u.$('[data-card-id="'+id+'"] .card-open'));assert.equal(u.$('#searchInput').value,q);
 }finally{u.close();}
});
test('a direct unrelated or filtered-out profile cannot acquire a compound tasting match label; plain profile order is unchanged',async()=>{
 for(const path of ['?q='+encodeURIComponent(q)+'&drink=monkey-shoulder','?drink=monkey-shoulder']){
 const u=await mount(path);try{await until(()=>u.$('#profileTasting'));assert.equal(u.$('#profileTasting .compound-tasting-evidence'),null);assert.equal(u.$('#profileTasting [data-primary-tasting-stage]').dataset.primaryTastingStage,'Palate');}finally{u.close();}
 }
});
