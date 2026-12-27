import test from 'node:test';
import assert from 'node:assert/strict';
import {mount,until} from './app-fixture.mjs';
const action='#programFoodReferenceBack';
const field=(ui,id,value,type='change')=>{const n=ui.$(id);n.value=value;n.dispatchEvent(new ui.win.Event(type,{bubbles:true}));};
test('food lookup offers same exact beverage chart from its Happy Hour subgroup or Fat Tuesday menu context; Back retains local lookup and drink filters',async()=>{
 for(const [service,query,count] of [['program:happy-hour-oysters','happy hour menu',6],['program:fat-tuesdays','fat tuesday drinks',1]]){
  const ui=await mount('?family=Wine&dish=raw-oysters&q=riesling');try{
   await until(()=>!ui.$('#dishLookupJump').disabled&&!ui.$('#dishLookupJump').hidden);ui.click('#dishLookupJump');await until(()=>ui.$('#dishLookup').open);field(ui,'#dishServiceSelect',service);field(ui,'#dishLookupInput',service.includes('oysters')?'oysters':'wings','input');
   const original=ui.win.location.href,local=ui.$('#dishLookupInput').value,button=ui.$(action);assert.equal(button.hidden,false);assert.equal(button.dataset.action,'open-beverage-program-from-food');assert.match(button.textContent,new RegExp('\\('+count+' source row'));
   ui.click(action);assert.equal(ui.win.document.activeElement.id,'dailyDrinkReferenceTitle');assert.equal(ui.$('#searchInput').value,query);assert.equal(ui.$('#dishLookupInput').value,local);assert.equal(ui.$('#dishServiceSelect').value,service);assert.equal(ui.$('#dishSelect').value,'raw-oysters');assert.equal(new URL(ui.win.location.href).searchParams.get('family'),'Wine');assert.equal(ui.$('#dailyDrinkReferenceRows').children.length,count);
   assert.equal(button.dataset.action,'return-beverage-program-reference');const next=ui.win.location.href;ui.click(action);assert.equal(ui.win.location.href,next);
   ui.win.history.back();await until(()=>ui.win.location.href===original);assert.equal(ui.$('#searchInput').value,'riesling');assert.equal(ui.$('#dishLookupInput').value,local);assert.equal(ui.$('#dishServiceSelect').value,service);assert.equal(button.dataset.action,'open-beverage-program-from-food');
 }finally{ui.close();}
 }
});
test('food-source link is unavailable within Kids, allergen, add-on and regular price scopes or private drink collection',async()=>{
 const ui=await mount();try{await until(()=>!ui.$('#dishLookupJump').disabled&&!ui.$('#dishLookupJump').hidden);ui.click('#dishLookupJump');field(ui,'#dishServiceSelect','program:happy-hour');assert.equal(ui.$(action).hidden,false);
  for(const q of ['Kids Menu','allergen guides','$7']){field(ui,'#dishLookupInput',q,'input');assert.equal(ui.$(action).hidden,true,q);}
  field(ui,'#dishLookupInput','','input');ui.$('#dishRegularOptionsOnly').click();assert.equal(ui.$(action).hidden,true);
 }finally{ui.close();}
 const privateUI=await mount('?scope=favorites');try{await until(()=>!privateUI.$('#dishLookupJump').disabled&&!privateUI.$('#dishLookupJump').hidden);privateUI.click('#dishLookupJump');field(privateUI,'#dishServiceSelect','program:happy-hour');assert.equal(privateUI.$(action).hidden,true);}finally{privateUI.close();}
});
