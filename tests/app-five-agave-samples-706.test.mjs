import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount,until} from './app-fixture.mjs';
import {getIndependentTastingReference} from '../js/provenance.js';
import {normalizeCatalog,tastingMatchLines} from '../js/catalog.js';
const es=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
const get=id=>es.find(e=>e.id===id);
const bsa='https://bartenderspiritsawards.com/en/winner-companies/2026/banter-pr-3669.htm';
const cases=[
 ['herradura-blanco','2026 Bartender Spirits Awards',bsa,'Palate',/saline/i],
 ['herradura-reposado','2026 Bartender Spirits Awards',bsa,'Palate',/pepper.*oak/i],
 ['herradura-anejo','May 1, 2020','https://www.diffordsguide.com/beer-wine-spirits/1120/herradura-anejo-tequila','Palate',/banana cake/i],
 ['siete-leguas-reposado','November 19, 2011','https://www.diffordsguide.com/beer-wine-spirits/1324/7-siete-leguas-reposado','Texture / palate',/mango/i],
 ['tequila-avion-reserva-44','2024 TAG','https://tagspiritsawards.com/result/avion-reserva-44-extra-anejo-100-agave-tequila/','Texture / palate',/vanilla/i],
];
test('five exact agave samples retain particular named expression and dated notes by stage',()=>{
 for(const [id,date,url,stage,term] of cases){const e=get(id),r=getIndependentTastingReference(e);assert.ok(r,id);assert.equal(r.family,'Spirit');assert.equal(r.name,e.name);assert.equal(r.sourceUrl,url);assert.ok(r.dateLabel.includes(date));assert.deepEqual(r.rows.map(x=>x.stage),[stage,'Aroma','Finish']);assert.match(r.rows[0].line,term);assert.ok(!e.research.sources.some(s=>s.url===url));assert.equal(getIndependentTastingReference({...e,name:'Herradura Silver'}),null);}
 const ledger=JSON.parse(readFileSync(new URL('audits/independent-agave-706-2026-12-26.json',root),'utf8'));assert.equal(ledger.baselineTotal,212);assert.equal(ledger.total,217);assert.equal(ledger.added,5);assert.deepEqual(ledger.samples.map(x=>x.id),cases.map(x=>x[0]));for(const {id,...r} of ledger.samples)assert.deepEqual(getIndependentTastingReference(get(id)),r);
 assert.match(getIndependentTastingReference(get('herradura-blanco')).dateLabel,/not Silver.*strength unstated/i);
 assert.match(tastingMatchLines(get('siete-leguas-reposado'),'cinnamon','Additional palate / texture')[0].line,/cinnamon/i);
 assert.equal(tastingMatchLines(get('siete-leguas-reposado'),'cinnamon','Additional finish').length,0);
});
test('reference search retrieves actual named Blanco sample and no synthetic proof claim',async()=>{
 const ui=await mount('?family=Spirit&tasting=1&tastingStage=Additional+palate+%2F+texture&q=neem');try{
  const card=ui.$('.card-open[data-drink-id="herradura-blanco"]');assert.ok(card);card.click();await until(()=>ui.win.document.activeElement?.id==='profileIndependentTasting');const r=ui.$('#profileIndependentTasting');assert.match(r.textContent,/2026 Bartender Spirits Awards.*not Silver.*strength unstated/s);assert.match(r.textContent,/neem/i);assert.equal(r.querySelector('a').getAttribute('href'),bsa);
 }finally{ui.close();}
});
