import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const edit=(ui,selector,value,event='change')=>{const e=ui.$(selector);if(typeof value==='boolean')e.checked=value;else e.value=value;e.dispatchEvent(new ui.win.Event(event,{bubbles:true}));};
const query=(ui,q)=>edit(ui,'#dishLookupInput',q,'input');
async function open(ui,s,q=''){ui.click('#dishLookup summary');await until(()=>ui.$('#dishLookup').open&&ui.$('#dishLookupCount').textContent.includes('dish'));edit(ui,'#dishServiceSelect',s);query(ui,q);}
const toggle='#dishSpecialDescriptionsToggle';
const row=(ui,id)=>ui.$(`#dishLookupResults [data-dish="${id}"]`);
test('explicit Happy Hour special rate scan hides contradictory regular burger details by default but one action restores the exact original',async()=>{
 const ui=await mount();try{await open(ui,'program:happy-hour-bar-bites','Voodoo Smash Burger');const url=ui.win.location.href;let burger=row(ui,'burger');assert.ok(burger);assert.match(burger.querySelector('.dish-program-rate').textContent,/\$9\.99.*single patty.*not the regular double-patty dish/i);let desc=burger.querySelector('.regular-dish-components');assert.equal(desc.hidden,true);assert.match(desc.textContent,/Regular menu: Double patty, yellow cheddar/i);assert.equal(ui.$(toggle).hidden,false);assert.match(ui.$(toggle).textContent,/Show regular dish descriptions/);assert.equal(ui.$(toggle).getAttribute('aria-pressed'),'false');
  assert.match(ui.$('#dishProgramPriceScope').textContent,/bar only.*Mon–Fri open–7 PM.*Mon–Thu 10 PM–close/i);ui.click(toggle);desc=row(ui,'burger').querySelector('.regular-dish-components');assert.equal(desc.hidden,false);assert.match(ui.$(toggle).textContent,/Hide regular dish descriptions/);assert.equal(ui.$(toggle).getAttribute('aria-pressed'),'true');assert.equal(ui.win.location.href,url);
  query(ui,'Gumbo Ya Ya');assert.equal(row(ui,'gumbo').querySelector('.regular-dish-components').hidden,false);ui.click(toggle);assert.equal(row(ui,'gumbo').querySelector('.regular-dish-components').hidden,true);
 }finally{ui.close();}
});
test('ordinary and typed special search retain existing details, program change resets scope and prime rib is not ordinary',async()=>{
 const ui=await mount();try{await open(ui,'program:fat-tuesdays','Blackened Chicken Po’ Boy');let boy=row(ui,'blackened-chicken-po-boy');assert.equal(boy.querySelector('.regular-dish-components').hidden,true);assert.match(boy.querySelector('.dish-program-rate').textContent,/confirm.*choice.*portion.*final price/i);ui.click(toggle);edit(ui,'#dishServiceSelect','Lunch');assert.equal(ui.$(toggle).hidden,true);assert.match(row(ui,'blackened-chicken-po-boy').textContent,/lettuce, tomato, NOLA remoulade/i);
  edit(ui,'#dishServiceSelect','program:fat-tuesdays');assert.equal(row(ui,'blackened-chicken-po-boy').querySelector('.regular-dish-components').hidden,true);
  edit(ui,'#dishServiceSelect','');query(ui,'Fat Tuesday Blackened Chicken');assert.equal(ui.$(toggle).hidden,true);assert.equal(row(ui,'blackened-chicken-po-boy').querySelector('.regular-dish-components').hidden,false);
  edit(ui,'#dishServiceSelect','program:prime-rib-thursday');query(ui,'Prime Rib Thursday');const prime=row(ui,'thursday-prime-rib');assert.match(prime.querySelector('.dish-program-rate').textContent,/\$25.*12 oz/i);assert.equal(prime.querySelector('.regular-dish-components'),null);assert.doesNotMatch(prime.textContent,/Regular menu: /);
 }finally{ui.close();}
});
test('optional regular descriptions never affect published rate practice, scope recovery or stale toggle guard',async()=>{
 const ui=await mount();try{await open(ui,'program:happy-hour-oysters','Raw Oysters');const price='#dishPriceStudyStart';assert.match(ui.$(price).textContent,/\(1\)/);ui.click(toggle);ui.click(price);assert.equal(ui.$(toggle).hidden,true);ui.click('[data-action="study-reveal"]');assert.match(ui.$('#studyAnswer').textContent,/4–7 PM.*minimum order 3/s);ui.click('[data-action="study-exit"]');assert.equal(ui.$(toggle).hidden,false);assert.equal(ui.$(toggle).getAttribute('aria-pressed'),'true');assert.equal(ui.win.document.activeElement,ui.$(price));
  const before=ui.win.location.href;ui.$('#dishServiceSelect').value='Dinner';ui.click(toggle);assert.equal(ui.win.location.href,before);assert.equal(ui.$(toggle).hidden,true);edit(ui,'#dishServiceSelect','program:happy-hour-oysters');assert.equal(ui.$(toggle).getAttribute('aria-pressed'),'false');
 }finally{ui.close();}
});
test('optional description view stays local through reload and pending global search cannot activate stale toggle',async()=>{
 let ui=await mount(),history;try{await open(ui,'program:happy-hour-bar-bites','Voodoo Smash Burger');ui.click(toggle);assert.equal(ui.$(toggle).getAttribute('aria-pressed'),'true');history=structuredClone(ui.win.history.state);assert.equal(new URL(ui.win.location.href).searchParams.has('specialDescriptions'),false);}finally{ui.close();}
 ui=await mount('',{initialHistory:history});try{await until(()=>ui.$('#dishLookup').open&&!ui.$(toggle).hidden);assert.equal(ui.$(toggle).getAttribute('aria-pressed'),'false');assert.equal(row(ui,'burger').querySelector('.regular-dish-components').hidden,true);const search=ui.$('#searchInput');search.value='Stella';search.dispatchEvent(new ui.win.Event('input',{bubbles:true}));assert.equal(ui.$(toggle).hidden,true);assert.equal(ui.$(toggle).disabled,true);ui.$(toggle).click();await until(()=>!ui.$(toggle).hidden);assert.equal(ui.$(toggle).getAttribute('aria-pressed'),'false');assert.equal(row(ui,'burger').querySelector('.regular-dish-components').hidden,true);
 }finally{ui.close();}
});
