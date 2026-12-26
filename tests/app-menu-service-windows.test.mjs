import test from 'node:test';
import assert from 'node:assert/strict';
import {mount} from './app-fixture.mjs';
test('the existing cocktail section selector shows only the documented, dated service window for its chosen section',async()=>{
 const ui=await mount('?family=Cocktail&menuSection=happy-hour');
 try{
  const s=ui.$('#menuSectionScope');assert.match(s.textContent,/bar only.*Mon–Fri.*7 PM.*Mon–Thu.*10 PM.*close/i);
  assert.match(s.textContent,/2026-12-25.*confirm current service/i);
  const sel=ui.$('#menuSectionSelect');
  sel.value='brunch';sel.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  assert.match(s.textContent,/Sat–Sun.*open.*3 PM/i);
  assert.match(s.textContent,/bottomless.*2.hour limit/i);
  assert.doesNotMatch(s.textContent,/bar only/i);
  assert.equal(ui.$('#resultCount').textContent,'7 profiles');
  sel.value='spirit-forward';sel.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  assert.doesNotMatch(s.textContent,/3 PM|7 PM|10 PM|bar only|2.hour/i);
  assert.match(s.textContent,/not current hours or stock/i);
 }finally{ui.close();}
});
test('service brief shows source-dated happy hour or brunch context only for exact listed memberships',async()=>{
 const cases=[['frozen-bourbon-milk-punch',/Happy hour.*bar only.*7 PM/is],['shakeys-cajun-bloody-mary',/Brunch.*Sat–Sun.*3 PM/is]];
 for(const [id,re] of cases){
  const ui=await mount('?drink='+id);
  try{
   const s=ui.$('#profileMenuSections');assert.match(s.textContent,re);
   assert.match(s.textContent,/2026-12-25.*confirm current service/is);
   assert.match(s.textContent,/2026-12-24.*not confirmation of stock/is);
   if(id==='frozen-bourbon-milk-punch')assert.match(s.textContent,/\$8\.50 each.*Published price.*2026-12-26.*confirm current price/is);
   else {assert.match(s.textContent,/\$15.*Brunch cocktails.*2026-12-26/is);assert.doesNotMatch(s.textContent,/\$17\.99|\$18 per person/);}
  }finally{ui.close();}
 }
 const ui=await mount('?drink=the-grinch');try{assert.doesNotMatch(ui.$('#profileMenuSections').textContent,/bar only|3 PM|7 PM|10 PM/);}finally{ui.close();}
});

test('opening a menu section shows its dated service context before opening Refine and clears it with the scope',async()=>{
 const ui=await mount('?family=Cocktail&menuSection=happy-hour');
 try{
  assert.equal(ui.$('#filterToggle').getAttribute('aria-expanded'),'false');
  assert.match(ui.$('#stageSummary').textContent,/8 matching profiles.*Happy hour.*bar only.*7 PM.*2026-12-25.*confirm current service/i);
  assert.equal(ui.$('#resultCount').textContent,'8 profiles');
  ui.click('#filterToggle');const select=ui.$('#menuSectionSelect');
  select.value='after-dinner';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  assert.match(ui.$('#stageSummary').textContent,/5 matching profiles.*After-dinner drinks/i);
  assert.doesNotMatch(ui.$('#stageSummary').textContent,/bar only|7 PM|2026-12-25/);
  ui.click('[data-filter="menuSection"]');
  assert.doesNotMatch(ui.$('#stageSummary').textContent,/After-dinner|Happy hour|bar only/);
  assert.equal(ui.$('#resultCount').textContent,'34 profiles');
 }finally{ui.close();}
});
