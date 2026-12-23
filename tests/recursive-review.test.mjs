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
  for (const entry of entries) {
    const row = latest.get(entry.id);
    assert.equal(entry.research.flavorCheck.checkedAt, row?.checkedAt ?? '2026-10-03', entry.id);
    if (!row) continue;
    assert.equal(entry.research.reviewedAt, row.checkedAt);
    assert.ok(['corrected','verified','partial','unresolved'].includes(row.outcome));
    assert.ok(row.before.tasting && row.after.tasting);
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
    assert.equal(item.pairings.restaurant.length, 2);
  }
  assert.match(byId.get('belle-glos-clark-telephone').tasting.aroma.join(' '), /cranberry/i);
  assert.match(byId.get('sterling-vintners').tasting.finish, /dry/i);
  assert.match(byId.get('terrazas').tasting.aroma.join(' '), /violet/i);
  assert.match(byId.get('opera-prima').tasting.flavor.join(' '), /lychee/i);
  assert.match(byId.get('boneshaker').tasting.aroma.join(' '), /cocoa/i);
  assert.match(byId.get('3-finger-jack').tasting.finish, /long/i);
});
