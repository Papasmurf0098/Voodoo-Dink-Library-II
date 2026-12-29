import{readFileSync}from'node:fs';import{normalizeCatalog,getRelatedForReviewedDishes,createRelatedSelectionReader}from'../js/catalog.js';
const root=new URL('../',import.meta.url),entries=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root)))),listed=new Set(JSON.parse(readFileSync(new URL('data/food.json',root))).dishes.filter(d=>d.status==='listed').map(d=>d.id)),read=createRelatedSelectionReader(entries),shape=r=>JSON.stringify([r.entries.map(x=>x.id),[...r.reviewedIds],r.eligibleCount,r.scoped]);
let cases=0,queries=0,fail=0;
for(const origin of entries)for(const pair of origin.pairings?.restaurant||[]){
  if(!listed.has(pair.dishId))continue;
  const ids=[pair.dishId],first=getRelatedForReviewedDishes(entries,origin,ids,6);
  if(!first.scoped)continue;cases++;
  for(const limit of [6,12,Math.max(6,first.eligibleCount)]){
    queries++;if(shape(read(origin,ids,limit))!==shape(getRelatedForReviewedDishes(entries,origin,ids,limit)))fail++;
  }
}
console.log(JSON.stringify({cases,queries,fail},null,2));if(fail)process.exit(1);
