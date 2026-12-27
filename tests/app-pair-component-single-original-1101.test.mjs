import test from 'node:test';import assert from 'node:assert/strict';import {mount,until,root} from './app-fixture.mjs';import {readFileSync} from 'node:fs';import {normalizeCatalog} from '../js/catalog.js';import {getBuildSheet} from '../js/build-sheets.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8'))),sheet=getBuildSheet(entries.find(e=>e.id==='black-magic-lemonade'));
function submit(u,q){const f=u.$('#searchInput');f.value=q;f.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));return u.$('#drinkQuestionJump');}
for(const q of ['Do Black Magic Lemonade and Bellini list rosemary syrup?','Do Bellini and Black Magic Lemonade list rosemary syrup?'])test('single available original in exact two drink wording opens separate full ingredient field and keeps only exact source marks: '+q,async()=>{
 const u=await mount();let saved,route;try{submit(u,q).click();await until(()=>u.win.document.activeElement.id==='compareComponentHeading');assert.equal(u.$('#compareTraining'),null);
 const b=u.$('#compareComponentReference [data-action="compare-open-single-build"]');assert.ok(b);assert.match(b.textContent,/Open separate original ingredient lines for Black Magic Lemonade/);b.click();await until(()=>u.win.document.activeElement.id==='training-field-ingredients');assert.equal(u.$('#profileTitle').textContent,'Black Magic Lemonade');assert.equal(u.$('#profileTraining').open,true);
 assert.deepEqual([...u.$('#training-field-ingredients').querySelectorAll('li')].map(n=>n.textContent),sheet.text.ingredients);assert.deepEqual([...u.$('#profileTraining').querySelectorAll('[data-component-source-hit=true]')].map(n=>n.textContent),['0.75 oz Rosemary Syrup']);saved=structuredClone(u.win.history.state);route=u.win.location.search;
 }finally{u.close();}
 const v=await mount(route,{initialHistory:saved});try{await until(()=>v.win.document.activeElement.id==='training-field-ingredients');assert.deepEqual([...v.$('#profileTraining').querySelectorAll('[data-component-source-hit=true]')].map(n=>n.textContent),['0.75 oz Rosemary Syrup']);if(q.startsWith('Do Black Magic')){v.click('[data-action="profile-component-return"]');assert.equal(v.win.document.activeElement.id,'compareComponentHeading');const search=v.$('#compareSearch');search.value='Monkey Shoulder';search.dispatchEvent(new v.win.Event('input',{bubbles:true}));await until(()=>v.$('[data-compare-id="monkey-shoulder"]'));v.click('[data-compare-id="monkey-shoulder"]');assert.equal(v.$('[data-action="profile-component-return"]'),null);assert.equal(v.$('#profileTraining').querySelectorAll('[data-single-component-hit]').length,0);}}finally{v.close();}
});
test('two missing originals cannot create a single source action; forged source target cannot navigate',async()=>{const u=await mount();try{submit(u,'Do Bellini and Monkey Shoulder list rosemary syrup?').click();await until(()=>u.win.document.activeElement.id==='compareComponentHeading');assert.equal(u.$('#compareComponentReference [data-action="compare-open-single-build"]'),null);u.click('.profile-back');await until(()=>!u.$('#profileLayer').classList.contains('is-open'));submit(u,'Do Bellini and Black Magic Lemonade list rosemary syrup?').click();await until(()=>u.win.document.activeElement.id==='compareComponentHeading');const b=u.$('#compareComponentReference [data-action="compare-open-single-build"]'),route=u.win.location.href;b.dataset.profileId='bellini';b.click();assert.equal(u.win.location.href,route);assert.equal(u.$('#profileTitle').textContent,'Bellini');}finally{u.close();}});

test('nested single-original action records the exact field synchronously before immediate reload and keeps original scope',async()=>{
 const q='Do Bellini and Black Magic Lemonade list rosemary syrup?',u=await mount();let route,saved;
 try{
  submit(u,q).click();await until(()=>u.win.document.activeElement.id==='compareComponentHeading');
  u.click('#compareComponentReference [data-action="compare-open-single-build"]');
  // No frame/focus wait: the real browser can reload before the scheduled landing.
  assert.equal(u.$('#profileTitle').textContent,'Black Magic Lemonade');
  assert.deepEqual([...u.$('#profileTraining').querySelectorAll('[data-component-source-hit=true]')].map(n=>n.textContent),['0.75 oz Rosemary Syrup']);
  saved=structuredClone(u.win.history.state);route=u.win.location.search;
  assert.equal(saved.voodoo.trainingOpen,true);
  assert.equal(saved.voodoo.trainingFocus,'field-ingredients');
 }finally{u.close();}
 const v=await mount(route,{initialHistory:saved});try{
  await until(()=>v.win.document.activeElement.id==='training-field-ingredients');
  assert.equal(v.$('#profileTraining').open,true);
  assert.deepEqual([...v.$('#profileTraining').querySelectorAll('[data-component-source-hit=true]')].map(n=>n.textContent),['0.75 oz Rosemary Syrup']);
  assert.equal(v.$('[data-action="profile-component-return"]'),null);
 }finally{v.close();}
});
