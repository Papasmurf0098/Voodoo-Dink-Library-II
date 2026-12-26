import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount,until} from './app-fixture.mjs';
import {getIndependentTastingReference} from '../js/provenance.js';
import {normalizeCatalog,tastingMatchLines} from '../js/catalog.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const get=id=>entries.find(e=>e.id===id);
const link='https://www.decanter.com/wine-reviews-tastings/nikka-whisky-masterclass-dfwe-singapore-2024-543429/';
const cases=[
 ['nikka-miyagikyo-single-malt','2024 Singapore',link,['Texture / palate'],/banana.*raisin/i],
 ['nikka-yoichi-single-malt','2024 Singapore',link,['Recorded flavor context'],/saline|salinity/i],
 ['nikka-taketsuru-pure-malt','2024 Singapore',link,['Recorded flavor context'],/caramel/i],
 ['hibiki-21-year','March 1, 2016','https://www.wineenthusiast.com/buying-guide/hibiki-21-years-old/',['Palate','Aroma'],/apricot/i],
 ['oban-14-year','2014 IWSC','https://www.iwsc.net/results/detail/54786/oban-14-yo-single-malt-scotch-whisky',['Palate','Aroma','Finish'],/apricot/i],
];
test('five exact world whisky source samples keep unstaged context separate from documented stages',()=>{
 for(const [id,date,url,stages,term] of cases){const e=get(id),r=getIndependentTastingReference(e);assert.ok(r,id);assert.equal(r.sourceUrl,url);assert.ok(r.dateLabel.includes(date));assert.deepEqual(r.rows.map(x=>x.stage),stages);assert.match(r.rows[0].line,term);assert.ok(!e.research.sources.some(s=>s.url===url));assert.equal(getIndependentTastingReference({...e,name:e.name+' variant'}),null);assert.equal(getIndependentTastingReference({...e,duplicateOf:'other'}),null);}
 const ledger=JSON.parse(readFileSync(new URL('audits/independent-world-696-2026-12-26.json',root),'utf8'));assert.equal(ledger.baselineTotal,207);assert.equal(ledger.total,212);assert.equal(ledger.added,5);assert.deepEqual(ledger.samples.map(x=>x.id),cases.map(x=>x[0]));for(const {id,...r} of ledger.samples)assert.deepEqual(getIndependentTastingReference(get(id)),r);
 assert.equal(tastingMatchLines(get('nikka-yoichi-single-malt'),'pear','Additional palate / texture').length,0);
 assert.equal(tastingMatchLines(get('nikka-taketsuru-pure-malt'),'caramel','Additional aroma').length,0);
 assert.equal(tastingMatchLines(get('hibiki-21-year'),'smoke','Additional finish').length,0);
 assert.match(tastingMatchLines(get('oban-14-year'),'smoke','Additional finish')[0].line,/smoke/i);
});
test('Nikka direct comparison distinguishes unstaged context and exact texture without inventing a missing stage',async()=>{
 const ui=await mount('?drink=nikka-miyagikyo-single-malt&compare=nikka-yoichi-single-malt&tasting=1&tastingStage=Additional+palate+%2F+texture');try{
  await until(()=>ui.$('#compareIndependentTasting'));const sections=[...ui.$('#compareIndependentTasting').querySelectorAll('article')];assert.equal(sections.length,2);assert.match(sections[0].textContent,/Texture \/ palate.*banana/is);assert.match(sections[1].textContent,/not separately recorded.*Recorded flavor context.*salin/is);assert.equal(sections[0].querySelector('a').getAttribute('href'),link);assert.equal(sections[1].querySelector('a').getAttribute('href'),link);
 }finally{ui.close();}
});
