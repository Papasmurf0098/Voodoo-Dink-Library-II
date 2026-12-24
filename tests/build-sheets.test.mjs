import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { COCKTAIL_BUILD_SHEETS, getBuildSheet } from '../js/build-sheets.js';
const root = new URL('../', import.meta.url);
const entries = JSON.parse(readFileSync(new URL('data/drinks.json', root), 'utf8')).entries;

test('25 cocktail profiles map to distinct original PDF pages; other families are untouched', () => {
  assert.equal(Object.keys(COCKTAIL_BUILD_SHEETS).length, 25);
  assert.equal(new Set(Object.values(COCKTAIL_BUILD_SHEETS).map((sheet) => sheet.page)).size, 25);
  assert.equal(readdirSync(new URL('assets/build-sheets/', root)).filter((name) => name.endsWith('.pdf')).length, 25);
  for (const [id, sheet] of Object.entries(COCKTAIL_BUILD_SHEETS)) {
    assert.equal(entries.find((entry) => entry.id === id)?.family, 'Cocktail', id);
    assert.match(sheet.href, /^\.\/assets\/build-sheets\/[a-z0-9-]+\.pdf$/);
    assert.equal(readFileSync(new URL(sheet.href, root)).subarray(0, 5).toString(), '%PDF-');
  }
  for (const entry of entries.filter((entry) => entry.family !== 'Cocktail')) assert.equal(getBuildSheet(entry), null);
});

test('missing builds and recipe versions are not replaced by similar cocktails', () => {
  const missing = entries.filter((entry) => entry.family === 'Cocktail' && !getBuildSheet(entry)).map((entry) => entry.id).sort();
  assert.deepEqual(missing, ['aperol-spritz', 'bellini', 'blantons-private-barrel-old-fashioned', 'bottomless-mimosa', 'boujie-mimosa', 'endless-bloody-mary', 'happy-hour-margarita', 'house-old-fashioned', 'the-grinch'].sort());
  assert.equal(COCKTAIL_BUILD_SHEETS['blanche-devereaux-vol-2'].page, 29);
  assert.equal(COCKTAIL_BUILD_SHEETS['blanche-devereaux-vol-3'].page, 4);
  assert.equal(COCKTAIL_BUILD_SHEETS['gris-gris-rita'].page, 6);
  assert.equal(COCKTAIL_BUILD_SHEETS['the-mixtress'].page, 10);
  assert.match(COCKTAIL_BUILD_SHEETS['the-big-lebowski'].note, /coconut cream/);
});

test('each original PDF has an independent text reference with separate ingredients, ice, presentation and build', () => {
  for (const [id,sheet] of Object.entries(COCKTAIL_BUILD_SHEETS)) {
    assert.ok(sheet.text, id);
    for (const key of ['ingredients','ice','presentation','build']) {
      assert.ok(Array.isArray(sheet.text[key]) && sheet.text[key].length, id+' '+key);
      assert.ok(sheet.text[key].every(line=>typeof line==='string' && line.trim()),id);
    }
  }
  const get=id=>COCKTAIL_BUILD_SHEETS[id].text;
  assert.deepEqual(get('saint-vallencourt').build,['4.25 oz Saint Vallencourt Batch','Whip Shake, Dirty Dump, Top with Pellet Ice']);
  assert.ok(get('breakfast-old-fashioned').ingredients.includes('1 Brown Sugar Cube'));
  assert.ok(get('the-big-lebowski').ingredients.includes('1 oz Whipped Cream'));
  assert.ok(get('turbo-lover-espresso-martini').ingredients.includes('0.5 Borghetti'));
  assert.ok(get('voodoo-child').ingredients.includes('0.25 Macallan 12'));
  assert.ok(get('verdita').ingredients.includes('.25 voz Cocchi Americano'));
  assert.deepEqual(get('frozen-hurricane').ingredients,['Papa’s Pilar Blonde','Hurricane Mix']);
  assert.deepEqual(get('frozen-hurricane').build,['Pour from Machine & Garnish']);
  assert.ok(get('blanche-devereaux-vol-2').build.some(x=>x.includes('2.75 oz BD')));
  assert.ok(get('blanche-devereaux-vol-3').build.some(x=>x.includes('1.75 oz Blanche Vol. 3')));
  assert.ok(!get('blanche-devereaux-vol-3').ingredients.some(x=>x.includes('St Germain')));
});

test('six reviewed recipe contrasts use exact original training lines and separate current menu reference scope',async()=>{
  const {getRecipeContrast}=await import('../js/build-sheets.js');
  assert.equal(typeof getRecipeContrast,'function');
  const expected={
    'the-big-lebowski':['difference',23],
    'breakfast-old-fashioned':['difference',22],
    'saint-vallencourt':['specificity',9],
    'snake-oil-saloon':['specificity',11],
    'gris-gris-rita':['specificity',6],
    'blanche-devereaux-vol-3':['menu-warning',4],
  };
  for(const e of entries){
    const contrast=getRecipeContrast(e);
    if(!expected[e.id]){assert.equal(contrast,null,e.id);continue;}
    assert.equal(contrast.kind,expected[e.id][0]);
    assert.equal(contrast.page,expected[e.id][1]);
    const sheet=getBuildSheet(e);
    assert.equal(contrast.href,sheet.href);
    assert.equal(contrast.menuUrl,'https://voodoobayou.com/menu/');
    assert.equal(contrast.checkedAt,'2026-12-23');
    for(const row of contrast.training) assert.ok(sheet.text[row.field].includes(row.line),e.id);
    assert.ok(contrast.training.length>=1);
    assert.ok(contrast.confirm);
  }
  assert.deepEqual(getRecipeContrast(entries.find(e=>e.id==='the-big-lebowski')).training.map(x=>x.line),['1 oz Whipped Cream','Powdered Nutmeg']);
  assert.equal(getRecipeContrast({family:'Whiskey',id:'the-big-lebowski',menu:{status:'listed'}}),null);
  assert.equal(getRecipeContrast({family:'Cocktail',id:'the-big-lebowski',menu:{status:'not-found'}}),null);
});
