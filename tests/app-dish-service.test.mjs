import {EXPECTED_ACTIVE_DISH_COUNT,expectedServiceCount} from './food-expectations.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {root,mount,until} from './app-fixture.mjs';
import {validateFood} from '../js/data.js';
import {searchDishes} from '../js/catalog.js';
const food=validateFood(JSON.parse(readFileSync(new URL('data/food.json',root),'utf8')));
test('service filter matches only recorded service, with overlapping lunch/dinner and dessert scope',()=>{
 assert.equal(searchDishes(food,'','Brunch').length,expectedServiceCount('Brunch'));
 assert.equal(searchDishes(food,'','Lunch').length,expectedServiceCount('Lunch'));
 assert.equal(searchDishes(food,'','Dinner').length,expectedServiceCount('Dinner'));
 assert.equal(searchDishes(food,'','Dessert').length,expectedServiceCount('Dessert'));
 assert.ok(searchDishes(food,'eggs','Brunch').some(d=>d.id==='eggs-sardou'));
 assert.ok(!searchDishes(food,'eggs','Brunch').some(d=>d.id==='eggs'));
 assert.deepEqual(searchDishes(food,'benedict','Brunch').map(d=>d.id).sort(),['bacon-benedict','crab-benedict','crawfish-benedict']);
 assert.equal(searchDishes(food,'benedict','Dinner').length,0);
 assert.equal(searchDishes(food,'','unknown').length,0);
});
test('one service selection narrows only prospective dish lookup and combines with query and matching drinks',async()=>{
 const ui=await mount('?dish=roast-chicken&family=Wine');
 try{
  const url=ui.win.location.href,before=ui.$('#resultCount').textContent;
  ui.click('#dishLookup summary');await until(()=>ui.$('#dishLookupResults').children.length===8);
  const service=ui.$('#dishServiceSelect');assert.ok(service);
  assert.equal(service.value,'');assert.match(service.options[0].textContent,new RegExp('Any service \\('+EXPECTED_ACTIVE_DISH_COUNT+'\\)'));
  assert.match([...service.options].find(o=>o.value==='Brunch').textContent,new RegExp('Brunch \\('+expectedServiceCount('Brunch')+'\\)'));
  service.value='Brunch';service.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  assert.match(ui.$('#dishLookupCount').textContent,new RegExp(expectedServiceCount('Brunch')+' dishes'));
  assert.equal(ui.$('#dishSelect').value,'roast-chicken');assert.equal(ui.win.location.href,url);assert.equal(ui.$('#resultCount').textContent,before);
  const input=ui.$('#dishLookupInput');input.value='benedict';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  assert.match(ui.$('#dishLookupCount').textContent,/3 dishes/);
  assert.match([...service.options].find(o=>o.value==='Dinner').textContent,/Dinner \(0\)/);
  ui.click('#dishMatchesOnly');
  assert.match(ui.$('#dishLookupCount').textContent,/1 dish/);
  assert.match([...service.options].find(o=>o.value==='Brunch').textContent,/Brunch \(1\)/);
  assert.equal(ui.$('#dishLookupResults').children[0].dataset.dish,'bacon-benedict');
  assert.equal(ui.win.location.href,url);
  ui.click('[data-action="choose-dish"][data-dish="bacon-benedict"]');
  assert.equal(ui.$('#dishSelect').value,'bacon-benedict');assert.equal(ui.$('#resultCount').textContent,'2 profiles');
  assert.equal(new URL(ui.win.location.href).searchParams.get('family'),'Wine');
  ui.click('#dishLookup summary');await until(()=>ui.win.document.activeElement.id==='dishLookupInput');
  assert.equal(service.value,'Brunch');assert.equal(input.value,'benedict');assert.equal(ui.$('#dishMatchesOnly').checked,true);
 }finally{ui.close();}
});

test('empty dish lookup offers counted narrow recoveries without changing active drink filters or dish',async()=>{
 const ui=await mount('?dish=roast-chicken&family=Wine');
 try{
  const route=ui.win.location.href,before=ui.$('#resultCount').textContent;
  ui.click('#dishLookup summary');await until(()=>ui.$('#dishLookupResults').children.length===8);
  const input=ui.$('#dishLookupInput'),service=ui.$('#dishServiceSelect'),only=ui.$('#dishMatchesOnly');
  const setQuery=value=>{input.value=value;input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));};
  const setService=value=>{service.value=value;service.dispatchEvent(new ui.win.Event('change',{bubbles:true}));};
  const action=name=>ui.$('[data-action="dish-lookup-recover"][data-recovery="'+name+'"]');
  setService('Dinner');setQuery('benedict');
  assert.equal(ui.$('#dishLookupEmpty').hidden,false);assert.match(ui.$('#dishLookupEmpty').textContent,/no recorded dishes/i);
  assert.match(action('service').textContent,/all services \(3\)/i);
  assert.match(action('query').textContent,new RegExp('clear dish search \\('+expectedServiceCount('Dinner')+'\\)','i'));
  assert.equal(action('include').hidden,true);
  ui.click('[data-action="dish-lookup-recover"][data-recovery="service"]');
  assert.equal(service.value,'');assert.equal(input.value,'benedict');assert.equal(ui.win.document.activeElement,service);
  assert.match(ui.$('#dishLookupCount').textContent,/3 dishes/);assert.equal(ui.$('#dishLookupEmpty').hidden,true);
  assert.equal(ui.win.location.href,route);assert.equal(ui.$('#resultCount').textContent,before);
  setService('Brunch');setQuery('crawfish benedict');ui.click('#dishMatchesOnly');
  assert.match(ui.$('#dishLookupEmpty').textContent,/Turn off.*Only dishes with matching drinks/is);
  assert.match(action('include').textContent,/include.*\(1\)/i);
  assert.equal(action('service').hidden,true);
  ui.click('[data-action="dish-lookup-recover"][data-recovery="include"]');
  assert.equal(only.checked,false);assert.equal(service.value,'Brunch');assert.equal(input.value,'crawfish benedict');
  assert.equal(ui.win.document.activeElement,only);assert.match(ui.$('#dishLookupCount').textContent,/1 dish/);
  setQuery('not on this menu');
  assert.match(action('query').textContent,new RegExp('clear dish search \\('+expectedServiceCount('Brunch')+'\\)','i'));
  ui.click('[data-action="dish-lookup-recover"][data-recovery="query"]');
  assert.equal(input.value,'');assert.equal(ui.win.document.activeElement,input);
  assert.match(ui.$('#dishLookupCount').textContent,new RegExp(expectedServiceCount('Brunch')+' dishes'));assert.equal(service.value,'Brunch');
  assert.equal(ui.win.location.href,route);assert.equal(ui.$('#dishSelect').value,'roast-chicken');
  assert.equal(ui.$('#resultCount').textContent,before);
 }finally{ui.close();}
});

test('when no single lookup change recovers any dish, reset only local lookup constraints',async()=>{
 const ui=await mount('?dish=roast-chicken&family=Wine&q=not-a-drink');
 try{
  ui.click('#dishLookup summary');await until(()=>ui.$('#dishLookupResults').children.length===8);
  const input=ui.$('#dishLookupInput'),service=ui.$('#dishServiceSelect'),only=ui.$('#dishMatchesOnly');
  service.value='Brunch';service.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  input.value='unknown dish';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  ui.click('#dishMatchesOnly');
  const reset=ui.$('[data-action="dish-lookup-recover"][data-recovery="reset"]');
  assert.ok(!reset.hidden);assert.match(reset.textContent,new RegExp('reset dish lookup \\('+EXPECTED_ACTIVE_DISH_COUNT+'\\)','i'));
  const url=ui.win.location.href;
  ui.click('[data-action="dish-lookup-recover"][data-recovery="reset"]');
  assert.equal(input.value,'');assert.equal(service.value,'');assert.equal(only.checked,false);
  assert.equal(ui.$('#searchInput').value,'not-a-drink');assert.equal(ui.$('#dishSelect').value,'roast-chicken');
  assert.equal(ui.win.location.href,url);assert.equal(ui.$('#resultCount').textContent,'0 profiles');
  assert.match(ui.$('#dishLookupCount').textContent,new RegExp(EXPECTED_ACTIVE_DISH_COUNT+' dishes'));
 }finally{ui.close();}
});

test('menu group plural lookups find exact separate Benedict and Po Boy records without generic substring stemming',()=>{
 const ids=(q,s='')=>searchDishes(food,q,s).map(d=>d.id).sort();
 const benedicts=['bacon-benedict','crab-benedict','crawfish-benedict'];
 const boys=['blackened-chicken-po-boy','fried-oyster-po-boy','prime-rib-po-boy','shrimp-po-boy'];
 assert.deepEqual(ids('benedicts','Brunch'),benedicts);
 assert.deepEqual(ids('benedicts','Dinner'),[]);
 assert.deepEqual(ids('po boys','Lunch'),boys);
 assert.deepEqual(ids('po’ boys'),boys);
 assert.deepEqual(ids('poboys'),boys);
 assert.deepEqual(ids('shrimp po boys'),['shrimp-po-boy']);
 assert.deepEqual(ids('fish'),['redfish']);
 assert.deepEqual(ids('ham'),['tasso-ham-mac-cheese']);
});

test('native dish choices predict replacement counts and keep current selection through query changes',async()=>{
 const ui=await mount('?dish=roast-chicken&family=Wine');
 try{
  const select=ui.$('#dishSelect');
  const option=id=>[...select.options].find(o=>o.value===id);
  const selected=option('roast-chicken');
  assert.equal(select.value,'roast-chicken');
  assert.match(selected.textContent,new RegExp('\\('+parseInt(ui.$('#resultCount').textContent,10)+'\\)$'));
  assert.match(option('bacon-benedict').textContent,/Bacon Benedict · Brunch \(2\)$/);
  assert.match(option('crawfish-benedict').textContent,/Crawfish Benedict · Brunch \(0\)$/);
  const total=Number(option('').textContent.match(/\((\d+)\)$/)[1]);
  assert.ok(total>2);
  select.value='bacon-benedict';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  assert.equal(ui.$('#resultCount').textContent,'2 profiles');assert.equal(select.value,'bacon-benedict');
  const query=ui.$('#searchInput');query.value='not-a-drink';query.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  assert.equal(option('bacon-benedict').textContent,'Bacon Benedict · Brunch');
  assert.equal(option('').textContent,'Any dish');
  await until(()=>option('bacon-benedict').textContent.endsWith('(0)'));
  assert.equal(select.value,'bacon-benedict');assert.equal(ui.$('#resultCount').textContent,'0 profiles');
  query.value='';query.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  await until(()=>option('bacon-benedict').textContent.endsWith('(2)'));
  select.value='';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  assert.equal(parseInt(ui.$('#resultCount').textContent,10),total);
  assert.equal(select.value,'');assert.equal(new URL(ui.win.location.href).searchParams.get('family'),'Wine');
 }finally{ui.close();}
});

test('unavailable food suppresses dish counts until retained dish has actually loaded',async()=>{
 let blocked=true;
 const ui=await mount('?dish=roast-chicken&family=Wine',{fetch:async path=>path.includes('food')&&blocked?new Response('',{status:503}):new Response(readFileSync(new URL(path,root),'utf8'))});
 try{
  await until(()=>ui.$('[data-action="retry-food"]').disabled===false);
  assert.equal(ui.$('#dishSelect').disabled,true);assert.equal(ui.$('#dishSelect option').textContent,'Any dish');
  blocked=false;ui.click('[data-action="retry-food"]');
  await until(()=>ui.$('#dishSelect').disabled===false);
  assert.equal(ui.$('#dishSelect').value,'roast-chicken');
  assert.ok(ui.$('#dishSelect option[value="roast-chicken"]').textContent.endsWith('('+parseInt(ui.$('#resultCount').textContent,10)+')'));
 }finally{ui.close();}
});

test('zero pairing result offers exact narrow dish-only recovery before broadening other drink filters',async()=>{
 const ui=await mount('?dish=crawfish-benedict&family=Wine&q=rose');
 try{
  assert.equal(ui.$('#resultCount').textContent,'0 profiles');
  const button=ui.$('[data-action="clear-dish-only"]');
  const total=Number(ui.$('#dishSelect option[value=""]').textContent.match(/\((\d+)\)$/)[1]);
  assert.ok(total>0);
  assert.match(button.textContent,new RegExp('Clear dish only \\('+total+'\\)'));
  const broader=ui.$('.empty-state [data-action="browse-dish-all"]');
  assert.match(broader.textContent,/Browse all reviewed drinks for this dish \(3\)/);
  ui.click('[data-action="clear-dish-only"]');
  assert.equal(parseInt(ui.$('#resultCount').textContent,10),total);
  assert.equal(ui.$('#searchInput').value,'rose');assert.equal(ui.$('#dishSelect').value,'');
  assert.equal(new URL(ui.win.location.href).searchParams.get('family'),'Wine');
  assert.equal(ui.win.document.activeElement,ui.$('#resultCount'));
 }finally{ui.close();}
});

test('dish-only recovery never promises stale counts or silently clears unrelated restrictions',async()=>{
 const ui=await mount('?dish=crawfish-benedict&family=Wine&q=rose');
 try{
  const button=ui.$('[data-action="clear-dish-only"]');assert.ok(button);
  const input=ui.$('#searchInput');input.value='not-a-drink';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  assert.equal(button.hidden,true);
  button.click();
  await until(()=>!ui.$('[data-action="clear-dish-only"]'));
  assert.equal(ui.$('#dishSelect').value,'crawfish-benedict');assert.equal(ui.$('#searchInput').value,'not-a-drink');
  assert.equal(new URL(ui.win.location.href).searchParams.get('family'),'Wine');
 }finally{ui.close();}
});

test('open dish lookup restores search service matching preference and expanded rows on same-tab reload',async()=>{
 const route='?family=Wine';let checkpoint;
 const ui=await mount(route);
 try{
  ui.click('#dishLookup summary');await until(()=>ui.$('#dishLookupResults').children.length===8);
  const field=ui.$('#dishLookupInput'),service=ui.$('#dishServiceSelect');
  field.value='';field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
  service.value='Dinner';service.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  ui.click('#dishMatchesOnly');ui.click('[data-action="dish-lookup-more"]');
  assert.equal(ui.$('#dishLookupResults').children.length,16);
  ui.win.scrollTo({top:1600});
  ui.win.dispatchEvent(new ui.win.Event('pagehide'));
  checkpoint=JSON.parse(JSON.stringify(ui.win.history.state));
  assert.equal(ui.win.location.search,route);
  assert.equal(ui.win.localStorage.length,0,'lookup is not a persistent preference');
 }finally{ui.close();}
 const reload=await mount(route,{initialHistory:checkpoint});
 try{
  await until(()=>reload.$('#dishLookupResults').children.length===16);
  assert.equal(reload.$('#dishLookup').open,true);
  assert.equal(reload.$('#dishServiceSelect').value,'Dinner');
  assert.equal(reload.$('#dishMatchesOnly').checked,true);
  assert.equal(reload.win.scrollY,1600);
  assert.equal(reload.win.document.activeElement,reload.win.document.body,'reload must not activate the keyboard');
  const field=reload.$('#dishLookupInput');field.value='oyster';field.dispatchEvent(new reload.win.Event('input',{bubbles:true}));
  reload.win.dispatchEvent(new reload.win.Event('pagehide'));
  checkpoint=JSON.parse(JSON.stringify(reload.win.history.state));
 }finally{reload.close();}
 const second=await mount(route,{initialHistory:checkpoint});
 try{
  assert.equal(second.$('#dishLookupInput').value,'oyster');
  assert.equal(second.$('#dishServiceSelect').value,'Dinner');
  assert.equal(second.$('#dishMatchesOnly').checked,true);
  assert.equal(second.win.location.search,route);
  second.click('#dishLookup summary');second.win.dispatchEvent(new second.win.Event('pagehide'));
  checkpoint=JSON.parse(JSON.stringify(second.win.history.state));
 }finally{second.close();}
 const closed=await mount(route,{initialHistory:checkpoint});
 try{assert.equal(closed.$('#dishLookup').open,false);}finally{closed.close();}
});

test('malformed or unrelated dish lookup checkpoint cannot change fresh link or steal focus',async()=>{
 const incoming={voodoo:{collectionCheckpoint:true,scrollY:0,dishLookup:{route:'/library/?family=Wine',query:'oyster',service:'not a service',only:true,visible:Infinity}}};
 const ui=await mount('?family=Whiskey',{initialHistory:incoming});
 try{assert.equal(ui.$('#dishLookup').open,false);assert.equal(ui.$('#dishLookupInput').value,'');assert.equal(ui.$('#dishServiceSelect').value,'');}finally{ui.close();}
});

test('validated lookup checkpoint remains dormant while food menu is unavailable and restores after retry',async()=>{
 const route='?family=Wine',saved={route:'/library/'+route,query:'benedict',service:'Brunch',only:true,visible:8};
 const initialHistory={voodoo:{collectionCheckpoint:true,scrollY:0,dishLookup:saved}};
 let blocked=true;
 const ui=await mount(route,{initialHistory,fetch:async path=>path.includes('food')&&blocked?new Response('',{status:503}):new Response(readFileSync(new URL(path,root),'utf8'))});
 try{
  await until(()=>ui.$('[data-action="retry-food"]').disabled===false);
  assert.equal(ui.$('#dishLookup').hidden,true);
  ui.win.dispatchEvent(new ui.win.Event('pagehide'));
  assert.deepEqual(ui.win.history.state.voodoo.dishLookup,saved);
  blocked=false;ui.click('[data-action="retry-food"]');ui.$('#searchInput').focus();
  await until(()=>!ui.$('#dishLookup').hidden);
  assert.equal(ui.$('#dishLookup').open,true);
  assert.equal(ui.$('#dishLookupInput').value,'benedict');
  assert.equal(ui.$('#dishServiceSelect').value,'Brunch');
  assert.equal(ui.$('#dishMatchesOnly').checked,true);
  assert.equal(ui.$('#dishLookupResults').children.length,1);
  assert.equal(ui.$('#dishLookupResults').children[0].dataset.dish,'bacon-benedict');
  assert.equal(ui.win.document.activeElement,ui.$('#searchInput'));
 }finally{ui.close();}
});

test('dish lookup writes meaningful interactions before pagehide so browser reload can recover immediately',async()=>{
 const route='?family=Wine';let checkpoint;
 const ui=await mount(route);
 try{
  ui.click('#dishLookup summary');await until(()=>ui.$('#dishLookupResults').children.length===8);
  assert.equal(ui.win.history.state.voodoo.dishLookup?.route,'/library/'+route);
  const service=ui.$('#dishServiceSelect');service.value='Dinner';service.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
  assert.equal(ui.win.history.state.voodoo.dishLookup.service,'Dinner');
  ui.click('#dishMatchesOnly');assert.equal(ui.win.history.state.voodoo.dishLookup.only,true);
  ui.click('[data-action="dish-lookup-more"]');
  assert.equal(ui.win.history.state.voodoo.dishLookup.visible,16);
  checkpoint=JSON.parse(JSON.stringify(ui.win.history.state)); // No synthetic pagehide.
 }finally{ui.close();}
 const reloaded=await mount(route,{initialHistory:checkpoint});
 try{
  await until(()=>reloaded.$('#dishLookupResults').children.length===16);
  assert.equal(reloaded.$('#dishLookup').open,true);assert.equal(reloaded.$('#dishServiceSelect').value,'Dinner');assert.equal(reloaded.$('#dishMatchesOnly').checked,true);
  const input=reloaded.$('#dishLookupInput');input.value='oyster';input.dispatchEvent(new reloaded.win.Event('input',{bubbles:true}));
  await until(()=>reloaded.win.history.state.voodoo.dishLookup?.query==='oyster');
  reloaded.click('#dishLookup summary');await until(()=>reloaded.win.history.state.voodoo.dishLookup===null);
 }finally{reloaded.close();}
});
