import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { normalizeCatalog, getCategories } from '../js/catalog.js';
import { getStyleGuides, STYLE_GUIDES_CHECKED_AT } from '../js/style-guides.js';

test('general category guides map to actual catalog categories, not individual profiles or unrelated collections',()=>{
  const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('../data/drinks.json',import.meta.url),'utf8')));
  const guides=['Whiskey','Spirit','Wine','Beer'].flatMap(family=>getStyleGuides(family));
  assert.equal(guides.length,11);
  const originalGuideIds=['bourbon-rye','american-single-malt','scotch','irish','agave'];
  assert.equal(guides.filter(guide=>originalGuideIds.includes(guide.id)).length,5);
  assert.equal(entries.filter(entry=>getStyleGuides(entry.family,entry.category).some(guide=>originalGuideIds.includes(guide.id))).length,180);
  const mapped=entries.filter(entry=>getStyleGuides(entry.family,entry.category).length);
  assert.equal(mapped.length,285);
  const keys=new Set();
  for(const guide of guides){
    const categories=getCategories(entries,guide.family).map(category=>category.name);
    for(const category of guide.categories){
      assert.ok(categories.includes(category));
      const key=guide.family+'/'+category;
      assert.ok(!keys.has(key));
      keys.add(key);
      assert.deepEqual(getStyleGuides(guide.family,category),[guide]);
    }
    assert.ok(guide.points.length>=3);
    for(const source of guide.sources){
      assert.equal(new URL(source.url).protocol,'https:');
      assert.ok(source.title);
    }
  }
  assert.equal(keys.size,17);
  assert.deepEqual(getStyleGuides('All'),[]);
  assert.deepEqual(getStyleGuides('Whiskey','Whiskey flight'),[]);
  assert.deepEqual(getStyleGuides('Spirit','Mezcal unknown'),[]);
  assert.match(STYLE_GUIDES_CHECKED_AT,/^\d{4}-\d{2}-\d{2}$/);
});

test('style recall cards use exactly one authored prompt and existing answer per sourced guide point',async()=>{
  const {getStyleStudyCards}=await import('../js/style-guides.js');
  const families=['Whiskey','Spirit','Wine','Beer'];
  const cards=families.flatMap(family=>getStyleStudyCards(family));
  assert.equal(cards.length,46);
  assert.equal(new Set(cards.map(card=>card.id)).size,cards.length);
  assert.equal(new Set(cards.map(card=>card.question)).size,cards.length);
  for(const family of families){
    for(const guide of getStyleGuides(family)){
      for(const category of guide.categories){
        const scoped=getStyleStudyCards(family,category);
        assert.equal(scoped.length,guide.points.length);
        for(const [index,card] of scoped.entries()){
          assert.equal(card.id,guide.id+':'+index);
          assert.equal(card.answer,guide.points[index][1]);
          assert.equal(card.label,guide.points[index][0]);
          assert.deepEqual(card.sources,guide.points[index][2] || guide.sources);
          assert.ok(card.question.endsWith('?'));
          assert.notEqual(card.question,card.answer);
        }
      }
    }
  }
  assert.deepEqual(getStyleStudyCards('Cocktail'),[]);
});

test('U.S. bourbon and rye label teaching is matched only to explicit stored name terms with exact point sources',async()=>{
  const {getWhiskeyLabelTerms,getStyleStudyCards}=await import('../js/style-guides.js');
  assert.equal(typeof getWhiskeyLabelTerms,'function');
  const entries=normalizeCatalog(JSON.parse(readFileSync(new URL('../data/drinks.json',import.meta.url),'utf8')));
  const name='henry-mckenna-single-barrel-bottled-in-bond-10-year';
  const terms=getWhiskeyLabelTerms(entries.find(entry=>entry.id===name));
  assert.deepEqual(terms.map(x=>x.label),['Bottled in bond','Age statement','Single barrel vs. small batch']);
  const cards=getStyleStudyCards('Whiskey','Bourbon');
  for(const term of terms) assert.deepEqual(term,cards.find(card=>card.id===term.id));
  assert.equal(terms[0].sources.length,1);
  assert.match(terms[0].sources[0].url,/subpartF/);
  assert.match(terms[1].sources[0].url,/sec5-74/);
  assert.ok(terms[2].sources.every(source=>source.url.includes('fourrosesbourbon.com')));
  assert.deepEqual(getWhiskeyLabelTerms({family:'Whiskey',category:'Scotch whisky',name:'Single Barrel 10 Year'}),[]);
  assert.deepEqual(getWhiskeyLabelTerms({family:'Whiskey',category:'Bourbon',name:'Plain reference',aliases:['Single Barrel'],research:{note:'Bottled in bond'}}),[]);
  assert.deepEqual(getWhiskeyLabelTerms({family:'Whiskey',category:'Bourbon',name:'100 Year Anniversary release'}),[]);
  assert.equal(entries.filter(entry=>getWhiskeyLabelTerms(entry).length).length,48);
});
