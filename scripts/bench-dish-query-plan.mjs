import {performance} from 'node:perf_hooks';
import {readFileSync} from 'node:fs';
import {validateFood} from '../js/data.js';
import {searchDishes,DISH_LOOKUP_SERVICES,prepareDishSearch} from '../js/catalog.js';
// Synthetic catalog computation only, not browser/device input latency.
// Alternate order to reduce systematic warmup/load bias; every trace must match.
const food=validateFood(JSON.parse(readFileSync(new URL('../data/food.json',import.meta.url),'utf8')));
const queries=['r','ra','raw','raw o','raw oy','raw oyster','oyster','c','co','cor','corn','Corn Ribs','g','gu','gum','gumbo','caesar','pear','chicken','no-such-item',''];
const services=['',...DISH_LOOKUP_SERVICES];
const ordinary=q=>services.map(service=>searchDishes(food,q,service).map(d=>d.id));
const prepared=q=>{const p=prepareDishSearch(food,q);return services.map(service=>p.search(service).map(d=>d.id));};
const values=[[],[]];let equal=true;
for(let iteration=0;iteration<12;iteration++)for(const q of queries){let a,b;
  for(const mode of iteration%2?[1,0]:[0,1]){const start=performance.now(),result=(mode?prepared:ordinary)(q);if(iteration>1)values[mode].push(performance.now()-start);if(mode)b=result;else a=result;}
  equal&&=JSON.stringify(a)===JSON.stringify(b);
}
const stats=rows=>{const a=[...rows].sort((x,y)=>x-y);return{n:a.length,p50:+a[Math.floor(a.length*.5)].toFixed(3),p90:+a[Math.floor(a.length*.9)].toFixed(3)};};
console.log(JSON.stringify({services:services.length,equal,original:stats(values[0]),prepared:stats(values[1])}));
if(!equal)process.exitCode=1;
