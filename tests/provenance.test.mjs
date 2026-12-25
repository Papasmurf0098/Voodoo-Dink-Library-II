import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {partitionSources, accessStatusLabel, reviewStatusLabel} from '../js/provenance.js';

test('latest and historical evidence partition retains every stored source record without reclassifying older duplicate URLs',()=>{
  const entries=JSON.parse(readFileSync(new URL('../data/drinks.json',import.meta.url),'utf8')).entries;
  let currentCount=0,historyCount=0,sourceCount=0;
  for(const entry of entries){
    const research=entry.research;
    const before=JSON.stringify(research);
    const {current,historical,unmatched}=partitionSources(research);
    assert.equal(current.length+historical.length,research.sources.length,entry.id);
    assert.equal(unmatched.length,0,entry.id);
    assert.ok(current.every(source=>source.accessed===research.flavorCheck.checkedAt && research.flavorCheck.evidenceUrls.includes(source.url)),entry.id);
    assert.ok(historical.every(source=>source.accessed!==research.flavorCheck.checkedAt || !research.flavorCheck.evidenceUrls.includes(source.url)),entry.id);
    const restored=[...current,...historical].map(source=>JSON.stringify(source)).sort();
    assert.deepEqual(restored,research.sources.map(source=>JSON.stringify(source)).sort(),entry.id);
    assert.equal(JSON.stringify(research),before,entry.id);
    currentCount+=current.length;historyCount+=historical.length;sourceCount+=research.sources.length;
  }
  assert.equal(sourceCount,currentCount+historyCount);
  assert.ok(currentCount>0 && historyCount>currentCount);
});

test('missing dates and linked-source limitations remain explicit instead of implying retrieval',()=>{
  const url='https://example.com/reference';
  const older={url,accessed:'2026-01-01'};
  const {current,historical,unmatched}=partitionSources({sources:[older],flavorCheck:{checkedAt:'2026-12-23',evidenceUrls:[url]}});
  assert.deepEqual(current,[]);
  assert.deepEqual(historical,[older]);
  assert.deepEqual(unmatched,[url]);
  assert.match(accessStatusLabel(undefined),/not recorded/);
  assert.match(accessStatusLabel('primary-indexed-reference'),/Indexed excerpt only/);
  assert.match(accessStatusLabel('sensory-source-inaccessible'),/inaccessible/);
  assert.match(reviewStatusLabel('source-checked-identity-unresolved'),/Identity unresolved/);
  assert.match(reviewStatusLabel('source-checked-partial-reference'),/Partial reference/);
});

test('additional independent tasting references are exact identity-guarded and keep review date separate from sample date',async()=>{
  const {getIndependentTastingReference}=await import('../js/provenance.js');
  const cases=[
    [{id:'licor-43-original',name:'Licor 43 Original',family:'Spirit'},'2012','https://www.diffordsguide.com/beer-wine-spirits/1632/licor-43-original'],
    [{id:'stgermain-elderflower-liqueur',name:'St‑Germain Elderflower Liqueur',family:'Spirit'},'2023','https://www.diffordsguide.com/beer-wine-spirits/182/st-germain-elderflower-liqueur'],
    [{id:'amaro-nonino-quintessentia',name:'Amaro Nonino Quintessentia',family:'Spirit'},null,'https://www.diffordsguide.com/beer-wine-spirits/6682/amaro-nonino-quintessentia'],
  ];
  for(const [entry,year,url] of cases){
    const ref=getIndependentTastingReference(entry);
    assert.ok(ref,entry.id);
    assert.equal(ref.sampleYear,year);
    assert.equal(ref.sourceUrl,url);
    assert.equal(ref.checkedAt,'2026-12-24');
    assert.ok(ref.rows.some(row=>row.stage==='Finish'));
    assert.equal(getIndependentTastingReference({...entry,name:'Different expression'}),null);
    assert.equal(getIndependentTastingReference({...entry,family:'Cocktail'}),null);
  }
  const nonino=getIndependentTastingReference(cases[2][0]);
  assert.equal(nonino.updatedAt,'2026-03-02');
  assert.equal(nonino.rows.some(row=>row.stage==='Texture'),false,'review does not establish texture');
  assert.equal(getIndependentTastingReference({id:'licor-43-original',name:'Licor 43 Original',family:'Spirit',duplicateOf:'other'}),null);
});

test('five additional exact spirit reviews distinguish dated market samples and independent source names',async()=>{
  const {getIndependentTastingReference}=await import('../js/provenance.js');
  const cases=[
    ['campari','Campari','2024',/25%.*sample/i,'Difford’s Guide'],
    ['amaro-di-angostura','Amaro di ANGOSTURA','2015',/2015 historical/i,'Difford’s Guide'],
    ['luxardo-maraschino-originale','Luxardo Maraschino Originale','2026',/2026 sample/i,'Difford’s Guide'],
    ['stoli-vanil','Stoli Vanil','2024',/37.5%.*sample/i,'Difford’s Guide'],
    ['santa-teresa-1796','Santa Teresa 1796','2026',/March 25, 2026/i,'Beverage Testing Institute'],
  ];
  for(const [id,name,year,date,source] of cases){
    const entry={id,name,family:'Spirit'};
    const note=getIndependentTastingReference(entry);
    assert.ok(note,id);assert.equal(note.sampleYear,year);
    assert.match(note.dateLabel,date);assert.equal(note.sourceName,source);
    assert.equal(new URL(note.sourceUrl).protocol,'https:');
    assert.ok(note.rows.some(r=>r.stage==='Finish'));
    assert.equal(getIndependentTastingReference({...entry,name:name+' variant'}),null);
  }
  const rareCasks={id:'appleton-estate-12-year-old-rare-casks',name:'Appleton Estate 12 Year Old Rare Casks',family:'Spirit'};
  assert.match(getIndependentTastingReference(rareCasks).sourceUrl,/Rare-Casks-12-Year-Old-Rum/,'new exact Rare Casks source only; older Rare Blend must not be silently mapped');
  assert.equal(getIndependentTastingReference({...rareCasks,name:'Appleton Estate 12 Year Old Rare Blend'}),null);
});
