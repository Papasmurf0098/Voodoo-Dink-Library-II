import test from 'node:test';import assert from 'node:assert/strict';import {mount} from './app-fixture.mjs';
test('conditional wine tasting cards in the identity-review lens show their specific bottle questions above existing tasting notes',async()=>{
 const u=await mount('?family=Wine&strength=label-identity-needed');try{
  for(const [id,reason] of [['chalk-hill',/Sonoma Coast vs Estate/],['barone-fini',/Valdadige vs Alto Adige/],['thomas-schmitt',/QbA, Dry, Kabinett/]]){
   const card=u.$('[data-card-id="'+id+'"]'),note=card.querySelector('.card-label-check-note');
   assert.ok(note);assert.match(note.textContent,reason);assert.match(card.querySelector('.catalog-card__preview').textContent,/Conditional reference palate/);
   assert.ok(card.querySelector('.card-open').getAttribute('aria-describedby').split(' ').includes(note.id));
  }
  u.click('[data-filter="strengthScope"]');assert.equal(u.$('[data-card-id="chalk-hill"] .card-label-check-note'),null);
 }finally{u.close();}
});
test('unresolved whiskey already presenting its exact identity reason does not gain duplicate text in the review lens',async()=>{
 const u=await mount('?family=Whiskey&strength=label-identity-needed&q=The+Macallan+12+Year');try{
  const card=u.$('[data-card-id="the-macallan-12-year"]');assert.equal(card.querySelector('.card-label-check-note'),null);
  assert.match(card.querySelector('.catalog-card__preview').textContent,/Sherry Oak, Double Cask/);
  assert.equal((card.textContent.match(/Sherry Oak, Double Cask/g)||[]).length,1);
 }finally{u.close();}
});
