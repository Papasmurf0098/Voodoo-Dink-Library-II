// Separate explicitly associated dated evidence from historical records.
// A repeated URL alone is not evidence that the older record was rechecked.
export function partitionSources(research = {}) {
  const review = research?.flavorCheck;
  const urls = new Set(review?.evidenceUrls || []);
  const current = [], historical = [];
  for (const source of research?.sources || []) {
    if (review?.checkedAt && source.accessed === review.checkedAt && urls.has(source.url)) current.push(source);
    else historical.push(source);
  }
  historical.sort((a,b) => String(b.accessed || '').localeCompare(String(a.accessed || '')));
  const matched = new Set(current.map(source => source.url));
  return { current, historical, unmatched: [...urls].filter(url => !matched.has(url)) };
}

export function accessStatusLabel(status) {
  return ({
    retrieved: 'Retrieved',
    'primary-reference-reverified': 'Reference rechecked',
    'primary-indexed-reference': 'Indexed excerpt only',
    'primary-reference-identity-unresolved': 'Identity unresolved',
    'identity-only-sensory-unresolved': 'Identity only; sensory evidence unresolved',
    'secondary-reference-only': 'Secondary reference only',
    'sensory-source-inaccessible': 'Sensory source inaccessible',
  })[status] || (status ? 'Recorded status: ' + String(status) : 'Access status not recorded');
}

export function reviewStatusLabel(status) {
  return ({
    'primary-reference-reverified': 'Primary reference rechecked',
    'independently-reverified-reference': 'Independent reference rechecked',
    'conditional-reference-reverified': 'Conditional reference rechecked',
    'source-checked-identity-unresolved': 'Identity unresolved · source checked',
    'unresolved-identity-or-composition': 'Identity or composition unresolved',
    'conditional-reference-reviewed': 'Conditional reference reviewed',
    'source-checked-partial-reference': 'Partial reference evidence',
    'conditional-expression-reference': 'Conditional expression reference',
    'primary-reference-identity-unresolved': 'Identity unresolved · primary reference',
    'reference-reverified': 'Reference rechecked',
    'recipe-and-menu-source-check': 'Recipe and menu sources checked',
    'menu-source-check': 'Menu sources checked',
    'recipe-reviewed-conditional': 'Conditional recipe review',
  })[status] || (status ? 'Recorded review: ' + String(status) : 'Review status not recorded');
}

// Dated independent sample observations, separate from the audited main
// catalog and its producer evidence. These exact references supply sensory
// detail lost when the earlier unsupported body/finish wording was removed;
// they do not establish the current formulation or venue pour. No generic
// brand or other expression may inherit the notes.
const INDEPENDENT_TASTING_REFERENCES = Object.freeze({
  'licor-43-original': {
    name:'Licor 43 Original', sampleYear:'2012', updatedAt:'2024-02-13',
    dateLabel:'2012 historical sample',
    sourceUrl:'https://www.diffordsguide.com/beer-wine-spirits/1632/licor-43-original',
    rows:[
      {stage:'Texture / palate',line:'Syrupy but balanced by spice; honey-like sweetness, vanilla, cocoa and a cooling mint impression.'},
      {stage:'Finish',line:'Vanilla and toffee, then darker cocoa and cooked fruit.'},
      {stage:'Aroma',line:'Vanilla custard character, with subtle cocoa and pepper.'},
    ],
  },
  'stgermain-elderflower-liqueur': {
    name:'St‑Germain Elderflower Liqueur', sampleYear:'2023',
    dateLabel:'2023 sample',
    sourceUrl:'https://www.diffordsguide.com/beer-wine-spirits/182/st-germain-elderflower-liqueur',
    rows:[
      {stage:'Aroma',line:'Delicate florals with peach, pear, grapefruit and lychee.'},
      {stage:'Texture / palate',line:'Light syrupiness, countered by bright lemon peel and acidity.'},
      {stage:'Finish',line:'Lingering elderflower with tart gooseberry and citrus.'},
    ],
  },
  'amaro-nonino-quintessentia': {
    name:'Amaro Nonino Quintessentia', sampleYear:null, updatedAt:'2026-03-02',
    dateLabel:'Review updated March 2026; sample date not stated',
    sourceUrl:'https://www.diffordsguide.com/beer-wine-spirits/6682/amaro-nonino-quintessentia',
    rows:[
      {stage:'Palate',line:'Apricot and saffron nuances; caramel and sweet orange offset by bitter gentian and quinine.'},
      {stage:'Finish',line:'Sweet caramel lingers against bitter herbs and subtle spice.'},
      {stage:'Aroma',line:'Sharp orange zest, apricot, dark caramel and herbal spice.'},
    ],
  },
});
export function getIndependentTastingReference(entry) {
  if(entry?.family!=='Spirit'||entry.duplicateOf||!Object.hasOwn(INDEPENDENT_TASTING_REFERENCES,entry.id))return null;
  const reference=INDEPENDENT_TASTING_REFERENCES[entry.id];
  return entry.name===reference.name?{...reference,checkedAt:'2026-12-24'}:null;
}
