import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const browse='[data-action="dish-browse-menu-nonalcoholic"]',back='[data-action="return-nonalcoholic-dish"]';
test('general non-alcoholic detour provides in-app exact return to original dish and query',async()=>{
 const ui=await mount('?dish=braised-green-beans&family=Wine&q=Pinot');try{
  assert.equal(ui.$(back).hidden,true);const href=ui.win.location.href,storage=JSON.stringify(ui.win.localStorage);
  ui.click(browse);const b=ui.$(back);assert.equal(b.hidden,false);assert.match(b.textContent,/Return to Braised Green Beans/i);
  assert.equal(ui.$('#resultCount').textContent,'11 profiles');
  ui.click(back);await until(()=>ui.win.location.href===href&&ui.$('#dishSelect').value==='braised-green-beans');
  assert.equal(ui.$('#searchInput').value,'Pinot');assert.match(ui.$('#stageTitle').textContent,/wine/i);
  assert.ok(ui.$(browse));assert.equal(ui.$(back).hidden,true);assert.equal(JSON.stringify(ui.win.localStorage),storage);
 }finally{ui.close();}
});
test('shared or modified general non-alcoholic results never expose stale detour action',async()=>{
 const direct=await mount('?menu=listed&strength=menu-nonalcoholic');
 try{assert.equal(direct.$(back).hidden,true);}finally{direct.close();}
 const ui=await mount('?dish=braised-green-beans');try{
  ui.click(browse);assert.equal(ui.$(back).hidden,false);
  const select=ui.$('#flavorSelect');select.value='Fruit';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  assert.equal(ui.$(back).hidden,true);const href=ui.win.location.href;
  ui.$(back).click();assert.equal(ui.win.location.href,href);
  assert.equal(ui.$('#dishSelect').value,'');
 }finally{ui.close();}
});
test('inspection of a general nonalcoholic profile returns to the same valid detour before the visible return',async()=>{
 const ui=await mount('?dish=oysters-rockefeller&family=Wine');try{
  const origin=ui.win.location.href;ui.click(browse);const detour=ui.win.location.href;
  assert.equal(ui.$(back).hidden,false);
  ui.click('#catalogDeck .card-open');await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='false');
  ui.click('.profile-back');await until(()=>ui.win.location.href===detour&&ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
  assert.equal(ui.$(back).hidden,false);
  ui.click(back);await until(()=>ui.win.location.href===origin&&ui.$('#dishSelect').value==='oysters-rockefeller');
  assert.equal(ui.$(back).hidden,true);
 }finally{ui.close();}
});
test('standalone or tampered history without a previous app entry never exposes a return control',async()=>{
 let saved,search;
 const ui=await mount('?dish=braised-green-beans');
 try{ui.click(browse);saved=JSON.parse(JSON.stringify(ui.win.history.state));search=ui.win.location.search;}
 finally{ui.close();}
 for(const history of [saved,{voodoo:{...saved.voodoo,nonalcoholicReturn:{dish:'fake',originRoute:'https://example.org/?dish=fake',targetRoute:'/library/'+search}}}]){
  const direct=await mount(search,{initialHistory:history});
  try{assert.equal(direct.win.history.length,1);assert.equal(direct.$(back).hidden,true);}
  finally{direct.close();}
 }
});
