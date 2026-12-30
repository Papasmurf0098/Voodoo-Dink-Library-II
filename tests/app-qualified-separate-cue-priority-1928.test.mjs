import test from 'node:test';import assert from 'node:assert/strict';import {mount} from './app-fixture.mjs';
const cases=[
 ['Which bourbons under 100 proof pair with Filet and Brick Oven Roasted Chicken?','5 + 35','recorded numeric product references only'],
 ['Which bourbons have vanilla on the palate and pair with Filet and Brick Oven Roasted Chicken?','4 + 23','not verified venue taste or ingredients'],
 ['Which bourbons have vanilla in independent aroma notes and pair with Filet and Brick Oven Roasted Chicken?','3 + 27','separate review samples'],
 ['Which bourbons under 100 proof have vanilla on the palate and pair with Filet and Brick Oven Roasted Chicken?','1 + 9','not necessarily the same reviewed sample or venue bottle'],
 ['Which bourbons have vanilla in the aroma and pepper on the palate and pair with Brick Oven Roasted Chicken and Cajun Ribeye?','3 + 1','not verified venue taste'],
 ['Which brunch cocktails list the exact phrase Champagne Brut and pair with Crabcake Benedict and Roasted Peach Salad?','1 + 1','missing evidence is not absence']
];
for(const [q,counts,qualification] of cases)test('qualified separate cue follows named dishes before lengthy scope evidence: '+counts,async()=>{
 const u=await mount('?menu=listed&q='+encodeURIComponent(q));try{
  const b=u.$('#pairingQuestionJump'),cue='separate menu-listed options available ('+counts+')',parts=b.textContent.split(' · ');
  assert.equal(b.dataset.count,'0');
  assert.match(parts[0],/Show 0 shared reviewed .+ pairings for .+ and .+/);
  const scope=q.includes('exact phrase')?undefined:q.includes('under 100 proof')&&q.includes('vanilla')?'Palate: vanilla':q.includes('under 100 proof')?'under 100 proof':q.includes('independent aroma')?'exact independent aroma words: vanilla':q.includes('and pepper')?'both exact stages: Aroma: vanilla and Palate: pepper':'exact recorded Palate words: vanilla';
  assert.equal(parts.indexOf(cue),scope?parts.indexOf(scope)+1:1,'place separate counts immediately after the named dishes and concise filter');
  assert.ok(b.textContent.indexOf(cue)<b.textContent.indexOf(qualification),'count precedes lengthy caveats');
  assert.equal(parts.filter(x=>x===cue).length,1);
  assert.ok(b.textContent.includes(qualification),'keep original scope qualification visible');
  assert.ok([...b.querySelectorAll('strong')].some(x=>x.textContent===cue),'highlight the exact counts');
 }finally{u.close();}
});
