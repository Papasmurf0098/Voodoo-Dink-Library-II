import{readFileSync}from'node:fs';import{normalizeCatalog,getRelatedForReviewedDishes}from'../js/catalog.js';
const root=new URL('../',import.meta.url),entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root)))),listed=new Set(JSON.parse(readFileSync(new URL('data/food.json',root))).dishes.filter(d=>d.status==='listed').map(d=>d.id));
let contexts=0,over=0,total=0,max=0;const examples=[];
for(const entry of entries)for(const pair of entry.pairings?.restaurant||[]){
  if(!listed.has(pair.dishId))continue;
  const r=getRelatedForReviewedDishes(entries,entry,[pair.dishId],6);
  if(!r.scoped)continue;contexts++;
  if(r.eligibleCount>6){over++;total+=r.eligibleCount-6;if(r.eligibleCount>max){max=r.eligibleCount;examples.push({entry:entry.id,dish:pair.dishId,eligible:r.eligibleCount});}}
}
console.log(JSON.stringify({contexts,over,total,max,examples},null,2));
