import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';import {mount,until} from './app-fixture.mjs';
const cases=[
 ['How many ounces is Filet at dinner?',/8 oz.*regular Dinner/i,/8 oz.*Dinner regular/i],
 ['How much is Raw Oysters at lunch?',/Lunch.*\$15\.99 half dozen/i,/\$15\.99 half dozen.*\$24\.99 dozen/is],
 ['Is Avocado Toast on the brunch menu?',/Avocado Toast.*recorded Brunch listing/i,/Avocado Toast.*recorded Brunch listing/is],
 ['Does Avocado Toast list bacon at brunch?',/mentions “bacon”.*may be an option/is,/optional bacon.*not.*allergen/is],
 ['Compare prices of Filet at dinner and Avocado Toast at brunch',/Filet.*Dinner.*Avocado Toast.*Brunch/is,/Filet.*\$49\.99.*Avocado Toast.*\$20/is]
];
test('five exact ordinary meal shortcuts appear under Menu and dishes, preserving every previous ID and wording',async()=>{
 const u=await mount('?family=Wine&dish=raw-oysters');try{
  const h=u.$('#searchQuestionHelp'),all=[...h.querySelectorAll('[data-action="search-question-example"]')],group=h.querySelector('.search-question-group'),buttons=[...group.querySelectorAll('[data-action="search-question-example"]')];
  const prior=all.filter(b=>Number(b.dataset.example)<67).map(b=>[Number(b.dataset.example),b.textContent]).sort((a,b)=>a[0]-b[0]);
  assert.equal(prior.length,67);assert.equal(createHash('sha256').update(JSON.stringify(prior)).digest('hex'),'d2ae494babbd14517bb25687a72026d3bb5a41663d7c8a54300331988f37b5b0');
  assert.equal(all.length,76);assert.equal(new Set(all.map(b=>b.dataset.example)).size,76);assert.equal(h.querySelectorAll('.search-question-group').length,3);
  assert.deepEqual(buttons.slice(4).map(b=>[Number(b.dataset.example),b.textContent]),cases.map(([q],i)=>[67+i,q]));
  assert.equal(group.querySelector('.search-question-explanation').open,false);
 }finally{u.close();}
});
test('each new meal guide shortcut runs the exact question without opening a profile or changing drink scope',async()=>{
 for(const [i,[q,preview,reader]] of cases.entries()){
  const u=await mount('?family=Wine&dish=raw-oysters');try{
   u.click('#searchQuestionHelp summary');const help=u.$('#searchQuestionHelp'),b=help.querySelector('[data-example="'+(67+i)+'"]');assert.ok(b,q);b.click();
   assert.equal(help.open,false);assert.equal(u.$('#searchInput').value,q);assert.equal(u.$('#profileLayer').classList.contains('is-open'),false);
   await until(()=>!u.$('#foodProgramQueryJump').hidden);assert.match(u.$('#foodProgramQueryJump').textContent,preview,q);
   assert.equal(u.$('#dishNamedPriceReference').hidden,true);
   u.click('#foodProgramQueryJump');const panel=u.$('#dishNamedPriceReference');assert.equal(panel.hidden,false);assert.match(panel.textContent,reader,q);
   assert.ok(panel.querySelector('a[href="https://voodoobayou.com/menu/"]'));assert.equal(u.$('#dishSelect').value,'raw-oysters');assert.equal(new URL(u.win.location.href).searchParams.get('family'),'Wine');
  }finally{u.close();}
 }
});
