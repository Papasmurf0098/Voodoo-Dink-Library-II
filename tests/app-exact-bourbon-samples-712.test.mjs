import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mount,until,root} from './app-fixture.mjs';
import {getIndependentTastingReference} from '../js/provenance.js';
import {normalizeCatalog,tastingMatchLines} from '../js/catalog.js';
const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const get=id=>entries.find(e=>e.id===id);
const canonical=url=>{const u=new URL(url);return u.hostname.replace(/^www\./,'')+u.pathname.replace(/\/$/,'');};
const cases=[
 ['blantons-gold-edition','Barrel 118','2015-11-12',/toffee/i],
 ['bakers-7-year-single-barrel-bourbon','000135096','December 13',/butterscotch/i],
 ['henry-mckenna-single-barrel-bottled-in-bond-10-year','16219','2025-01-24',/graham cracker/i],
 ['elijah-craig-barrel-proof','H-40','2026-12-04',/stewed apple/i],
 ['colonel-eh-taylor-jr-barrel-proof','Batch 14','2026-05-14',/fruitcake/i],
];
test('five independent bourbon observations preserve exact named sample, date, stage and source',()=>{
 const before=JSON.parse(readFileSync(new URL('audits/independent-bourbon-712-2026-12-26.json',root),'utf8'));
 assert.equal(before.baselineTotal,217);assert.equal(before.total,222);assert.deepEqual(before.samples.map(r=>r.id),cases.map(r=>r[0]));
 for(const [id,identity,date,palate] of cases){
  const e=get(id),r=getIndependentTastingReference(e);assert.ok(r,id);assert.equal(r.name,e.name);assert.equal(r.family,'Whiskey');assert.ok(r.dateLabel.includes(identity));assert.ok(r.dateLabel.includes(date));assert.deepEqual(r.rows.map(x=>x.stage),['Palate','Aroma','Finish']);assert.match(r.rows[0].line,palate);assert.equal(getIndependentTastingReference({...e,name:'Another release'}),null);assert.ok(!e.research.sources.some(s=>canonical(s.url)===canonical(r.sourceUrl)),id+' must be separate from primary evidence');
  const {id:_,...record}=before.samples.find(x=>x.id===id);assert.deepEqual(r,record);
 }
 assert.equal(getIndependentTastingReference(get('bakers-7-year-single-barrel-bourbon')).sampleYear,null);
 assert.match(getIndependentTastingReference(get('bakers-7-year-single-barrel-bourbon')).dateLabel,/CL-X.*000135096/);
 assert.match(getIndependentTastingReference(get('blantons-gold-edition')).dateLabel,/103 proof.*11-12-12/);
 assert.match(getIndependentTastingReference(get('elijah-craig-barrel-proof')).dateLabel,/124.4 proof.*12 years 8 months/);
 assert.equal(tastingMatchLines(get('elijah-craig-barrel-proof'),'gingerbread','Additional palate / texture').length,0);
 assert.ok(tastingMatchLines(get('elijah-craig-barrel-proof'),'gingerbread','Additional finish').length);
});
test('exact additional palate search opens the reviewed H-40 sample, not the venue strength',async()=>{
 const ui=await mount('?family=Whiskey&tasting=1&tastingStage=Additional+palate+%2F+texture&q=stewed+apple');
 try{
  const card=ui.$('.card-open[data-drink-id="elijah-craig-barrel-proof"]');assert.ok(card);card.click();await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');const note=ui.$('#profileIndependentTasting');assert.match(note.textContent,/H-40.*124.4 proof.*stewed apple/is);assert.match(note.textContent,/not confirmation of the current venue bottle/i);assert.match(note.querySelector('a').getAttribute('href'),/batch-h-40$/);
 }finally{ui.close();}
});
