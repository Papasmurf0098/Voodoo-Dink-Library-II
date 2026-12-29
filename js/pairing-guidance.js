// Editorial service guidance, not measured compatibility or dietary advice.
export const PAIRING_PRINCIPLES = [
  { title: 'WSET: food, wine and personal preference', url: 'https://www.wsetglobal.com/knowledge-centre/blog/2023/july/13/four-rules-to-masterful-food-and-wine-pairing' },
  { title: 'WSET: sweetness and chile heat', url: 'https://www.wsetglobal.com/knowledge-centre/blog/2020/december/21/winter-wine-and-food-matching' },
  { title: 'CraftBeer.com: IPA and spicy food', url: 'https://www.craftbeer.com/beer-and-food/science-says-youre-wrong-about-pairing-ipas-and-spicy-foods' },
];

const desserts = new Set(['chocolate', 'date-cake', 'elvis', 'beignets', 'holy-sunday']);
const sweetDishes = new Set([...desserts, 'waffles', 'banana-french-toast-sticks']);
const delicateDishes = new Set(['raw-oysters', 'wood-oysters', 'garden-district-ceviche', 'salmon-tartare', 'pear', 'roasted-peach-salad', 'eggs', 'crab']);
// These dishes explicitly list chile-bearing components; this is not an exhaustive heat rating.
const chileDishes = new Set(['gator', 'wings', 'garden-district-ceviche', 'fried-chicken', 'biscuits', 'etouffee', 'jambalaya', 'redfish', 'filet', 'ribeye', 'hanger-steak', 'wood-oysters', 'crawfish-benedict']);

export function pairingGuidance(entry, pair, {includeReferenceNote=true} = {}) {
  const notes = [];
  const spirit = ['Whiskey', 'Spirit'].includes(entry.family);
  const alcoholic = ['Whiskey', 'Spirit', 'Wine', 'Cocktail', 'Beer', 'RTD'].includes(entry.family);
  const hoppy = entry.family === 'Beer' && /\bIPA\b|\bindia pale ale\b|\bhops?\b/i.test([entry.subtype, ...(entry.tasting?.flavor || [])].join(' '));
  if (includeReferenceNote && (entry.pairingReview?.conditional || pair.conditional)) notes.push('Confirm the bottle or recipe first; this match uses the reference profile.');
  if (spirit && delicateDishes.has(pair.dishId)) notes.push('A neat spirit may overpower this dish. Consider a small taste with water or ice; dilution changes the profile.');
  if (alcoholic && chileDishes.has(pair.dishId)) notes.push(hoppy
    ? 'Hop bitterness and alcohol may intensify the chile heat; this is not a cooling pairing.'
    : 'Alcohol may intensify chile heat. Adjust the sauce or choose a nonalcoholic alternative if heat-sensitive.');
  if (sweetDishes.has(pair.dishId) && alcoholic) notes.push(spirit
    ? 'Sweet-smelling notes do not establish sugar content. Treat this as an aromatic match; the spirit may taste sharper beside a sweet dish.'
    : 'Check sweetness in the glass: a sweet dish can make a drier drink seem less fruity or more bitter.');
  return notes;
}

// Shared display is an exact-text partition, never an inference that two
// different cautions are equivalent. Leave nonshared notes in their source order.
export function splitSharedPairingCautions(first, second) {
  const firstSet = new Set(first), secondSet = new Set(second);
  return {
    shared: [...firstSet].filter(note => secondSet.has(note)),
    first: first.filter(note => !secondSet.has(note)),
    second: second.filter(note => !firstSet.has(note)),
  };
}

export function profileGuidance(entry) {
  if (!entry.pairings?.restaurant?.length) return '';
  const notes = ['Editorial suggestions, not restaurant endorsements or tested guarantees. Sauce, serving temperature, dilution and personal preference can change the match.'];
  if (['Whiskey', 'Spirit'].includes(entry.family)) notes.push('Fruit or citrus aromas do not establish acidity; vanilla or caramel aromas do not establish sweetness.');
  if (entry.menu?.status === 'not-found') notes.push('This is a retained reference drink, not a confirmed current menu option.');
  if (entry.menu?.seasonal) notes.push('Seasonal listing: confirm current service before recommending.');
  notes.push('Flavor notes are not ingredient or allergen declarations; confirm dietary needs with the venue.');
  return notes.join(' ');
}

// These are varied *examples* from already documented matches, not scores for
// food compatibility. Prioritize evidence clarity and distinct styles/reasons;
// keep all reviewed matches available in the ordinary catalog.
const exampleStyles = [
  ['Non-alcoholic menu option',['Mocktail','Soft Drink','Water']],
  ['Wine',['Wine']],
  ['Beer / ready-to-drink',['Beer','RTD']],
  ['Cocktail',['Cocktail']],
  ['Whiskey / spirit',['Whiskey','Spirit']],
];
export function pairingExamples(entries,dishId,limit=5,{preferItemEvidence=false}={}) {
  if (!dishId || limit<=0) return [];
  const candidates = entries.flatMap(entry=>{
    const pair=entry.pairings?.restaurant?.find(p=>p.dishId===dishId);
    const review=entry.research?.flavorCheck?.status;
    const style=exampleStyles.find(([,families])=>families.includes(entry.family))?.[0];
    if (!style || !pair?.reason?.trim() || entry.duplicateOf || entry.menu?.status!=='listed' || entry.menu?.seasonal
      || !['High','Medium'].includes(entry.research?.confidence)
      || !review || /unresolved|partial|inherited/i.test(review)) return [];
    return [{entry,pair,style,reasonKey:pair.reason.trim().replace(/\s+/g,' ').toLowerCase()}];
  }).sort((a,b)=>(preferItemEvidence?Number(Boolean(b.pair.editorialReview))-Number(Boolean(a.pair.editorialReview)):0) || Number(b.entry.research.confidence==='High')-Number(a.entry.research.confidence==='High') || a.entry.name.localeCompare(b.entry.name) || a.entry.id.localeCompare(b.entry.id));
  const categoryKey = choice=>choice.entry.family+'::'+choice.entry.category;
  const categoryLimit = new Set(candidates.map(categoryKey)).size>1 ? 2 : limit;
  const selected=[], ids=new Set(), reasons=new Set(), categories=new Map();
  const add=choice=>{
    if (!choice || selected.length>=limit || ids.has(choice.entry.id) || reasons.has(choice.reasonKey) || (categories.get(categoryKey(choice))||0)>=categoryLimit) return false;
    selected.push(choice);ids.add(choice.entry.id);reasons.add(choice.reasonKey);
    categories.set(categoryKey(choice),(categories.get(categoryKey(choice))||0)+1);
    return true;
  };
  for (const [style] of exampleStyles) add(candidates.find(choice=>choice.style===style && !reasons.has(choice.reasonKey)));
  for (const choice of candidates) if (!categories.has(categoryKey(choice))) add(choice);
  for (const choice of candidates) add(choice);
  return selected.map(({entry,pair,style})=>({entry,pair,style}));
}
