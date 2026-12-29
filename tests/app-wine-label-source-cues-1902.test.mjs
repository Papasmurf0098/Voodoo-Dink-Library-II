import test from 'node:test';
import assert from 'node:assert/strict';
import {mount} from './app-fixture.mjs';
const card=(u,id)=>u.$('[data-card-id="'+id+'"]');
test('wine label-check lens distinguishes historical source, varying sources and absent source without claiming numeric venue strength',async()=>{
 const u=await mount('?family=Wine&strength=label-check-needed');try{
  assert.equal(u.$('#resultCount').textContent,'36 profiles');
  const initial=u.$('#resultCount').textContent,criteria=[['chalk-hill',/Dated ABV reference available.*check bottle/i],['perrier-jouet',/Published ABV references differ.*check bottle/i],['opera-prima',/Producer ABV reference available.*check bottle/i],['eric-louis-pinot-noir',/No exact scoped ABV reference.*check bottle/i]];
  for(const [id,re] of criteria){const c=card(u,id),note=c.querySelector('.card-label-check-note');assert.ok(note,id);assert.match(note.textContent,re);assert.doesNotMatch(note.textContent,/\d+(?:\.\d+)?% ABV/);assert.ok(c.querySelector('.card-open').getAttribute('aria-describedby').split(' ').includes(note.id));}
  assert.equal(u.$('#resultCount').textContent,initial);
  u.click('[data-filter="strengthScope"]');for(const [id] of criteria)assert.equal(card(u,id).querySelector('.card-label-check-note'),null);
 }finally{u.close();}
});
test('conditional identity questions remain alongside the scoped ABV availability, ordinary cards do not gain extra badges',async()=>{
 const u=await mount('?family=Wine&strength=label-identity-needed');try{const note=card(u,'barone-fini').querySelector('.card-label-check-note');assert.match(note.textContent,/Valdadige vs Alto Adige/);assert.match(note.textContent,/Dated ABV reference available/i);}finally{u.close();}
 const v=await mount('?family=Wine');try{assert.equal(card(v,'chalk-hill').querySelector('.card-label-check-note'),null);}finally{v.close();}
});
