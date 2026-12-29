// A classic-script compatible validation boundary shared by the page and worker.
// No parsing, storage or network side effects.
(() => {
  const families = Object.freeze(['Whiskey', 'Wine', 'Spirit', 'Cocktail', 'Beer', 'RTD', 'Mocktail', 'Soft Drink', 'Water']);
  function strings(value) { return value == null || (Array.isArray(value) && value.every((item) => typeof item === 'string')); }
  function object(value) { return value == null || (typeof value === 'object' && !Array.isArray(value)); }
  function textFields(record,fields) { return fields.every(key=>record?.[key]==null||typeof record[key]==='string'); }
  function booleanFields(record,fields) { return fields.every(key=>record?.[key]==null||typeof record[key]==='boolean'); }
  function hasText(value) { return typeof value==='string'&&Boolean(value.trim()); }
  function boundedNumber(value,maximum) { return value==null||(Number.isFinite(value)&&value>=0&&value<=maximum); }
  function menuStatus(value) { return value==null||['listed','not-found'].includes(value); }
  // Validate fields the active UI consumes. Optional unknowns stay unknown;
  // archival sourceRecord/prior evidence is retained without reinterpretation.
  function checkActiveProfile(entry) {
    if(!textFields(entry,['producer','subtype','varietal','duplicateOf'])||
       !textFields(entry.origin,['country','region','display'])||
       !textFields(entry.tasting,['body','finish'])||
       !textFields(entry.strength,['abvDisplay','proofDisplay','display','confirmation','note'])||
       !boundedNumber(entry.strength?.abv,100)||!boundedNumber(entry.strength?.proof,200)||
       !textFields(entry.menu,['status','sourceUrl','checkedAt','availability','displayName','note','addedAt'])||
       !menuStatus(entry.menu?.status)||!booleanFields(entry.menu,['seasonal'])||
       !textFields(entry.research,['reviewedAt','confidence','profileLevel','ambiguityStatus','tastingBasis','resolution','conflictsFound'])||
       !textFields(entry.research?.flavorCheck,['checkedAt','status','summary'])||
       !textFields(entry.pairingReview,['reviewedAt','basis','rulesCheckedAt','note'])||
       !booleanFields(entry.pairingReview,['conditional'])) throw new Error(`Invalid active profile fields for ${entry.name}.`);
    const pairIds=new Set();
    for(const pair of entry.pairings?.restaurant||[]){
      if(!hasText(pair.dishId)||!hasText(pair.name)||pairIds.has(pair.dishId)||
         !textFields(pair,['reason','sourceUrl'])||!booleanFields(pair,['conditional'])||
         !object(pair.editorialReview)||!textFields(pair.editorialReview,['checkedAt','kind','drinkSourceUrl','foodSourceUrl','principleSourceUrl','drinkFacts','dishFacts','scope']))
        throw new Error(`Invalid pairing reference for ${entry.name}.`);
      pairIds.add(pair.dishId);
    }
    for(const source of entry.research?.sources||[]){
      if(!textFields(source,['url','title','type','supports','accessStatus','accessed','sourceDate','checkedAt','fetchStatus']))
        throw new Error(`Invalid source reference for ${entry.name}.`);
    }
  }

  function checkCatalog(payload) {
    if (!Array.isArray(payload?.entries) || !payload.entries.length) throw new Error('The drink catalog is empty or invalid.');
    const ids = new Set();
    for (const entry of payload.entries) {
      if (!entry || !['id', 'name', 'family', 'category'].every((key) => typeof entry[key] === 'string' && entry[key].trim())
        || !families.includes(entry.family) || ids.has(entry.id)) throw new Error('The drink catalog contains invalid profiles.');
      ids.add(entry.id);
      for (const field of ['tasting', 'pairings', 'research', 'whiskey', 'origin', 'strength', 'menu', 'sourceRecord', 'pairingReview']) {
        if (!object(entry[field])) throw new Error(`Invalid ${field} for ${entry.name}.`);
      }
      for (const value of [entry.aliases, entry.ingredients, entry.tags, entry.signatureTraits, entry.tasting?.aroma, entry.tasting?.flavor, entry.whiskey?.displayTags, entry.whiskey?.styleTerms, entry.research?.caveats, entry.research?.sourceTypesConsulted, entry.research?.flavorCheck?.evidenceUrls]) {
        if (!strings(value)) throw new Error(`Invalid profile notes for ${entry.name}.`);
      }
      if (!object(entry.research?.flavorCheck) || (entry.research?.flavorCheck?.status != null && typeof entry.research.flavorCheck.status !== 'string')) throw new Error('Invalid flavor review.');
      for (const value of [entry.pairings?.restaurant, entry.research?.sources]) {
        if (value != null && (!Array.isArray(value) || value.some((item) => !item || !object(item)))) throw new Error(`Invalid references for ${entry.name}.`);
      }
      checkActiveProfile(entry);
    }
    for (const entry of payload.entries.filter((item) => item.duplicateOf)) {
      if (!payload.entries.some((canonical) => canonical.id === entry.duplicateOf && !canonical.duplicateOf)) throw new Error('The catalog contains an invalid profile redirect.');
    }
    return payload;
  }

  function checkedServiceEvidence(value) {
    return value == null || (Array.isArray(value) && value.every(row=>{
      if(!row||!object(row)||!['label','detail','sourceUrl','checkedAt'].every(key=>hasText(row[key])))return false;
      if(row.aliases!=null&&(!Array.isArray(row.aliases)||!row.aliases.every(hasText)))return false;
      try{const url=new URL(row.sourceUrl);return url.protocol==='https:'&&Boolean(url.hostname);}catch{return false;}
    }));
  }
  // A prior menu note is display-only, never current ingredients or
  // special-program membership. Older menus may omit it.
  function checkedHistoricalMenuContext(value) {
    return checkedServiceEvidence(value) && (value==null||value.every(row=>/^\d{4}-\d{2}-\d{2}$/.test(row.checkedAt)));
  }
  // Regular ordering choices never participate in special-program
  // membership, base ingredients or pairings. Older menus may omit them.
  function checkedRegularOptions(dish) {
    const row=dish.regularOptions;
    if(row==null)return true;
    if(!object(row)||dish.status!=='listed'||dish.service!=='Lunch / Dinner'||row.scope!=='Lunch / Dinner'||
      !Array.isArray(row.addOns)||!row.addOns.length||!row.addOns.every(hasText)||
      new Set(row.addOns).size!==row.addOns.length||
      (row.request!=null&&!hasText(row.request))||!hasText(row.sourceUrl)||
      !hasText(row.checkedAt)||!/^\d{4}-\d{2}-\d{2}$/.test(row.checkedAt))return false;
    try{return new URL(row.sourceUrl).protocol==='https:';}catch{return false;}
  }
  function checkFood(payload) {
    const dishes = payload?.dishes;
    if (!Array.isArray(dishes) || !dishes.length) throw new Error('The food menu is empty or invalid.');
    const ids = new Set();
    for (const dish of dishes) {
      if (!dish || !hasText(dish.id) || !hasText(dish.name) || ids.has(dish.id) ||
          !textFields(dish,['components','service','menuSection','sourceUrl','checkedAt','status','note','replacedBy','addedAt']) ||
          !menuStatus(dish.status)||!strings(dish.aliases)||!checkedServiceEvidence(dish.serviceEvidence)||!checkedHistoricalMenuContext(dish.historicalMenuContext)||!checkedRegularOptions(dish)) throw new Error('The food menu contains invalid dishes.');
      ids.add(dish.id);
    }
    const current=new Set(dishes.filter(dish=>dish.status!=='not-found').map(dish=>dish.id));
    if(!current.size)throw new Error('The food menu contains no current dishes.');
    for(const dish of dishes){
      if(dish.replacedBy!=null&&(!hasText(dish.replacedBy)||dish.status!=='not-found'||!current.has(dish.replacedBy)))
        throw new Error('The food menu contains an invalid dish redirect.');
    }
    return dishes;
  }

  globalThis.VoodooDataSchema = Object.freeze({ families, checkCatalog, checkFood });
})();
