import test from 'node:test';import assert from 'node:assert/strict';import {mount,until,root} from './app-fixture.mjs';import {readFileSync} from 'node:fs';import {normalizeCatalog} from '../js/catalog.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8'))),ids=['monkey-shoulder','black-magic-lemonade'];
function submit(u,q){const f=u.$('#searchInput');f.value=q;f.dispatchEvent(new u.win.Event('input',{bubbles:true}));u.$('#librarySearch').dispatchEvent(new u.win.Event('submit',{bubbles:true,cancelable:true}));return u.$('#drinkQuestionJump');}
test('exact named finish comparison previews only recorded finish, opens the finish row with separate recipe qualification and intact other stages',async()=>{
 const u=await mount();try{const q='Compare finish of Monkey Shoulder and Black Magic Lemonade',b=submit(u,q),origin=u.win.location.href;
  assert.equal(b.hidden,false);assert.equal(b.dataset.unit,'tasting-compare-finish');assert.match(b.textContent,/Finish comparison.*not verified venue taste/i);assert.doesNotMatch(b.textContent,/vanilla fudge/);
  b.click();await until(()=>u.win.document.activeElement.id==='compareTastingStart');const row=u.$('#comparePrimaryTasting');assert.match(row.querySelector('.comparison-hint').textContent,/Finish ·/);
  const cells=[...row.querySelectorAll('.compare-columns > div')];for(const [i,id] of ids.entries()){const entry=entries.find(e=>e.id===id);assert.ok(cells[i].textContent.includes(entry.tasting.finish));}assert.match(cells[1].textContent,/Ingredient-based expectation/);
  assert.ok([...u.$('#compareOutput').querySelectorAll('h4')].some(x=>x.textContent==='Palate'));u.click('[data-action="close-profile"]');await until(()=>u.win.location.href===origin);
  for(const stage of ['aroma','palate','body']){const b=submit(u,'Compare '+stage+' of Monkey Shoulder and Black Magic Lemonade');assert.equal(b.dataset.unit,'tasting-compare-'+stage);assert.equal(b.hidden,false);}
 }finally{u.close();}
});
test('unsupported subjective rankings and fuzzy identities do not become stage answers',async()=>{const u=await mount();try{for(const q of ['Which has the better finish Monkey Shoulder or Black Magic Lemonade?','Compare finish of Monkey Shoulder and Glenlivet','Compare sugar of Monkey Shoulder and Black Magic Lemonade'])assert.equal(submit(u,q).hidden,true,q);}finally{u.close();}});
