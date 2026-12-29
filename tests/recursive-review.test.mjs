import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const { entries } = read('../data/drinks.json');
const audit = read('../data/flavor-audit.json');
const byId = new Map(entries.map(x => [x.id,x]));
test('new profile reviews have a dated evidence ledger and exact coverage, not blanket date changes', () => {
  const ledger = read('../audits/recursive-review.json');
  const latest = new Map(ledger.reviews.map(row => [row.id,row]));
  assert.equal(ledger.totalRecords, entries.length);
  assert.ok(latest.size >= 6);
  assert.equal(audit.recursiveReview.reviewedRecords, latest.size);
  assert.equal(ledger.reviews.filter(row=>row.outcome!=='added').length,ledger.baselineRecords);
  assert.equal(ledger.reviews.filter(row=>row.outcome==='added').length,audit.recursiveReview.addedRecords);
  for (const entry of entries) {
    const row = latest.get(entry.id);
    assert.equal(entry.research.flavorCheck.checkedAt, row?.checkedAt ?? '2026-10-03', entry.id);
    if (!row) continue;
    assert.equal(entry.research.reviewedAt, row.checkedAt);
    if (row.outcome === 'added') {
      assert.equal(row.before, null, row.id);
      assert.equal(entry.sourceRecord.addedAt, row.checkedAt, row.id);
      assert.ok(entry.sourceRecord.addedFrom, row.id);
    } else {
      assert.ok(['corrected','verified','partial','unresolved'].includes(row.outcome));
      assert.ok(row.before.tasting, row.id);
    }
    assert.ok(row.after.tasting, row.id);
    assert.deepEqual(row.after.tasting, entry.tasting);
    assert.ok(row.sources.length && row.remainingUncertainty, row.id);
    for (const source of row.sources) {
      assert.equal(source.accessed, row.checkedAt);
      assert.ok(source.supports);
      assert.ok(entry.research.sources.some(s => s.url === source.url && s.accessed === source.accessed));
    }
  }
});
test('first wine batch has stronger vintage or cuvee-specific evidence and no invented strength', () => {
  for (const id of ['belle-glos-clark-telephone','sterling-vintners','terrazas','opera-prima','boneshaker','3-finger-jack']) {
    const item = byId.get(id);
    assert.ok(item.research.reviewedAt >= '2026-12-22', id);
    assert.equal(item.strength.abv, undefined, id);
    assert.ok(item.research.flavorCheck.evidenceUrls.length);
    assert.ok(!item.tasting.aroma.some(t => /unverified reference/i.test(t)));
    if(id==='opera-prima'){
      assert.deepEqual(item.pairings.restaurant.map(p=>p.dishId),['frenchmen-fried-oysters','eggs','fried-chicken-lunch-special','cajun-fries-lunch-special','charred-broccolini-cauliflower','cajun-waffle-fries','tasso-ham-mac-cheese','wings']);
      assert.ok(item.pairings.restaurant.slice(2).every(p=>p.editorialReview?.checkedAt==='2026-12-25'&&p.conditional));
    }else if(['sterling-vintners','terrazas'].includes(id)){assert.deepEqual(item.pairings.restaurant.map(p=>p.dishId),['ribeye','burger','filet']);}else assert.equal(item.pairings.restaurant.length, 2);
  }
  assert.match(byId.get('belle-glos-clark-telephone').tasting.aroma.join(' '), /cranberry/i);
  assert.match(byId.get('sterling-vintners').tasting.finish, /dry/i);
  assert.match(byId.get('terrazas').tasting.aroma.join(' '), /violet/i);
  assert.match(byId.get('opera-prima').tasting.flavor.join(' '), /lychee/i);
  assert.match(byId.get('boneshaker').tasting.aroma.join(' '), /cocoa/i);
  assert.match(byId.get('3-finger-jack').tasting.finish, /long/i);
});

test('second spirit batch resolves missing sensory stages without assigning uncertain venue expressions', () => {
  const ids = ['iron-smoke-straight-bourbon-whiskey','widow-jane-lucky-thirteen','cynar-70-proof','corazon-tequila-blanco','ghost-blanco-tequila'];
  for (const id of ids) {
    const item = byId.get(id);
    assert.equal(item.research.reviewedAt >= '2026-12-23', true, id);
    assert.equal(item.pairings.restaurant.length, 2, id);
    assert.ok(item.research.flavorCheck.evidenceUrls.length, id);
  }
  assert.match(byId.get(ids[0]).tasting.finish, /applewood/i);
  assert.match(byId.get(ids[1]).tasting.finish, /oak/i);
  assert.ok(!byId.get(ids[1]).tags.includes('roasted peanut'));
  assert.equal(byId.get(ids[1]).strength.confirmation, 'label-required');
  assert.match(byId.get(ids[2]).tasting.finish, /caramel/i);
  assert.match(byId.get(ids[3]).research.profileLevel, /single estate/i);
  const ghost = byId.get(ids[4]);
  assert.match(ghost.tasting.aroma.join(' '), /agave/i);
  assert.match(ghost.research.profileLevel, /blanco/i);
  assert.equal(ghost.strength.confirmation, 'label-required');
  assert.match(ghost.research.ambiguityStatus, /expression/i);
  assert.ok(!ghost.research.caveats.some(s=>/unflavored Blanco and Ghost Spicy/i.test(s)));
});

test('every whiskey and spirit record has individual fresh evidence and unresolved identities remain truthful', () => {
 const ledger = read('../audits/recursive-review.json');
 const rows = new Map(ledger.reviews.map(r=>[r.id,r]));
 const spirits = entries.filter(x=>['Whiskey','Spirit'].includes(x.family));
 assert.equal(spirits.length,265);
 for(const d of spirits){
   const r=rows.get(d.id);
   assert.ok(r, d.id);
   assert.ok(r.checkedAt>='2026-12-23',d.id);
   assert.ok(r.sources.every(x=>x.accessed===r.checkedAt), d.id);
   assert.ok(r.remainingUncertainty,d.id);
   assert.deepEqual(r.after.tasting,d.tasting,d.id);
   if(r.outcome==='unresolved')assert.equal(d.research.confidence,'Low',d.id);
 }
 for(const id of ['james-e-pepper-1776-straight-rye','james-e-pepper-1776-bourbon']) assert.equal(byId.get(id).strength.abv,50);
 assert.equal(byId.get('old-charter-oak-chinkapin-oak').strength.proof,93);
 assert.equal(byId.get('whistlepig-piggyback-6-year-rye').strength.abv,48.28);
 assert.equal(byId.get('luxardo-amaretto-di-saschira').strength.confirmation,'label-required');
});

test('December review covers every stored record and preserves recipe/strength uncertainty', () => {
 const ledger = read('../audits/recursive-review.json');
 const rows = new Map(ledger.reviews.map(r=>[r.id,r]));
 assert.equal(rows.size, entries.length);
 assert.equal(ledger.reviews.length, entries.length);
 assert.equal(audit.recursiveReview.remainingRecords, 0);
 for(const item of entries) {
   const row=rows.get(item.id);
   assert.ok(row, item.id);
   assert.ok(row.sources.every(s=>s.url.startsWith('https://')),item.id);
   if(['Cocktail','Mocktail'].includes(item.family)) {
     assert.match(item.research.tastingBasis,/ingredient|build/i,item.id);
     assert.equal(item.strength.abv,undefined,item.id);
   }
 }
 assert.match(byId.get('saint-vallencourt').research.resolution,/4\.25 oz, matching/);
 assert.ok(byId.get('the-big-lebowski').ingredients.some(s=>/coconut cream.*OR whipped cream/.test(s)));
 assert.ok(byId.get('breakfast-old-fashioned').ingredients.some(s=>/maple syrup.*OR brown sugar/.test(s)));
 for(const id of ['gris-gris-rita','jameoretto-sour'])assert.ok(rows.get(id).sources.some(s=>s.url==='https://munyonspawpaw.com/our-recipe/'));
});

test('new seasonal profile has its own evidence and no invented prior record, build or strength', () => {
  const entry = byId.get('the-grinch');
  assert.ok(entry);
  assert.equal(entry.menu.status,'listed');
  assert.equal(entry.menu.seasonal,true);
  assert.equal(entry.menu.checkedAt,'2026-12-23');
  assert.match(entry.research.tastingBasis,/ingredient.*expectation/i);
  assert.match(entry.research.ambiguityStatus,/whiskey.*bourbon/i);
  assert.equal(entry.strength.confirmation,'recipe-dependent');
  assert.equal(entry.strength.abv,undefined);
  assert.equal(entry.strength.proof,undefined);
  assert.deepEqual(entry.pairings.restaurant.map(p=>p.dishId),['chocolate','beignets']);
  assert.ok(entry.pairingReview.note);
  const ledger=read('../audits/recursive-review.json');
  const row=ledger.reviews.find(row=>row.id===entry.id);
  assert.equal(row.outcome,'added');
  assert.equal(row.before,null);
  assert.deepEqual(row.after.pairings.restaurant,[],'original historical review did not fabricate a pairing');
  assert.equal(ledger.baselineRecords,359);
  assert.equal(ledger.totalRecords,360);
  assert.equal(row.sources.length,2);
  assert.ok(row.sources.some(source=>source.url==='https://voodoobayou.com/menu/'));
  assert.ok(row.sources.some(source=>source.url==='https://voodoobayou.com/the-grinch-voodoo-bayous-limited-holiday-cocktail/'));
  assert.equal(entry.sourceRecord.addedAt,row.checkedAt);
});
