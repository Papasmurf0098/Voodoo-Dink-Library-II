import test from 'node:test';
import assert from 'node:assert/strict';
import {createBench} from '../scripts/benchmark-library.mjs';
const start='[data-action="study-start-recorded-ingredients"]',host='#pausedIngredientPractice',q1='Which brunch cocktails list the exact phrase Champagne Brut?',q2='Which cocktails list the exact phrase maple syrup?';
test('unrelated renders reuse verified paused ingredient cohorts but resuming still validates and restores the exact source',async()=>{
 const {$,win,bench,close}=await createBench();
 function search(q){$('#searchInput').value=q;$('#librarySearch').dispatchEvent(new win.Event('submit',{bubbles:true,cancelable:true}));}
 function pause(q){search(q);assert.ok(!$(start).hidden);$(start).click();const name=$('#studyQuestion').textContent;$('[data-action="study-reveal"]').click();const answer=$('#studyAnswer').textContent;$('[data-action="study-exit"]').click();return {name,answer};}
 try{
  const first=pause(q1);pause(q2);search('Campari');const rows=()=>[...win.document.querySelectorAll(host+' [data-action="resume-paused-ingredient-cohort"]')];assert.equal(rows().length,2);
  const labels=rows().map(row=>row.textContent);bench.ingredientPauseValidations=0;
  for(const sort of ['abv-asc','abv-desc','relevance']){const field=$('#sortSelect');field.value=sort;field.dispatchEvent(new win.Event('change',{bubbles:true}));}
  assert.deepEqual(rows().map(row=>row.textContent),labels);
  assert.equal(bench.ingredientPauseValidations,0,'unchanged paused snapshots need no fresh fingerprint/queue reconstruction on unrelated sorts');
  $(host+' > summary').click();const firstRow=rows().find(row=>row.dataset.slot==='recorded-ingredients:aperol-spritz|bellini');assert.ok(firstRow);firstRow.click();
  assert.equal($('#studyQuestion').textContent,first.name);assert.equal($('#studyAnswer').textContent,first.answer);assert.ok(bench.ingredientPauseValidations>=1,'actual resume revalidates the source');
 }finally{close();}
});
