import './data-schema.js';
import { getBuildSheet } from './build-sheets.js';
import { getIndependentTastingReference, getProductStrengthReference, getAlternateStrengthReference, getWhiskeyMenuAvailabilityQualifier, partitionSources } from './provenance.js';

// Exact named cocktail placements on the retrieved venue menu. The brunch
// entries combine its Brunch Cocktails, Bottomless and Bubbles subsections;
// happy hour combines both named cocktail headings. No timing/price or stock
// inference, and no generic brand or bucket-to-single-product mapping.
export const COCKTAIL_MENU_SECTIONS_CHECKED_AT='2026-12-24';
// Dated program-level listing, separate from exact product/menu membership.
// Keep amounts and exceptions in their own reference, never infer a bottle,
// current price, actual service, portion, or promotion eligibility.
export const HAPPY_HOUR_RATE_REFERENCE=Object.freeze({
  checkedAt:'2026-12-26',
  sourceUrl:'https://voodoobayou.com/menu/',
  window:'Bar only · Mon–Fri open–7 PM · Mon–Thu 10 PM–close.',
  scope:'Published category rates, not confirmed current service. Confirm current prices, eligibility and actual portion.',
  rows:Object.freeze([
    Object.freeze(['Featured spirits (mixers listed)','$7.50 each']),
    Object.freeze(['Named Happy Hour cocktails','$8.50 each']),
    Object.freeze(['Named Happy Hour Old Fashioneds','$9.50 each']),
    Object.freeze(['Standard bar bites','$9.99']),
    Object.freeze(['Draft beers','$5']),
    Object.freeze(['House wines','$7']),
    Object.freeze(['Bourbon and whiskey group','Half off']),
  ]),
  exceptions:'Garden District Ceviche is listed separately at $12. Smoked wings: $1.30 listing, minimum order 3. Oysters: raw $1.55, wood-fired $2.30, fried $2.10 each; 4–7 PM, minimum order 3.',
});

// The venue's explicit section-window wording was rechecked separately. This
// is not a current opening/stock assertion or an inferred time for other menus.
export const COCKTAIL_SERVICE_WINDOWS_CHECKED_AT='2026-12-25';
export const COCKTAIL_SERVICE_WINDOWS=Object.freeze({
  'happy-hour':'Happy hour: bar only · Mon–Fri open–7 PM · Mon–Thu 10 PM–close.',
  brunch:'Brunch: Sat–Sun, open–3 PM. Bottomless options: 2-hour limit.',
});
export const COCKTAIL_MENU_SECTIONS=Object.freeze({
  cocktails:'Cocktails',
  'spirit-forward':'Spirit forward',
  frozen:'Frozen cocktails',
  brunch:'Brunch cocktails and bubbles',
  'after-dinner':'After-dinner drinks',
  'happy-hour':'Happy hour cocktails',
});
const MENU_SECTION_IDS={
  cocktails:['black-magic-lemonade','saint-vallencourt','verdita','gris-gris-rita','jameoretto-sour','snake-oil-saloon','blanche-devereaux-vol-3','lavender-love','bourbon-peach-tea','turbo-lover-espresso-martini','the-mixtress','the-grinch'],
  'spirit-forward':['voodoo-smoked-old-fashioned','espresso-old-fashioned','fortunate-son','blantons-private-barrel-old-fashioned'],
  frozen:['frozen-bourbon-milk-punch','frozen-hurricane'],
  brunch:['shakeys-cajun-bloody-mary','breakfast-old-fashioned','bottomless-mimosa','boujie-mimosa','endless-bloody-mary','bellini','aperol-spritz'],
  'after-dinner':['frozen-bourbon-milk-punch','turbo-lover-espresso-martini','the-big-lebowski','grasshopper','hooo-lawd'],
  'happy-hour':['black-magic-lemonade','frozen-hurricane','snake-oil-saloon','frozen-bourbon-milk-punch','happy-hour-margarita','voodoo-smoked-old-fashioned','house-old-fashioned','fortunate-son'],
};
export function getCocktailMenuSections(entry) {
  if(entry?.family!=='Cocktail'||entry.menu?.status!=='listed'||entry.duplicateOf)return [];
  return Object.keys(COCKTAIL_MENU_SECTIONS).filter(key=>MENU_SECTION_IDS[key].includes(entry.id));
}

// The location-linked wine list explicitly marks these eleven IDs. This
// is the named bottle program, not all wines or verified stock/vintage.
export const WINE_SPECIAL_CHECKED_AT='2026-12-26';
const MONDAY_WINE_IDS=new Set(['beeker','meiomi','sterling-vintners','boneshaker','thomas-schmitt','fleurs-de-prairie','proverb','wither-hills','barone-fini','opera-prima','moet-chandon']);
export const DAILY_BEVERAGE_SPECIAL_CHECKED_AT='2026-12-25';
const DAILY_BEVERAGE_RATE_CHECKED_AT='2026-12-26';
// Independent published group wording. These rows are never exact
// product prices or menu-section membership; a named product must retain its
// own separately audited identity and price evidence.
const dailyGroupRate=(label,rate,scope,programLabel)=>Object.freeze({label,rate,scope,programLabel,checkedAt:'2026-12-27',sourceUrl:'https://voodoobayou.com/menu/'});
export const DAILY_DRINK_GROUP_RATES=Object.freeze({
  bourbons:dailyGroupRate('All bourbons','Half off','Bourbon Bash Mondays; dine-in only. Confirm bottle eligibility.','Bourbon Bash Mondays'),
  oldFashioneds:dailyGroupRate('Voodoo Old Fashioneds','$6','Bourbon Bash Mondays; dine-in only. Exact expression not specified.','Bourbon Bash Mondays'),
  hurricanes:dailyGroupRate('Hurricanes','$6','Fat Tuesdays; dine-in only. Frozen version not specified.','Fat Tuesdays'),
  blackMagic:dailyGroupRate('Black Magic Lemonades','$5','Bourbon Bash Mondays; dine-in only.','Bourbon Bash Mondays'),
  brunch:dailyGroupRate('Bottomless Mimosas or Endless Bloody Marys','$17.99 (unit not restated)','Daily Specials · Brunch Special; dine-in only, Sat–Sun open–3 PM. Regular Brunch Bottomless separately lists $18 per person and a 2-hour limit. Confirm the current price, unit and terms.','Daily Specials · Brunch Special'),
  flights:dailyGroupRate('Monthly whiskey flight features','$35','Daily Specials · Whiskey Flights; dine-in listing. Flight contents, serving measures and specific weekday not specified.','Daily Specials · Whiskey Flights'),

});
export const BRUNCH_BUCKET_REFERENCE=Object.freeze({
  label:'High Noon buckets (5)',rate:'$20',programLabel:'Brunch Cocktails',scope:'Brunch Cocktails; Sat–Sun open–3 PM. Not bottomless. Included flavors not specified.',
  checkedAt:'2026-12-27',sourceUrl:'https://voodoobayou.com/menu/'
});
// Exact intent aliases only. A named drink, general whiskey flight query,
// and ordinary currency search must never silently become a program lookup.
const DAILY_DRINK_QUERY_GROUPS=Object.freeze({
  'daily drink specials':'all','daily beverage specials':'all','daily cocktail specials':'all','drink specials':'all',
  'bourbon bash':'monday','bourbon bash monday':'monday','bourbon bash mondays':'monday','bourbon bash drinks':'monday','monday drink specials':'monday',
  'fat tuesday drinks':'tuesday','fat tuesdays drinks':'tuesday','fat tuesday cocktails':'tuesday','tuesday drink specials':'tuesday',
  'brunch drink special':'brunch','brunch drink specials':'brunch','brunch daily drink special':'brunch',
  // Exact named variants of the published two-drink group. A plain drink
  // name or generic Brunch Special remains separate from this price.
  'mimosa brunch special':'brunch','bottomless mimosa brunch special':'brunch','endless bloody mary brunch special':'brunch',
  'brunch special mimosa':'brunch','brunch special bottomless mimosa':'brunch','brunch special endless bloody mary':'brunch',
  'brunch special for mimosa':'brunch','brunch special for bottomless mimosa':'brunch','brunch special for endless bloody mary':'brunch',
  'monthly whiskey flight':'flights','monthly whiskey flights':'flights','whiskey flight special':'flights',
  'high noon bucket':'bucket','high noon buckets':'bucket','brunch high noon bucket':'bucket',
  'happy hour':'happy-hour','happy hour menu':'happy-hour','happy hour prices':'happy-hour','happy hour drinks':'happy-hour','happy hour beverage prices':'happy-hour',
});
// Reuse the existing audited Happy Hour chart; no new evidence date or
// exact wine, draft, spirit expression or cocktail membership is inferred.
const happyHourBeverageScope=Object.freeze({
  'Featured spirits (mixers listed)':'Old Forester, Svedka Vodka, Planteray Rum and Corazon Tequila named; mixers listed; exact expressions and strength not specified.',
  'Named Happy Hour cocktails':'Named regular Happy Hour cocktail group, not all cocktails.',
  'Named Happy Hour Old Fashioneds':'Separate named Old Fashioned group, not every Old Fashioned.',
  'Draft beers':'Draft category, not bottled or canned beer.',
  'House wines':'House wine category; exact wines not specified in the group wording.',
  'Bourbon and whiskey group':'Group discount; confirm bottle eligibility.'
});
const HAPPY_HOUR_BEVERAGE_ROWS=Object.freeze(HAPPY_HOUR_RATE_REFERENCE.rows.filter(([label])=>Object.hasOwn(happyHourBeverageScope,label)).map(([label,rate])=>Object.freeze({
  label,rate,programLabel:'Happy Hour',scope:happyHourBeverageScope[label],checkedAt:HAPPY_HOUR_RATE_REFERENCE.checkedAt,
  sourceUrl:HAPPY_HOUR_RATE_REFERENCE.sourceUrl,window:HAPPY_HOUR_RATE_REFERENCE.window
})));
// Only programs with an exact existing drink-section roster get a related
// browse action. Group price wording alone never invents eligibility.
export function relatedDrinkProgramSection(query){
  const group=drinkProgramStudyScope(query);
  return group==='happy-hour'?'happy-hour':group==='monday'?'bourbon-bash-monday':'';
}
export const DRINK_PROGRAM_STUDY_SCOPES=Object.freeze(['all','monday','tuesday','brunch','flights','bucket','happy-hour']);
export function drinkProgramStudyScope(query){
  const text=normalizeText(query);
  if(Object.hasOwn(DAILY_DRINK_QUERY_GROUPS,text))return DAILY_DRINK_QUERY_GROUPS[text];
  const subject=exactProgramQuestionSubject(text);
  // Preserve direct legacy aliases, but questions about bare Happy Hour,
  // its menu or generic prices need explicit beverage wording.
  if(['happy hour','happy hour menu','happy hour prices'].includes(subject))return '';
  return Object.hasOwn(DAILY_DRINK_QUERY_GROUPS,subject)?DAILY_DRINK_QUERY_GROUPS[subject]:'';
}
export function getDrinkProgramStudyCards(query){
  const group=drinkProgramStudyScope(query);
  return group?getDailyDrinkSpecialRows(query).map(row=>({
    id:'group-price:'+group+':'+normalizeText(row.label).replace(/ /g,'-'),name:row.label,groupRate:row
  })):[];
}
export function getDailyDrinkSpecialRows(query){
  const group=drinkProgramStudyScope(query);
  const r=DAILY_DRINK_GROUP_RATES,monday=[r.bourbons,r.oldFashioneds,r.blackMagic];
  return group==='all'?[...monday,r.hurricanes,r.brunch,r.flights]:
    group==='monday'?monday:group==='tuesday'?[r.hurricanes]:group==='brunch'?[r.brunch]:
    group==='flights'?[r.flights]:group==='bucket'?[BRUNCH_BUCKET_REFERENCE]:group==='happy-hour'?[...HAPPY_HOUR_BEVERAGE_ROWS]:[];
}
const FEATURED_GROUP_RATE=Object.freeze({
  label:'Featured spirits',rate:HAPPY_HOUR_RATE_REFERENCE.rows[0][1],
  checkedAt:HAPPY_HOUR_RATE_REFERENCE.checkedAt,sourceUrl:HAPPY_HOUR_RATE_REFERENCE.sourceUrl,
  scope:'Happy Hour bar only; mixers listed; exact expressions not specified.'
});
export const BOURBON_BASH_GROUP_NOTE='Bourbon Bash Mondays: dine-in listing names all bourbons as a group · '+DAILY_DRINK_GROUP_RATES.bourbons.rate+'; confirm bottle eligibility.';
export const BEVERAGE_MENU_SECTIONS=Object.freeze({...COCKTAIL_MENU_SECTIONS,'monday-wines':'Monday wine special','bourbon-bash-monday':'Bourbon Bash Monday · named cocktail'});
export const BEVERAGE_SERVICE_WINDOWS=Object.freeze({...COCKTAIL_SERVICE_WINDOWS,
  'monday-wines':'Monday wine special: 50% off selected bottles every Monday; only the explicitly marked bottles in the retrieved wine list.',
  'bourbon-bash-monday':'Bourbon Bash Mondays: dine-in listing. Black Magic Lemonade is the exact named cocktail; all bourbons and Voodoo Old Fashioneds are group wording, not exact bottle or expression confirmation.',
});
const EXACT_MENU_SECTION_QUERIES=Object.freeze({
  'happy hour cocktails':'happy-hour','happy hour drink specials':'happy-hour',
  'after dinner drinks':'after-dinner','after dinner cocktails':'after-dinner',
  'brunch cocktails':'brunch','brunch cocktails and bubbles':'brunch',
  'monday wine special':'monday-wines','monday wines':'monday-wines',
  'frozen cocktails':'frozen','spirit forward cocktails':'spirit-forward','spirit forward menu':'spirit-forward',
});
export function exactMenuSectionQuery(query){
  const key=normalizeText(query);
  if(Object.hasOwn(EXACT_MENU_SECTION_QUERIES,key))return EXACT_MENU_SECTION_QUERIES[key];
  const subject=exactProgramQuestionSubject(key);
  return Object.hasOwn(EXACT_MENU_SECTION_QUERIES,subject)?EXACT_MENU_SECTION_QUERIES[subject]:'';
}
export const beverageMenuSectionFamily=key=>key==='monday-wines'?'Wine':key==='bourbon-bash-monday'||Object.hasOwn(COCKTAIL_MENU_SECTIONS,key)?'Cocktail':'';
export const beverageMenuSectionServiceCheckedAt=key=>key==='monday-wines'?WINE_SPECIAL_CHECKED_AT:key==='bourbon-bash-monday'?DAILY_BEVERAGE_SPECIAL_CHECKED_AT:COCKTAIL_SERVICE_WINDOWS_CHECKED_AT;
export const beverageMenuSectionCheckedAt=key=>key==='monday-wines'?WINE_SPECIAL_CHECKED_AT:key==='bourbon-bash-monday'?DAILY_BEVERAGE_SPECIAL_CHECKED_AT:COCKTAIL_MENU_SECTIONS_CHECKED_AT;
export function getBeverageMenuSections(entry) {
  if(entry?.menu?.status!=='listed'||entry.duplicateOf)return [];
  if(entry.family==='Wine'&&MONDAY_WINE_IDS.has(entry.id))return ['monday-wines'];
  const sections=getCocktailMenuSections(entry);
  return entry.family==='Cocktail'&&entry.id==='black-magic-lemonade'?[...sections,'bourbon-bash-monday']:sections;
}
// Price audits are independent of an earlier menu listing check. A newer
// listing or different source may supersede that audit; hold the old price
// until the exact item is rechecked. Require an actual ISO calendar date.
function compatibleMenuPriceEvidence(listing,priceCheckedAt,sourceUrl='https://voodoobayou.com/menu/'){
  const day=listing?.checkedAt;
  if(listing?.sourceUrl!==sourceUrl||typeof day!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(day)||day>priceCheckedAt)return false;
  const year=Number(day.slice(0,4)),month=Number(day.slice(5,7)),date=Number(day.slice(8,10));
  if(month<1||month>12||date<1)return false;
  const max=month===2?(year%4===0&&(year%100!==0||year%400===0)?29:28):[4,6,9,11].includes(month)?30:31;
  return date<=max;
}
// Exact published category membership, not a current price or an inferred
// drink style. Do not apply group wording to individual bottle references.
const HAPPY_HOUR_STANDARD_IDS=new Set(['black-magic-lemonade','frozen-hurricane','snake-oil-saloon','frozen-bourbon-milk-punch','happy-hour-margarita']);
const HAPPY_HOUR_OLD_FASHIONED_IDS=new Set(['voodoo-smoked-old-fashioned','house-old-fashioned','fortunate-son']);
export function getPublishedCocktailProgramRate(entry,section) {
  if(entry?.family!=='Cocktail'||!getBeverageMenuSections(entry).includes(section))return null;
  const r=HAPPY_HOUR_RATE_REFERENCE;
  if(section==='happy-hour'){
    if(!compatibleMenuPriceEvidence(entry.menu,r.checkedAt,r.sourceUrl))return null;
    const heading=HAPPY_HOUR_STANDARD_IDS.has(entry.id)?'Named Happy Hour cocktails':
      HAPPY_HOUR_OLD_FASHIONED_IDS.has(entry.id)?'Named Happy Hour Old Fashioneds':'';
    const row=r.rows.find(([label])=>label===heading);
    if(!row)return null;
    return {heading,rate:row[1],checkedAt:r.checkedAt,sourceUrl:r.sourceUrl,program:'Happy Hour',scope:'bar only'};
  }
  if(section==='bourbon-bash-monday'&&entry.id==='black-magic-lemonade'&&compatibleMenuPriceEvidence(entry.menu,DAILY_BEVERAGE_RATE_CHECKED_AT)){
    return {heading:'Bourbon Bash Mondays',rate:'$5',checkedAt:DAILY_BEVERAGE_RATE_CHECKED_AT,sourceUrl:'https://voodoobayou.com/menu/',program:'Bourbon Bash Monday',scope:'dine-in only'};
  }
  return null;
}
// Dated official HTML regular-menu placements. Brunch and promotion
// rates are separate contexts. Frozen heading applies only to its two
// exact listed cocktails, never historical or similarly named versions.
const REGULAR_COCKTAIL_PRICE_CHECKED_AT='2026-12-26';
const REGULAR_COCKTAIL_PRICES=Object.freeze({
  cocktails:Object.freeze({'black-magic-lemonade':'$13.99','saint-vallencourt':'$16.99',verdita:'$14.99','gris-gris-rita':'$13.99','jameoretto-sour':'$13.99','snake-oil-saloon':'$15.99','blanche-devereaux-vol-3':'$12.99','lavender-love':'$16.99','bourbon-peach-tea':'$13.99','turbo-lover-espresso-martini':'$16.99','the-mixtress':'$21.99','the-grinch':'$14.99'}),
  'spirit-forward':Object.freeze({'voodoo-smoked-old-fashioned':'$16.99','espresso-old-fashioned':'$15.99','fortunate-son':'$15.99','blantons-private-barrel-old-fashioned':'$30.99'}),
  frozen:Object.freeze({'frozen-bourbon-milk-punch':'$15.99','frozen-hurricane':'$15.99'}),
  'after-dinner':Object.freeze({'frozen-bourbon-milk-punch':'$15.99','turbo-lover-espresso-martini':'$16.99','the-big-lebowski':'$13.99',grasshopper:'$13.99','hooo-lawd':'$13.99'}),
});
export function getPublishedRegularCocktailPrices(entry){
  if(entry?.family!=='Cocktail'||!compatibleMenuPriceEvidence(entry.menu,REGULAR_COCKTAIL_PRICE_CHECKED_AT))return [];
  const sections=getBeverageMenuSections(entry);
  return sections.flatMap(section=>{
    const prices=Object.hasOwn(REGULAR_COCKTAIL_PRICES,section)?REGULAR_COCKTAIL_PRICES[section]:null;
    return prices&&Object.hasOwn(prices,entry.id)?[{section,rate:prices[entry.id],checkedAt:REGULAR_COCKTAIL_PRICE_CHECKED_AT,sourceUrl:'https://voodoobayou.com/menu/'}]:[];
  });
}

// The HTML shows different regular and daily-special bottomless
// listings. Keep exact units and windows as stated, not a chosen price.
const BRUNCH_PRICE_CHECKED_AT='2026-12-26';
const BRUNCH_COCKTAIL_PRICES=Object.freeze({
  'shakeys-cajun-bloody-mary':['Brunch cocktails','$15'],
  'breakfast-old-fashioned':['Brunch cocktails','$16'],
  bellini:['Bubbles','$11'],
  'aperol-spritz':['Bubbles','$14'],
  'bottomless-mimosa':['Bottomless','$18 per person'],
  'endless-bloody-mary':['Bottomless','$18 per person'],
  'boujie-mimosa':['Bottomless','$80 (unit not restated)'],
});
const BRUNCH_DAILY_PRICE_IDS=new Set(['bottomless-mimosa','endless-bloody-mary']);
export function getPublishedBrunchCocktailPrices(entry){
  if(entry?.family!=='Cocktail'||!getBeverageMenuSections(entry).includes('brunch')||!Object.hasOwn(BRUNCH_COCKTAIL_PRICES,entry.id)||!compatibleMenuPriceEvidence(entry.menu,BRUNCH_PRICE_CHECKED_AT))return [];
  const [heading,rate]=BRUNCH_COCKTAIL_PRICES[entry.id];
  const source={checkedAt:BRUNCH_PRICE_CHECKED_AT,sourceUrl:'https://voodoobayou.com/menu/'};
  const menu={...source,heading,rate,window:'Sat–Sun open–3 PM'+(heading==='Bottomless'?'; 2-hour limit':'')};
  return BRUNCH_DAILY_PRICE_IDS.has(entry.id)?[menu,{...source,heading:'Daily Specials · Brunch Special',rate:'$17.99 (unit not restated)',window:'Dine-in only; Sat–Sun open–3 PM'}]:[menu];
}

// Exact dated regular menu placements, separate from any promotion, package
// size, actual stock or flight contents. Each ID has one expected family.
const OTHER_MENU_PRICE_ROWS=[
  ['Beer','Bottles & Cans','$7 each',['bud-light','michelob-ultra','corona-light','victory-golden-monkey','abita-andygator']],
  ['RTD','Bottles & Cans','$7 each',['high-noon-black-cherry']],
  ['Beer','Drafts','$7 each',['stella','singin-in-havana','funky-buddha-floridian','abita-purple-haze','funky-buddha-hop-gun','spearfish-amber','la-fin-du-monde','voodoo-ranger']],
  ['Mocktail','Mocktails','$12 each',['vicki-vallencourt','blackberry-lemonade']],
  ['Soft Drink','Non-Alcoholic','$4.60',['iced-tea','southern-sweet-tea']],
  ['Soft Drink','Non-Alcoholic','$6.60',['bottled-coca-cola','abita-root-beer']],
  ['Soft Drink','Non-Alcoholic','$6.50',['red-bull','sugar-free-red-bull','red-bull-watermelon']],
  ['Water','Non-Alcoholic','$6.50',['aqua-panna','san-pellegrino']],
  ['Whiskey','Whiskey flights','$35',['membership-flight']],
  ['Whiskey','Whiskey flights','$65',['private-barrel-flight']],
  ['Whiskey','Whiskey flights','$110',['pappy-flight']],
];
const OTHER_MENU_PRICES=new Map(OTHER_MENU_PRICE_ROWS.flatMap(([family,heading,rate,ids])=>
  ids.map(id=>[id,Object.freeze({family,heading,rate,checkedAt:'2026-12-26',sourceUrl:'https://voodoobayou.com/menu/'})])));
export function getPublishedOtherMenuPrice(entry){
  if(entry?.menu?.status!=='listed'||entry.duplicateOf)return null;
  const price=OTHER_MENU_PRICES.get(entry.id);
  return price&&price.family===entry.family&&compatibleMenuPriceEvidence(entry.menu,price.checkedAt,price.sourceUrl)?price:null;
}

// Boolean evidence-recheck cue only; never exposes a withheld amount.
export function beverageMenuPriceNeedsRecheck(entry,scope=''){
  if(entry?.menu?.status!=='listed'||entry.duplicateOf)return false;
  const other=OTHER_MENU_PRICES.get(entry.id);
  if(other&&other.family===entry.family&&(!scope||scope==='family:'+entry.family)&&!compatibleMenuPriceEvidence(entry.menu,other.checkedAt,other.sourceUrl))return true;
  if(entry.family!=='Cocktail')return false;
  return getBeverageMenuSections(entry).some(section=>{
    if(scope&&scope!=='section:'+section)return false;
    if(Object.hasOwn(REGULAR_COCKTAIL_PRICES,section)&&Object.hasOwn(REGULAR_COCKTAIL_PRICES[section],entry.id))return !compatibleMenuPriceEvidence(entry.menu,REGULAR_COCKTAIL_PRICE_CHECKED_AT);
    if(section==='brunch'&&Object.hasOwn(BRUNCH_COCKTAIL_PRICES,entry.id))return !compatibleMenuPriceEvidence(entry.menu,BRUNCH_PRICE_CHECKED_AT);
    if(section==='happy-hour'&&(HAPPY_HOUR_STANDARD_IDS.has(entry.id)||HAPPY_HOUR_OLD_FASHIONED_IDS.has(entry.id)))return !compatibleMenuPriceEvidence(entry.menu,HAPPY_HOUR_RATE_REFERENCE.checkedAt,HAPPY_HOUR_RATE_REFERENCE.sourceUrl);
    return section==='bourbon-bash-monday'&&entry.id==='black-magic-lemonade'&&!compatibleMenuPriceEvidence(entry.menu,DAILY_BEVERAGE_RATE_CHECKED_AT);
  });
}

// Program wording is an independently sourced service reference, NOT an
// exact membership. Do not rank these ambiguous versions as special results.
const programContext=(label,detail,checkedAt=DAILY_BEVERAGE_SPECIAL_CHECKED_AT,groupRate=null,programQuery='')=>Object.freeze({label,detail,checkedAt,sourceUrl:'https://voodoobayou.com/menu/',...(groupRate?{groupRate,programQuery}:{})});
const oldFashionedContext=programContext('Bourbon Bash Mondays · wording only','The dine-in program lists Voodoo Old Fashioneds but does not identify the exact expression. The classic, smoked and private-barrel versions remain separate; confirm the actual offered version.',DAILY_BEVERAGE_SPECIAL_CHECKED_AT,DAILY_DRINK_GROUP_RATES.oldFashioneds,'bourbon bash drinks');
const hurricaneContext=programContext('Fat Tuesdays · wording only','The dine-in program lists Hurricanes but does not specify the frozen version. Frozen Hurricane is separately named in the frozen and Happy Hour sections; confirm the actual offered version.',DAILY_BEVERAGE_SPECIAL_CHECKED_AT,DAILY_DRINK_GROUP_RATES.hurricanes,'fat tuesday drinks');
const BEVERAGE_PROGRAM_CONTEXT=Object.freeze({
  'voodoo-smoked-old-fashioned':oldFashionedContext,
  'house-old-fashioned':oldFashionedContext,
  'blantons-private-barrel-old-fashioned':oldFashionedContext,
  'frozen-hurricane':hurricaneContext,
});
// The featured spirits line names four brand/category families, not
// exact expressions. These existing reference profiles have scoped
// context only; no filter membership or measured strength is inferred.
export const FEATURED_SPIRIT_BRANDS_CHECKED_AT='2026-12-25';
const FEATURED_BRANDS_GROUP='The Happy Hour bar only listing names Old Forester, Svedka Vodka, Planteray Rum and Corazon Tequila, with mixers listed. The menu does not identify an exact expression or strength. Confirm the served bottle.';
const featuredBrandContext=detail=>programContext('Happy Hour featured spirits · brand wording only',FEATURED_BRANDS_GROUP+' '+detail,FEATURED_SPIRIT_BRANDS_CHECKED_AT,FEATURED_GROUP_RATE,'happy hour menu');
const planterayContext=featuredBrandContext('Planteray Rum is named generically; 3 Stars, Original Dark and pineapple expressions are separate references, not confirmed featured pours.');
const FEATURED_SPIRIT_CONTEXT=Object.freeze({
  'old-forester-house-bourbon':featuredBrandContext('Old Forester is a brand line, not confirmation of the house bourbon release or proof.'),
  'svedka-vodka':featuredBrandContext('Svedka Vodka is named, without a specific market release or recipe.'),
  'planteray-3-stars':planterayContext,
  'planteray-original-dark':planterayContext,
  'planteray-stiggins-fancy-pineapple':planterayContext,
  'corazon-tequila-blanco':featuredBrandContext('Corazon Tequila is named generically; it does not establish the blanco expression.'),
});
const highNoonBucketContext=programContext('Brunch bucket · brand wording only','The Brunch menu names a High Noon spiked-seltzer bucket of five; it does not identify Black Cherry or any other included flavors. The single-product Bottles & Cans listing remains separate.',BRUNCH_BUCKET_REFERENCE.checkedAt,BRUNCH_BUCKET_REFERENCE,'high noon buckets');
export function getBeverageProgramContext(entry){
  if(entry?.menu?.status!=='listed'||entry.duplicateOf)return [];
  if(entry.id==='high-noon-black-cherry')return entry.family==='RTD'?[highNoonBucketContext]:[];

  if(Object.hasOwn(FEATURED_SPIRIT_CONTEXT,entry.id)){
    const family=entry.id==='old-forester-house-bourbon'?'Whiskey':'Spirit';
    return entry.family===family?[FEATURED_SPIRIT_CONTEXT[entry.id]]:[];
  }
  if(entry.family!=='Cocktail')return [];
  const note=Object.hasOwn(BEVERAGE_PROGRAM_CONTEXT,entry.id)?BEVERAGE_PROGRAM_CONTEXT[entry.id]:null;
  return note?[note]:[];
}

export const TRAINING_FIELDS = Object.freeze({ingredients:'Ingredients',build:'Build / batch',ice:'Ice / method',presentation:'Glass / garnish'});
export const TASTING_STAGES = Object.freeze(['Palate','Aroma','Body','Finish']);
export const ADDITIONAL_TASTING_SCOPE='Additional references';
const ADDITIONAL_STAGE_FIELDS=Object.freeze({
  'Additional aroma':['Aroma'],
  'Additional palate / texture':['Palate','Texture / palate'],
  'Additional finish':['Finish'],
});
export function isAdditionalTastingScope(stage) {
  return stage===ADDITIONAL_TASTING_SCOPE||Object.hasOwn(ADDITIONAL_STAGE_FIELDS,stage);
}
export const TASTING_SEARCH_SCOPES=Object.freeze([...TASTING_STAGES,ADDITIONAL_TASTING_SCOPE,...Object.keys(ADDITIONAL_STAGE_FIELDS)]);
export const DEFAULT_SORT = 'relevance';
export const SORT_OPTIONS = Object.freeze(['relevance','name','name-desc','abv-asc','abv-desc','family','confidence','label-check-priority','original']);
export const FAMILY_ORDER = ['All', ...globalThis.VoodooDataSchema.families];
// Match pear and pepper as genuine words/inflections: spearmint and
// peppermint are herbal evidence, not fruit or pepper spice. Other
// named terms are literal recorded profiles, not ingredient claims.
// Avoid generic botanical labels or ambiguous bare coriander.
export const FLAVOR_FILTERS = {
  Citrus: /citrus|lemon|lime|orange|grapefruit|yuzu|bergamot|tangerine|\bmandarins?\b/,
  Fruit: /fruit|berry|berries|cherry|cherries|apple|\bpear(?:s|like)?\b|plum|peach|apricot|pineapple|mango|banana|guava|raisin|grape|melon|cassis|\b(?:figs?|dates?|prunes?|currants?|lychees?|pomegranates?|quinces?|nectarines?|tamarind|honeydew)\b/,
  Herbal: /herb|mint|basil|rosemary|thyme|sage|juniper|\bpine\b|fennel|anise|licorice|\bbay\b|\bfir\b|\b(?:dill|oregano|chamomile|eucalyptus|lemon verbena)\b/,
  Smoke: /smok|peat|bonfire/,
  Spice: /spice|\bpepper(?:s|y|iness|corns?)?\b|cinnamon|clove|ginger|nutmeg|cardamom|chile|\b(?:cassia|turmeric|jalapenos?|saffron)\b/,
  Roast: /cocoa|chocolate|coffee|espresso|mocha|toast|\broast(?:ed|ing)?\b|\bcacao\b/,
  Creamy: /cream|milkshake|silky|velvety|\bbutter\b/,
  'Sweet notes': /\b(?:sweet(?:ness|ened)?|off dry)\b/,
  'Dry impressions': /(?:^dry$|\b(?:bone|slightly|fairly|lightly|very|quite|mildly) dry\b|\b(?:and|but|starts|ends) dry(?:$| (?:with|and|impression|finish|close|snap|palate|body|texture)\b)|\bdry (?:and|with|impression|finish|close|snap|palate|body|texture|rounded|bright|crisp)\b)/,
};
// These two descriptors describe perceived impressions, never sugar
// content or a particular formulation; do not change related drink ranks.
const SENSORY_IMPRESSION_FILTERS=new Set(['Sweet notes','Dry impressions']);

export const REFERENCE_ABV_RANGES=Object.freeze({
  'reference-up-to-15':'Reference ABV ≤15%',
  'reference-15-to-40':'Reference ABV >15–40%',
  'reference-over-40':'Reference ABV >40%',
});
export const STRENGTH_SCOPES = Object.freeze({
  reference: 'Numeric product reference',
  'reference-source-matched':'Matching numeric source',
  'menu-nonalcoholic': 'Menu-designated non-alcoholic',
  unconfirmed: 'Strength not established',
  'menu-strength-conflict':'Menu / product ABV differs',
  'label-check-needed':'Needs bottle / keg label check',
  'label-identity-needed':'Exact identity / expression unresolved',
  ...REFERENCE_ABV_RANGES,
});

export function hasNumericStrength(strength) {
  return Number.isFinite(strength?.abv) && strength.abv >= 0 && strength.abv <= 100;
}

export function strengthScope(strength) {
  if (['non-alcoholic-menu', 'menu-designation'].includes(strength?.confirmation)) return 'menu-nonalcoholic';
  if (['reference-bottling', 'menu-and-secondary-reference'].includes(strength?.confirmation) && hasNumericStrength(strength)) return 'reference';
  return 'unconfirmed';
}

// Four separately audited venue-menu/product-reference discrepancies (see
// RESEARCH_AUDIT.md). Require exact identity, an explicit two-value source
// note and equality with the recorded numeric reference. A changed or
// missing note never inherits a claim from another release or expression.
const REVIEWED_STRENGTH_CONFLICTS = new Map([
  ['stella','Stella Artois'],
  ['bud-light','Bud Light'],
  ['corona-light','Corona Light'],
  ['victory-golden-monkey','Victory Golden Monkey'],
]);
export function recordedStrengthConflict(entry) {
  if(!entry||entry.family!=='Beer'||entry.menu?.status!=='listed'||
    !REVIEWED_STRENGTH_CONFLICTS.has(entry.id)||REVIEWED_STRENGTH_CONFLICTS.get(entry.id)!==entry.name||strengthScope(entry.strength)!=='reference')return null;
  const match=/^The venue menu lists (\d+(?:\.\d+)?)%; [^;%.]+(?:\.[^;%.]+)*? lists (\d+(?:\.\d+)?)%\./.exec(entry.strength.note||'');
  if(!match)return null;
  const [,menuAbv,referenceAbv]=match;
  if(Number(menuAbv)>100||Number(referenceAbv)!==entry.strength.abv||Number(menuAbv)===Number(referenceAbv))return null;
  return {menuAbv,referenceAbv};
}

export function isLabelCheckScope(scope){
  return scope==='label-check-needed'||scope==='label-identity-needed';
}
// Shared with the explicit private Label checks queue. A reference ABV
// can still require an expression, vintage or package check; this is a
// research-needed filter, not a stock or venue-strength confirmation.
export function needsLabelCheck(entry){
  return Boolean(entry&&!entry.duplicateOf&&entry.menu?.status==='listed'&&['Whiskey','Spirit','Wine','Beer','RTD'].includes(entry.family)&&
    !/flight/i.test(entry.category||'')&&(strengthScope(entry.strength)==='unconfirmed'||recordedStrengthConflict(entry)||getAlternateStrengthReference(entry)||
    /unresolved|conditional/i.test(entry.research?.flavorCheck?.status||'')));
}
// A narrower, verified-research identity subset of the existing queue.
// It must not admit flights, unsupported stock claims or all alternate
// market strengths simply because the venue bottle has not been inspected.
export function needsIdentityLabelCheck(entry){
  return needsLabelCheck(entry)&&/unresolved/i.test(entry.research?.flavorCheck?.status||'');
}
// One source/eligibility contract for browse filters, facet counts and recall.
const studyEvidenceCache = new WeakMap();
function validResearchUrl(value){try {return ['https:','http:'].includes(new URL(value).protocol);}catch{return false;}}
export function studyEvidence(entry) {
  if (studyEvidenceCache.has(entry)) return studyEvidenceCache.get(entry);
  const { current, unmatched } = partitionSources(entry.research);
  if (unmatched.length) { studyEvidenceCache.set(entry, []); return []; }
  const unique = new Map();
  for (const source of current) if (source.accessStatus === 'retrieved' && validResearchUrl(source.url) && !unique.has(source.url)) unique.set(source.url, source);
  const evidence = [...unique.values()];
  studyEvidenceCache.set(entry, evidence);
  return evidence;
}
const referenceStrengthEvidenceCache=new WeakMap();
export function referenceStrengthEvidence(entry){
  if(referenceStrengthEvidenceCache.has(entry))return referenceStrengthEvidenceCache.get(entry);
  const matching=[];let conflicting=false;
  for(const source of studyEvidence(entry)){
    if(/venue|menu/i.test(source.type||''))continue;
    const support=source.supports||'', abv=[...support.matchAll(/(\d+(?:\.\d+)?)\s*%\s*(?:ABV|reference(?: strength)?|product|award sample|blend|straight bourbon)\b/gi)].map(m=>Number(m[1]));
    const proof=[...support.matchAll(/(\d+(?:\.\d+)?)\s*-?\s*proof\b/gi)].map(m=>Number(m[1]));
    if(!abv.length&&!proof.length)continue;
    const differs=abv.some(n=>n!==entry.strength.abv)||proof.some(n=>Math.abs(n/2-entry.strength.abv)>1e-9||Number.isFinite(entry.strength.proof)&&n!==entry.strength.proof);
    if(differs)conflicting=true;else matching.push(source);
  }
  const separate=getProductStrengthReference(entry);if(separate&&!matching.some(source=>source.url===separate.url))matching.unshift(separate);
  const evidence={matching,conflicting};referenceStrengthEvidenceCache.set(entry,evidence);return evidence;
}
export function referenceStrengthStudyEligible(entry){
  return Boolean(entry&&!entry.duplicateOf&&entry.menu?.status==='listed'&&strengthScope(entry.strength)==='reference'&&
    !needsLabelCheck(entry)&&!recordedStrengthConflict(entry)&&['High','Medium'].includes(entry.research?.confidence)&&studyEvidence(entry).length&&
    !referenceStrengthEvidence(entry).conflicting);
}
// A numeric source matched for one dimension is not proof that the other
// display number was explicitly stated. Named strength recall is restricted
// to same-unit evidence, not arithmetic conversion or market inference.
export function explicitStrengthUnitEvidence(entry,unit){
  if(!['abv','proof'].includes(unit)||!referenceStrengthStudyEligible(entry)||getAlternateStrengthReference(entry))return [];
  const value=entry.strength?.[unit];
  if(!Number.isFinite(value))return [];
  const direct=getProductStrengthReference(entry),sources=[direct,...referenceStrengthEvidence(entry).matching].filter(Boolean);
  const unique=new Map();
  for(const source of sources){
    if(unique.has(source.url))continue;
    let explicit;
    if(source.numericScope)explicit=source.numericScope===unit+'-only'||source.numericScope==='abv-and-proof';
    else{
      const pattern=unit==='abv'?/(\d+(?:\.\d+)?)\s*%\s*ABV\b/gi:/(\d+(?:\.\d+)?)\s*-?\s*proof\b/gi;
      const numbers=[...(source.supports||'').matchAll(pattern)].map(m=>Number(m[1]));
      explicit=numbers.length&&numbers.every(number=>number===value);
    }
    if(explicit)unique.set(source.url,source);
  }
  return [...unique.values()];
}
export function sourceMatchedStrength(entry){
  return referenceStrengthStudyEligible(entry)&&referenceStrengthEvidence(entry).matching.length>0;
}

// Bands use only numeric product-reference evidence, not the numeric
// zero of a menu designation or a recipe/vintage/label-dependent estimate.
export function strengthRange(strength) {
  if(strengthScope(strength)!=='reference')return '';
  return strength.abv<=15?'reference-up-to-15':strength.abv<=40?'reference-15-to-40':'reference-over-40';
}
export function matchesStrengthScope(strength,scope) {
  if(!scope)return true;
  return Object.hasOwn(REFERENCE_ABV_RANGES,scope)?strengthRange(strength)===scope:strengthScope(strength)===scope;
}

// An isolated numeric strength query is a precise product-reference lookup,
// not a search for numbers appearing in old labels or research caveats.
export function parseReferenceStrengthQuery(query){
  const input=String(query||'').trim().toLowerCase();
  const cutoff=/^(under|below|less than|at most|up to|over|above|more than|at least)\s+(.+)$/.exec(input);
  const text=cutoff?cutoff[2]:input;
  const proofRange=/^(-?\d{1,3}(?:\.\d{1,3})?)\s*(?:-|–|—|to)\s*(-?\d{1,3}(?:\.\d{1,3})?)\s*proof$/.exec(text)||/^proof\s+(-?\d{1,3}(?:\.\d{1,3})?)\s*(?:-|–|—|to)\s*(-?\d{1,3}(?:\.\d{1,3})?)$/.exec(text);
  const abvRange=/^(-?\d{1,3}(?:\.\d{1,3})?)\s*%?\s*(?:-|–|—|to)\s*(-?\d{1,3}(?:\.\d{1,3})?)\s*(?:%\s*(?:abv)?|abv)$/.exec(text)||/^abv\s+(-?\d{1,3}(?:\.\d{1,3})?)\s*%?\s*(?:-|–|—|to)\s*(-?\d{1,3}(?:\.\d{1,3})?)\s*%?$/.exec(text);
  if(proofRange||abvRange){
    if(cutoff)return null;
    const unit=proofRange?'proof':'abv',min=Number((proofRange||abvRange)[1]),max=Number((proofRange||abvRange)[2]);
    return {unit,min,max,range:true,valid:Number.isFinite(min)&&Number.isFinite(max)&&min>=0&&min<=max&&max<=(unit==='proof'?200:100)};
  }
  const proof=/^(-?\d{1,3}(?:\.\d{1,3})?)\s*-?\s*proof$/.exec(text)||/^proof\s+(-?\d{1,3}(?:\.\d{1,3})?)$/.exec(text);
  const abv=/^(-?\d{1,3}(?:\.\d{1,3})?)\s*(?:%\s*(?:abv)?|abv)$/.exec(text)||/^abv\s+(-?\d{1,3}(?:\.\d{1,3})?)\s*%?$/.exec(text);
  if(!proof&&!abv)return null;
  const unit=proof?'proof':'abv',value=Number((proof||abv)[1]);
  const bound={unit,value,valid:Number.isFinite(value)&&value>=0&&value<=(unit==='proof'?200:100)};
  if(!cutoff)return bound;
  const direction=['under','below','less than','at most','up to'].includes(cutoff[1])?'below':'above';
  const inclusive=['at most','up to','at least'].includes(cutoff[1]);
  return {...bound,cutoff:direction,inclusive};
}
export function formatReferenceStrengthQuery(query){
  if(query.any)return query.unit==='proof'?'any recorded proof':'any recorded ABV';
  return `${query.cutoff?(query.cutoff==='below'?(query.inclusive?'at most ':'under '):(query.inclusive?'at least ':'over ')):''}${query.range?query.min+'–'+query.max:query.value}${query.unit==='proof'?' proof':'% ABV'}`;
}
function referenceStrengthMatches(strength,query){
  if(!query.valid||strengthScope(strength)!=='reference'||!Number.isFinite(strength?.[query.unit]))return false;
  const value=strength[query.unit];
  if(query.any)return true;
  if(query.cutoff==='below')return query.inclusive?value<=query.value:value<query.value;
  if(query.cutoff==='above')return query.inclusive?value>=query.value:value>query.value;
  return query.range?value>=query.min&&value<=query.max:value===query.value;
}

// Library-only conjunction: numeric reference and affirmative primary note
// are distinct evidence even when both belong to the same catalog profile.
const STRENGTH_TASTING_CATEGORY_SUBJECTS=Object.freeze({bourbon:'Bourbon',bourbons:'Bourbon','rye whiskey':'Rye whiskey','rye whiskeys':'Rye whiskey','scotch whisky':'Scotch whisky','scotch whiskies':'Scotch whisky','japanese whisky':'Japanese whisky','irish whiskey':'Irish whiskey','tennessee whiskey':'Tennessee whiskey',gin:'Gin',gins:'Gin',rum:'Rum',rums:'Rum',tequila:'Tequila',tequilas:'Tequila',mezcal:'Mezcal',mezcals:'Mezcal',vodka:'Vodka',vodkas:'Vodka',liqueur:'Liqueur',liqueurs:'Liqueur'});
export function strengthTastingSubject(subject){
  const key=normalizeText(subject);
  const family=Object.hasOwn(DRINK_QUESTION_FAMILIES,key)?DRINK_QUESTION_FAMILIES[key]:'';
  const category=Object.hasOwn(STRENGTH_TASTING_CATEGORY_SUBJECTS,key)?STRENGTH_TASTING_CATEGORY_SUBJECTS[key]:'';
  return family||category?{family,category,subject:key}:null;
}
function parseCompoundNumericReference(query){
  const any=/^at any recorded (proof|abv)$/i.exec(query);
  return any?{unit:any[1].toLowerCase(),any:true,valid:true}:parseReferenceStrengthQuery(query);
}
export function unlimitedStrengthTastingQuery(query){
  if(!query?.valid||query.any||!query.stage||!query.subject||!query.tastingGroups?.length)return '';
  return `Which ${query.subject} at any recorded ${query.unit==='proof'?'proof':'ABV'} have ${query.tastingGroups.join(' and ')} on the ${query.stage.toLowerCase()}?`;
}
export function changeStrengthTastingStageQuery(query,stage){
  if(!query?.valid||!query.stage||!query.subject||!query.tastingGroups?.length||!TASTING_STAGES.includes(stage)||stage===query.stage)return '';
  const strength=(query.any?'at ':'')+formatReferenceStrengthQuery(query);
  return `Which ${query.subject} ${strength} have ${query.tastingGroups.join(' and ')} ${stage==='Palate'?'on':'in'} the ${stage.toLowerCase()}?`;
}
export function parseLibraryStrengthQuery(query){
  const ordinary=parseReferenceStrengthQuery(query);
  if(ordinary)return ordinary;
  const raw=String(query||'').trim().replace(/\?$/,'').trim().replace(/\s+/g,' ');
  if(raw.length>160)return null;
  const prefix=/^(?:which|what) (.+?) (?:has|have|with) ([a-z0-9]+(?: [a-z0-9]+)*) (?:on|in) the (palate|aroma|body|finish)$/i.exec(raw);
  const trailing=prefix?null:/^(?:which|what) (.+?) (?:has|have|with) ([a-z0-9]+(?: [a-z0-9]+)*) (?:on|in) the (palate|aroma|body|finish),? (.+)$/i.exec(raw);
  const match=prefix||trailing;
  if(!match)return null;
  let subject,strength;
  if(trailing){
    subject=strengthTastingSubject(match[1]);
    strength=parseCompoundNumericReference(match[4]);
  }else{
    // Match an entire known subject followed by an entire numeric reference.
    // The same isolated parser owns cutoffs, ranges and invalid-bound checks.
    const words=match[1].split(' ');
    for(let i=1;i<words.length;i++){
      const candidate=strengthTastingSubject(words.slice(0,i).join(' '));
      if(!candidate)continue;
      const bound=parseCompoundNumericReference(words.slice(i).join(' '));
      if(bound){subject=candidate;strength=bound;break;}
    }
  }
  const groups=positiveReferenceGroups(match[2].toLowerCase());
  if(!strength||!groups||!subject)return null;
  const stage=TASTING_STAGES.find(stage=>stage.toLowerCase()===match[3].toLowerCase());
  return {...strength,...subject,stage,tastingGroups:groups.sets.map(terms=>terms.join(' '))};
}
// Cross-stage positive words: both complete phrases must occur in the
// specified distinct stages of one primary reference or one independent review.
export function parseCrossStageTastingQuery(query){
  const raw=String(query||'').trim().replace(/\?$/,'').trim().replace(/\s+/g,' ').toLowerCase();
  if(raw.length>160)return null;
  const review=/^(?:which|what) (.+?) have ([a-z0-9]+(?: [a-z0-9]+)*) (?:on|in) independent (aroma|nose|palate|texture|finish) notes and ([a-z0-9]+(?: [a-z0-9]+)*) (?:on|in) independent (aroma|nose|palate|texture|finish) notes$/.exec(raw);
  const primary=review?null:/^(?:which|what) (.+?) have ([a-z0-9]+(?: [a-z0-9]+)*) (?:on|in) the (aroma|nose|palate|body|finish) and ([a-z0-9]+(?: [a-z0-9]+)*) (?:on|in) the (aroma|nose|palate|body|finish)$/.exec(raw);
  // Explicit phrase-only grammar is also the reversible destination of
  // a deliberately selected single-stage alternative. It never accepts
  // the looser token search as a substitute for the original phrase.
  const singleReview=!review&&!primary?/^(?:which|what) (.+?) have the exact phrase ([a-z0-9]+(?: [a-z0-9]+)*) (?:on|in) independent (aroma|nose|palate|texture|finish) notes$/.exec(raw):null;
  const singlePrimary=!review&&!primary&&!singleReview?/^(?:which|what) (.+?) have the exact phrase ([a-z0-9]+(?: [a-z0-9]+)*) (?:on|in) the (aroma|nose|palate|body|finish)$/.exec(raw):null;
  const match=review||primary||singleReview||singlePrimary;if(!match)return null;
  const independent=Boolean(review||singleReview),single=Boolean(singleReview||singlePrimary);
  const subject=match[1]==='drinks'?{family:'',category:'',subject:'drinks'}:strengthTastingSubject(match[1]);
  const first=positiveReferenceTerms(match[2]),second=single?[]:positiveReferenceTerms(match[4]);
  if(!subject||!first||!second||first.length+second.length>5)return null;
  const canonical=word=>independent?(['palate','texture'].includes(word)?'Additional palate / texture':word==='finish'?'Additional finish':'Additional aroma'):word==='nose'?'Aroma':word[0].toUpperCase()+word.slice(1);
  const stages=[{stage:canonical(match[3]),words:match[2]},...(single?[]:[{stage:canonical(match[5]),words:match[4]}])];
  return single||stages[0].stage!==stages[1].stage?{...subject,independent,stages}:null;
}
export function crossStageSingleQuery(query,stage){
  const match=query?.stages?.length===2?query.stages.find(row=>row.stage===stage):null;
  if(!match||!query.subject)return '';
  const where=query.independent?'in independent '+(stage==='Additional palate / texture'?'palate':stage.slice('Additional '.length))+' notes':(stage==='Palate'?'on':'in')+' the '+stage.toLowerCase();
  return 'Which '+query.subject+' have the exact phrase '+match.words+' '+where+'?';
}
export function crossStageTastingRows(entry,query){
  if(!query?.stages||![1,2].includes(query.stages.length)||query.family&&entry.family!==query.family||query.category&&entry.category!==query.category||!query.independent&&/^Reference needs confirmation/.test(entry._previewLabel||''))return [];
  const source=query.independent?entry._additionalTastingRows||[]:entry._tastingRows||[];
  const rows=query.stages.map(({stage,words})=>{
    const fields=query.independent?ADDITIONAL_STAGE_FIELDS[stage]:[stage];
    return fields?source.filter(row=>fields.includes(row.field)&&affirmativeTastingClauses(row.line).some(clause=>(' '+clause+' ').includes(' '+words+' '))).map(row=>({field:row.field,line:row.line})):[];
  });
  return rows.every(part=>part.length)?rows.flat():[];
}
export function referenceStrengthTastingRows(entry,query){
  if(!query?.stage||!query.tastingGroups?.length)return [];
  const matches=(line,phrase)=>affirmativeTastingClauses(line).some(clause=>(' '+clause+' ').includes(' '+phrase+' '));
  const stage=(entry._tastingRows||[]).filter(row=>row.field===query.stage);
  if(!query.tastingGroups.every(phrase=>stage.some(row=>matches(row.line,phrase))))return [];
  return stage.filter(row=>query.tastingGroups.some(phrase=>matches(row.line,phrase))).map(({field,line})=>({field,line}));
}

export function strengthScopeLabel(strength) {
  const scope = strengthScope(strength);
  if (scope === 'reference') return 'Reference ABV';
  if (scope === 'menu-nonalcoholic') return 'Menu designation';
  return ({
    'label-required': 'Label needed',
    'vintage-dependent': 'Vintage / label needed',
    'recipe-dependent': 'Recipe dependent',
  })[strength?.confirmation] || 'Not established';
}

const CONFIDENCE_RANK = { High: 0, Medium: 1, Low: 2 };

// Navigation aliases for specific, reviewed source spellings. Keep canonical
// display names, source recipes and reference scope unchanged. Exact ID and
// name guard against silently inheriting an alias after identity changes.
// Source: venue menu (https://voodoobayou.com/menu/, 2026-12-24 ET);
// original Pimp Chalice p27 and Frozen Bourbon Milk Punch p16;
// exact alternate names from the independent Difford tasting references
// for Licor 43 Original and St-Germain (provenance.js, cycle 136).
// Generic/ambiguous expressions (e.g. menu "Epsolon") are not mapped.
const REVIEWED_NAME_ALIASES = new Map([
  ['branca-menta',['Branca Menta','Brancamenta','Fernet-Menta','Fernet Mentha']],
  ['gray-whale-gin',['Gray Whale Gin','Grey Whale Gin']],
  ['licor-43-original',['Licor 43 Original','Liquor 43','Cuarenta Y Tres','Cuarenta Y Tres liqueur']],
  ['stgermain-elderflower-liqueur',['St‑Germain Elderflower Liqueur','Saint Germain']],
  ['fortunate-son',['Fortunate Son','Fortunare Son']],
  ['aqua-panna',['Acqua Panna Natural Spring Water','Acqua Pana','Aqua Panna']],
  ['san-pellegrino',['S.Pellegrino Sparkling Natural Mineral Water','San Pelligrino']],
  ['st-george-terroir-gin',['St. George Terroir Gin','St George Terrior']],
  // Explicit menu Silver entries only; point to the existing reviewed
  // blanco references, never to other expressions or a verified venue pour.
  ['casamigos-blanco',['Casamigos Blanco','Casamigos Silver']],
  ['corazon-tequila-blanco',['Corazón Tequila Blanco','Corazon Silver']],
  ['fortaleza-blanco',['Fortaleza Blanco','Forteleza Silver']],
  ['siete-leguas-blanco',['Siete Leguas Blanco','Siete Leguas Silver']],
  ['elit-vodka-by-stoli',['elit Vodka by Stoli','Stoli Elite']],
  ['fortaleza-reposado',['Fortaleza Reposado','Forteleza Reposado']],
  ['fortaleza-anejo',['Fortaleza Añejo','Forteleza Añejo']],
  ['herradura-blanco',['Herradura Blanco','Herrandura Blanco']],
  ['herradura-reposado',['Herradura Reposado','Herrandura Reposado']],
  ['herradura-anejo',['Herradura Añejo','Herrandura Añejo']],
  ['svedka-vodka',['SVEDKA Vodka','Svedke Vodko']],
  // BTI standard 1796 rum title, not the separate Arabica Coffee Cask.
  ['santa-teresa-1796',['Santa Teresa 1796','Santa Teresa 1796 Triple-Aged Solera Rum']],
  // Exact Brunch Bottomless heading and menu names, checked 2026-12-26:
  // https://voodoobayou.com/menu/. Navigation only; no price/portion inference.
  ['bottomless-mimosa',['Mimosa','Bottomless Mimosa','Bottomless Mimosas']],
  ['boujie-mimosa',['Boujie Mimosa','Boujie Bottomless']],
  ['endless-bloody-mary',['Endless Bloody Mary','Endless Bloody Marys']],

]);
function reviewedNameAliases(entry) {
  const [name,...aliases]=REVIEWED_NAME_ALIASES.get(entry.id)||[];
  return name===entry.name?aliases:[];
}


// Exact case-only presentation alias observed in the whiskey catalog. This
// does not reclassify any expression or rewrite source JSON.
export function canonicalCategory(family, category) {
  return (family === 'Whiskey' || family === 'All') && category === 'American Whiskey'
    ? 'American whiskey' : category;
}

export function normalizeCatalog(payload) {
  const entries = Array.isArray(payload?.entries) ? payload.entries : [];
  const duplicates = entries.filter((entry) => entry.duplicateOf);
  return entries.filter((entry) => !entry.duplicateOf).map((entry, index) => enrichEntry({
    ...entry,
    recordedCategory: entry.category,
    category: canonicalCategory(entry.family, entry.category),
    legacyIds: duplicates.filter((old) => old.duplicateOf === entry.id).map((old) => old.id),
    aliases: [...(entry.aliases || []), ...duplicates.filter((old) => old.duplicateOf === entry.id).map((old) => old.name), ...reviewedNameAliases(entry)],
  }, index));
}

// A filter is an index of existing sensory text, not a claim about
// ingredients or a venue tasting. Exclude explicit absence/no-evidence
// clauses; retain conditional positive descriptors verbatim for display.
const CREAMY_TEXTURE = /\b(?:creamy|creaminess|silky|silkiness|velvety|velvetiness)\b/;
function noteClaimsFlavor(note,pattern) {
  if (typeof note!=='string' || !note.trim()) return false;
  return note.split(/[;.!?]+/).some(clause=>{
    const text=normalizeText(clause).trim();
    if (!pattern.test(text)) return false;
    if (/^(?:no|not|without|unknown|unconfirmed|unspecified|selection dependent|depends on)\b/.test(text)) return false;
    if (/\b(?:not (?:separately )?(?:identified|listed|named|documented|established|specified|measured)|(?:does|did|do) not (?:name|identify|list|specify|describe|document|establish|report|confirm|mention)|no (?:specific|documented|verified)\b)\b/.test(text)) {
      // Only treat the part before a clear contrast as positive evidence.
      return text.split(/\b(?:but|while|although)\b/).length>1 &&
        pattern.test(text.split(/\b(?:but|while|although)\b/)[0]) &&
        !/\bnot\b/.test(text.split(/\b(?:but|while|although)\b/)[0]);
    }
    return true;
  });
}
function noteClaimsSensoryImpression(note,pattern,name) {
  if(typeof note!=='string'||!note.trim())return false;
  return note.split(/[;.!?]+/).some(clause=>{
    const text=normalizeText(clause);
    if(!pattern.test(text)||!noteClaimsFlavor(clause,pattern))return false;
    // Explicitly refuse uncertainty, commentary on measurements and named
    // recipe techniques, even if the clause contains a matching word.
    if(/\b(?:unmeasured|unknown|unconfirmed|unspecified|reviewers differ|require(?:s)? the exact|not (?:a sugar|measured|confirmed|established|documented)|no (?:specific|final|verified)|not (?:sweet|dry)|without (?:sweetness|dryness))\b/.test(text))return false;
    if(name==='Dry impressions'&&/\b(?:off dry|dry shake|dry shaking|dry wet)\b/.test(text))return false;
    return true;
  });
}
function indexFlavorNotes(entry,summary) {
  const tasting=entry.tasting || {};
  const rows=[...(tasting.flavor || []).map(note=>({field:'Palate',note})),...(tasting.aroma || []).map(note=>({field:'Aroma',note}))];
  const texture=[{field:'Body',note:tasting.body},{field:'Finish',note:tasting.finish}];
  return Object.fromEntries(Object.entries(FLAVOR_FILTERS).map(([name,pattern])=>{
    // An identity-only reference may remain discoverable by lexical search,
    // but its unresolved tasting text cannot establish a flavor filter match.
    if(summary.label==='Reference needs confirmation')return [name,[]];
    if(SENSORY_IMPRESSION_FILTERS.has(name)){
      // Do not infer sweetness from vanilla/aroma, dry taste from dry
      // juniper or oak, or a drink's sugar concentration from a style.
      const sensoryRows=[...rows.filter(row=>row.field==='Palate'),...texture];
      return [name,sensoryRows.filter(row=>noteClaimsSensoryImpression(row.note,pattern,name))];
    }
    const matches=rows.filter(row=>noteClaimsFlavor(row.note,pattern));
    const evidence=name==='Creamy' ? [...texture.filter(row=>noteClaimsFlavor(row.note,CREAMY_TEXTURE)),...matches] : matches;
    return [name,evidence];
  }));
}
export function flavorMatchNotes(entry,flavor) {
  return entry._flavorMatches?.[flavor] || [];
}

// A brief is a stage-labelled excerpt of the existing reference, not a
// new tasting. Prefer the palate; never turn an unresolved identity into
// a specific flavor claim. Some unresolved listings have a separately
// scoped producer reference or an explicitly documented style expectation.
export function usableTastingNotes(values) {
  return (values||[]).filter(value=>typeof value==='string' && value.trim() &&
    !/^(?:not (?:established|documented|specified|independently established|separately established|separately specified|independently documented)|unknown|selection-dependent|depends on|unspecified)/i.test(value.trim()));
}
export function tastingSummary(entry,limit=3) {
  const status=entry.research?.flavorCheck?.status||'';
  const profileLevel=entry.research?.profileLevel||'';
  const recipe=['Cocktail','Mocktail'].includes(entry.family);
  const palate=usableTastingNotes(entry.tasting?.flavor);
  const aroma=usableTastingNotes(entry.tasting?.aroma);
  const style=!recipe && /(?:style|sensory) expectation/i.test([profileLevel,...palate,...aroma].join(' '));
  const scopedUnresolved=status==='primary-reference-identity-unresolved' &&
    ['Medium','High'].includes(entry.research?.confidence) && Boolean(profileLevel);
  if(/unresolved/i.test(status)&&!scopedUnresolved&&!style){
    return {label:'Reference needs confirmation',notes:[],field:'',scope:'',text:entry.research?.ambiguityStatus||'Specific tasting not established.'};
  }
  const field=palate.length?'Palate':'Aroma';
  const notes=(palate.length?palate:aroma).slice(0,limit);
  if(!notes.length)return {label:'Tasting detail',notes,field:'',scope:'',text:'Specific tasting notes not documented.'};
  const conditional=/conditional/i.test(status)||scopedUnresolved;
  const label=style?'Style expectation':recipe?`Expected ${field.toLowerCase()}`:`${conditional?'Conditional reference':'Reference'} ${field.toLowerCase()}`;
  return {label,notes,field,scope:!recipe&&(conditional||style)?profileLevel:'',text:notes.join(' · ')};
}

// A narrow sensory lookup indexes only affirmative clauses in the four
// existing tasting stages. It deliberately gives up ambiguous negatives;
// the broad search still exposes all exact source text. Display the whole
// original note, never the extracted clause as a standalone tasting claim.
function indexTastingWords(entry,summary) {
  if (summary.label==='Reference needs confirmation') return [];
  const tasting=entry.tasting||{};
  const rows=[...(tasting.flavor||[]).map(line=>({field:'Palate',line})),
    ...(tasting.aroma||[]).map(line=>({field:'Aroma',line})),{field:'Body',line:tasting.body},{field:'Finish',line:tasting.finish}];
  return indexAffirmativeTastingRows(rows);
}
const UNSUPPORTED_TASTING_CLAUSE=/\b(?:no|not|without|unknown|unconfirmed|unspecified|unresolved|absent|lack(?:s|ing)?|depends|dependent|undocumented|unestablished|unavailable|unverified|unclear|uncertain|missing|neither|nor|never|cannot|cant|doesnt|didnt|isnt|arent|wont|wouldnt)\b/;
function affirmativeTastingClauses(line){
  return typeof line==='string'?line.split(/[;.!?]+/).map(normalizeText).filter(text=>text&&!UNSUPPORTED_TASTING_CLAUSE.test(text)):[];
}
function indexAffirmativeTastingRows(rows) {
  return rows.flatMap(row=>{
    const tokens=affirmativeTastingClauses(row.line).flatMap(tokenize);
    return tokens.length?[{...row,tokens}]:[];
  });
}
// A literal named body-size phrase is different from incidental words in
// other descriptors (lightly tannic, medium-long finish, full flavor).
// Accept a stated range at either endpoint, without inferring an intensity
// from the drink style or inventing any new source wording.
const BODY_SIZE_PHRASE=/\b(light|medium|full)(?: to (light|medium|full))? (?:body|bodied|weight)\b/g;
function bodySizePhrases(text){
  return [...new Set([...text.matchAll(BODY_SIZE_PHRASE)].flatMap(match=>[match[1],match[2]].filter(Boolean)))];
}
function bodySizeQuery(terms){
  const text=terms.join(' ');
  const sizes=bodySizePhrases(text);
  // Preserve token-order tolerance for the isolated two-word query.
  if(!sizes.length&&terms.length===2&&['body','bodied','weight'].includes(terms[0])&&['light','medium','full'].includes(terms[1]))return [terms[1]];
  return sizes;
}
function hasReviewBodySize(entry,stage,sizes){
  if(!sizes.length||!isAdditionalTastingScope(stage))return true;
  if(stage!==ADDITIONAL_TASTING_SCOPE&&stage!=='Additional palate / texture')return false;
  return (entry._additionalTastingRows||[]).some(row=>sizes.every(size=>row.bodySizes?.includes(size)));
}
export function tastingMatchLines(entry,query,stage='') {
  const terms=tokenize(query);
  const additional=isAdditionalTastingScope(stage),exact=isQuotedWordQuery(query);
  const rows=additional?entry._additionalTastingRows||[]:entry._tastingRows||[];
  const reviewFields=ADDITIONAL_STAGE_FIELDS[stage];
  const sizes=additional&&!exact?bodySizeQuery(terms):[];
  if(sizes.length&&!hasReviewBodySize(entry,stage,sizes))return [];
  const otherTerms=sizes.length?terms.filter(term=>!['body','bodied','weight','to',...sizes].includes(term)):terms;
  return rows.filter(row=>(additional?(!reviewFields||reviewFields.includes(row.field)):!TASTING_STAGES.includes(stage)||row.field===stage)&&
    (sizes.length?(sizes.every(size=>row.bodySizes?.includes(size))||otherTerms.some(term=>row.tokens.some(token=>token.startsWith(term)))):(!terms.length||terms.some(term=>(exact?(row.literalTokens||row.tokens):row.tokens).some(token=>exact?token===term:token.startsWith(term))))))
    .map(({field,line})=>({field,line}));
}

// Strict single-word shortcuts into the existing independent tasting search.
// The ordinary search intentionally accepts word prefixes. Offer a shortcut
// only when EVERY matching stage has a literal word (or simple plural), so
// a "pine" shortcut cannot claim pineapple, or a "mint" shortcut minty.
const REFERENCE_EXPLORATION_WORDS=new Set([
  'almond','apple','apricot','banana','berry','blackberry','blueberry','butterscotch','caramel','cassis','cherry',
  'chocolate','cinnamon','citrus','clove','cocoa','coconut','coffee','cranberry','currant','fig','floral','ginger',
  'grape','grapefruit','grass','hazelnut','herbal','honey','leather','lemon','licorice','lime','mango','marshmallow',
  'melon','mint','molasses','nutmeg','oak','olive','orange','peach','pear','pecan','pepper','peppermint','peppery',
  'pine','pineapple','plum','prune','raisin','raspberry','smoke','smoky','spice','strawberry','tobacco','toffee',
  'vanilla','violet','walnut','wheat','wood','oily','creamy','silky','velvety'
]);
export function referenceExplorationOptions(entries,origin,stage,dish='',second=''){
  const ids=[dish,second].filter(Boolean);
  const paired=entry=>ids.every(id=>entry.pairings?.restaurant?.some(pair=>pair.dishId===id));
  if(!origin||!Object.hasOwn(ADDITIONAL_STAGE_FIELDS,stage)||second&&(!dish||dish===second)||!paired(origin))return [];
  const tokens=origin._tastingStageTokens?.[stage]||[];
  const words=[...new Set(tokens.filter(token=>REFERENCE_EXPLORATION_WORDS.has(token)))];
  const peers=entries.filter(entry=>entry.family===origin.family&&!entry.duplicateOf&&paired(entry));
  return words.flatMap(note=>{
    const matches=peers.flatMap(entry=>{
      const prefixes=(entry._tastingStageTokens?.[stage]||[]).filter(token=>token.startsWith(note));
      return prefixes.length?[{id:entry.id,prefixes}]:[];
    });
    if(matches.length<2||!matches.some(match=>match.id===origin.id)||
       matches.some(match=>match.prefixes.some(token=>token!==note&&token!==note+'s')))return [];
    return [{note,count:matches.length}];
  }).sort((a,b)=>a.count-b.count||a.note.localeCompare(b.note)).slice(0,4);
}

export function enrichEntry(entry, index = 0) {
  const tastingTerms = [
    ...(entry.tasting?.aroma || []),
    ...(entry.tasting?.flavor || []),
    entry.tasting?.body,
    entry.tasting?.finish,
  ];

  const pairings = entry.pairings?.restaurant || [];
  const pairingTerms = pairings.flatMap((pairing) => [pairing.name, pairing.reason]);

  const searchable = [
    entry.name,
    ...(entry.aliases || []),
    entry.menu?.displayName,
    entry.family,
    entry.category,
    entry.subtype,
    entry.varietal,
    entry.producer,
    ...(entry.ingredients || []),
    entry.origin?.country,
    entry.origin?.region,
    entry.origin?.display,
    ...(entry.tags || []),
    ...(entry.whiskey?.displayTags || []),
    ...(entry.whiskey?.styleTerms || []),
    ...(entry.research?.caveats || []),
    ...(entry.signatureTraits || []),
    ...tastingTerms,
    ...pairingTerms,
  ].filter(Boolean).join(' ');

  // Search scope is explicit: a dish or caveat match must not masquerade as
  // a beverage ingredient. Retain the original broad searchable index.
  const searchGroups = [
    ['name / identity', [entry.name, ...(entry.aliases || []), entry.menu?.displayName,
      entry.family, entry.category, entry.subtype, entry.varietal, entry.producer,
      entry.origin?.country, entry.origin?.region, entry.origin?.display]],
    ['ingredients', entry.ingredients || []],
    ['tasting notes', tastingTerms],
    ['profile descriptors', [...(entry.tags || []), ...(entry.whiskey?.displayTags || []),
      ...(entry.whiskey?.styleTerms || []), ...(entry.signatureTraits || [])]],
    ['research caveats', entry.research?.caveats || []],
    ['pairing text', pairingTerms],
  ].map(([label,values]) => ({label,text:normalizeText(values.filter(Boolean).join(' '))}));

  // Keep supplied training evidence separate from the active catalog search.
  const sheet = getBuildSheet(entry);
  const trainingLines = sheet?.text ? ['ingredients','build','ice','presentation'].flatMap(field =>
    sheet.text[field].map(line=>({field,line,normalized:normalizeText(line)}))) : [];
  const trainingFieldTokens = sheet?.text ? Object.fromEntries(Object.keys(TRAINING_FIELDS).map(field=>[
    field,trainingLines.filter(row=>row.field===field).flatMap(row=>tokenize(row.line)),
  ])) : {};
  const trainingSearch = sheet?.text ? normalizeText([
    entry.name, ...(entry.aliases || []), sheet.title, sheet.text.kind,
    ...trainingLines.map(row=>row.line),
  ].filter(Boolean).join(' ')) : '';

  const preview = tastingSummary(entry);

  const ingredientRows=(entry.ingredients||[]).filter(value=>typeof value==='string'&&value.trim()).map(line=>({line,tokens:tokenize(line)}));
  const flavorMatches=indexFlavorNotes(entry,preview);
  const tastingRows=indexTastingWords(entry,preview);
  const reference=getIndependentTastingReference(entry);
  const additionalRows=indexAffirmativeTastingRows((reference?.rows||[]).map(({stage,line})=>({field:stage,line}))).map(row=>{
    // These are literal alternative words for an explicitly stated body or
    // weight in this source stage, not a new sensory or ingredient claim.
    const bodyWords=['body','bodied','weight'];
    const weightyMouthfeel=affirmativeTastingClauses(row.line).some(line=>/\bweighty mouthfeel\b/.test(normalizeText(line)));
    return row.field==='Texture / palate'&&(row.tokens.some(token=>bodyWords.includes(token))||weightyMouthfeel)
      ? {...row,literalTokens:row.tokens,tokens:[...new Set([...row.tokens,...bodyWords])],bodySizes:[...new Set(affirmativeTastingClauses(row.line).flatMap(bodySizePhrases))]} : row;
  });
  return {
    ...entry,
    _index: index,
    _search: normalizeText(searchable),
    _searchGroups: searchGroups,
    _directSearch: searchGroups.slice(0,4).map(group=>group.text).join(" "),
    _ingredientRows: ingredientRows,
    _ingredientTokens: ingredientRows.flatMap(row=>row.tokens),
    _tastingRows:tastingRows,
    _additionalTastingRows:additionalRows,
    _tastingTokens:tastingRows.flatMap(row=>row.tokens),
    _tastingStageTokens:{...Object.fromEntries(TASTING_STAGES.map(stage=>[stage,tastingRows.filter(row=>row.field===stage).flatMap(row=>row.tokens)])),[ADDITIONAL_TASTING_SCOPE]:additionalRows.flatMap(row=>row.tokens),...Object.fromEntries(Object.entries(ADDITIONAL_STAGE_FIELDS).map(([scope,fields])=>[scope,additionalRows.filter(row=>fields.includes(row.field)).flatMap(row=>row.tokens)]))},
    _tastingLiteralReviewTokens:{[ADDITIONAL_TASTING_SCOPE]:additionalRows.flatMap(row=>row.literalTokens||row.tokens),...Object.fromEntries(Object.entries(ADDITIONAL_STAGE_FIELDS).map(([scope,fields])=>[scope,additionalRows.filter(row=>fields.includes(row.field)).flatMap(row=>row.literalTokens||row.tokens)]))},
    _trainingSearch: trainingSearch,
    _trainingLines: trainingLines,
    _trainingFieldTokens: trainingFieldTokens,
    _searchName: normalizeText(entry.name),
    _searchAliases: [...(entry.aliases || []), entry.menu?.displayName].filter(Boolean).map(normalizeText),
    _searchIdentity: normalizeText([entry.producer, entry.subtype, entry.varietal, entry.category, entry.family].filter(Boolean).join(" ")),
    _preview: preview.text,
    _previewLabel:preview.label,
    _previewScope:preview.scope,
    _hasPairings: pairingTerms.length > 0,
    _flavorMatches: flavorMatches,
    _flavors: Object.keys(flavorMatches).filter(name=>flavorMatches[name].length),
    _hasCaveat: Boolean(entry.research?.caveats?.length || (entry.research?.ambiguityStatus && entry.research.ambiguityStatus !== 'Clear')),
  };
}

// Navigation only: the existing recorded ingredient wording and the
// separate library product reference are never combined into a recipe or
// a venue-bottle claim. These specific shortened names are reviewed
// references, not a fuzzy brand/variant inference. If the recorded line
// or exact target name changes, the explicit mapping disappears.
const INGREDIENT_NAME_REFERENCES = new Map([
  ["Tito's Vodka",'titos-handmade-vodka',"Tito's Handmade Vodka"],
  ['Gray Whale Gin (sheet spells Grey Whale)','gray-whale-gin','Gray Whale Gin'],
  ['St-Germain','stgermain-elderflower-liqueur','St‑Germain Elderflower Liqueur'],
  ['Licor 43','licor-43-original','Licor 43 Original'],
  ['Amaro Nonino','amaro-nonino-quintessentia','Amaro Nonino Quintessentia'],
  ['Corazón Blanco','corazon-tequila-blanco','Corazón Tequila Blanco'],
  ['Luxardo Amaretto','luxardo-amaretto-di-saschira','Luxardo Amaretto di Saschira'],
  ['Brancamenta','branca-menta','Branca Menta'],
].map(([line,id,name])=>[normalizeText(line),{id,name:normalizeText(name)}]));

// Original training rows are separate evidence from catalog ingredient
// descriptions. Each exact page and full line is curated, not parsed from
// arbitrary batch text or treated as the current house recipe.
const TRAINING_INGREDIENT_REFERENCES = [
  ['saint-vallencourt',9,'2 oz Tito’s','titos-handmade-vodka',"Tito's Handmade Vodka",'name'],
  ['pimp-chalice',27,'0.75 oz Grey Whale Gin','gray-whale-gin','Gray Whale Gin','name'],
  ['pimp-chalice',27,'0.50 oz Grey Goose','grey-goose-vodka','Grey Goose Vodka','name'],
  ['snake-oil-saloon',11,'1.0 oz Corazon Blanco','corazon-tequila-blanco','Corazón Tequila Blanco','name'],
  ['blanche-devereaux-vol-2',29,'0.50oz St Germain','stgermain-elderflower-liqueur','St‑Germain Elderflower Liqueur','name'],
  ['turbo-lover-espresso-martini',13,'1.5 oz Ketel One Vodka','ketel-one-vodka','Ketel One Vodka','exact'],
  ['frozen-bourbon-milk-punch',16,'Liquor 43','licor-43-original','Licor 43 Original','name'],
  ['the-big-lebowski',23,'1.5 oz Svedka','svedka-vodka','SVEDKA Vodka','name'],
  ['hooo-lawd',24,'1 oz Fernet Branca','fernet-branca','Fernet-Branca','exact'],
  ['hooo-lawd',24,'1 oz Fernet Menta','branca-menta','Branca Menta','name'],
  ['shakeys-cajun-bloody-mary',21,'2 oz Grey Goose','grey-goose-vodka','Grey Goose Vodka','name'],
  ['breakfast-old-fashioned',22,'0.5 oz Amaro Nonino','amaro-nonino-quintessentia','Amaro Nonino Quintessentia','name'],
  ['gris-gris-rita',6,'1.75 oz Corazon Blanco','corazon-tequila-blanco','Corazón Tequila Blanco','name'],
  ['jameoretto-sour',7,'.25 oz Luxardo Amaretto','luxardo-amaretto-di-saschira','Luxardo Amaretto di Saschira','name'],
  ['blanche-devereaux-vol-3',4,'.5 oz Luxardo Amaretto','luxardo-amaretto-di-saschira','Luxardo Amaretto di Saschira','name'],
  ['espresso-old-fashioned',2,'1 oz Old Forester Rye','old-forester-rye','Old Forester Rye','exact'],
  ['espresso-old-fashioned',2,'.25 oz Licor 43','licor-43-original','Licor 43 Original','name'],
];

export function buildIngredientReferences(entries) {
  const recipes=entries.filter(entry=>['Cocktail','Mocktail'].includes(entry.family));
  const products=entries.filter(entry=>!['Cocktail','Mocktail'].includes(entry.family));
  const byId=new Map(products.map(entry=>[entry.id,entry]));
  const byName=new Map();
  for(const entry of products){
    const key=normalizeText(entry.name);
    if(!key)continue;
    if(!byName.has(key))byName.set(key,[]);
    byName.get(key).push(entry);
  }
  const forward=new Map(),reverse=new Map();
  for(const recipe of recipes){
    const seen=new Set();
    for(const line of recipe.ingredients||[]){
      const key=normalizeText(line);
      const exact=byName.get(key)||[];
      if(exact.length>1)continue;
      const mapped=INGREDIENT_NAME_REFERENCES.get(key);
      const candidate=exact[0]||byId.get(mapped?.id);
      const kind=exact.length?'exact':'name';
      if(!candidate || candidate._previewLabel==='Reference needs confirmation' ||
        (kind==='name'&&normalizeText(candidate.name)!==mapped?.name))continue;
      // One destination per recipe/product keeps forward and reverse
      // navigation unambiguous; the source ingredient list stays intact.
      if(seen.has(candidate.id))continue;
      seen.add(candidate.id);
      const row={recipeId:recipe.id,productId:candidate.id,line,kind};
      if(!forward.has(recipe.id))forward.set(recipe.id,[]);
      if(!reverse.has(candidate.id))reverse.set(candidate.id,[]);
      forward.get(recipe.id).push(row);
      reverse.get(candidate.id).push(row);
    }
  }
  const trainingForward=new Map(),trainingReverse=new Map();
  const recipesById=new Map(recipes.map(recipe=>[recipe.id,recipe]));
  for(const [recipeId,page,line,productId,expectedName,kind] of TRAINING_INGREDIENT_REFERENCES){
    const recipe=recipesById.get(recipeId),product=byId.get(productId);
    const sheet=recipe&&getBuildSheet(recipe);
    if(!product||product._previewLabel==='Reference needs confirmation'||
      normalizeText(product.name)!==normalizeText(expectedName)||
      (byName.get(normalizeText(product.name))||[]).length!==1||
      sheet?.page!==page||!sheet.text?.ingredients.includes(line))continue;
    const row={recipeId,productId,page,line,kind};
    if(!trainingForward.has(recipeId))trainingForward.set(recipeId,[]);
    if(!trainingReverse.has(productId))trainingReverse.set(productId,[]);
    trainingForward.get(recipeId).push(row);
    trainingReverse.get(productId).push(row);
  }
  return {forward,reverse,trainingForward,trainingReverse};
}

export function deriveFacets(entries) {
  const familyCounts = { All: entries.length };
  const categoryCounts = new Map();
  const producers = new Set();
  const dishCounts = new Map();

  for (const entry of entries) {
    familyCounts[entry.family] = (familyCounts[entry.family] || 0) + 1;
    const key = `${entry.family}::${entry.category}`;
    categoryCounts.set(key, (categoryCounts.get(key) || 0) + 1);
    if (entry.producer) producers.add(entry.producer);
    for (const id of new Set((entry.pairings?.restaurant || []).map(pair=>pair.dishId).filter(Boolean))) dishCounts.set(id,(dishCounts.get(id)||0)+1);
  }

  return { familyCounts, categoryCounts, dishCounts, producerCount: producers.size };
}

// Only recorded menu words and aliases, not inferred ingredients. Index a
// few literal joined menu spellings as their familiar separated words too;
// arbitrary substring matching (ham in graham; fish in crawfish) is misleading.
const DISH_JOINED_WORDS = new Map([
  ['cornbread',['cornbread','corn','bread']],
  ['crabcake',['crabcake','crab','cake']],
  ['redfish',['redfish','red','fish']],
  ['hushpuppies',['hushpuppies','hush','puppies']],
]);
function dishTokens(text) {
  const words=tokenize(text);
  // Menu headings use Benedicts and Po' Boys while each dish is singular.
  // Expand only these recorded group spellings, not arbitrary noun stemming.
  return words.flatMap((word,i)=>{
    if(word==='benedict')return ['benedict','benedicts'];
    if(word==='boy' && words[i-1]==='po')return ['boy','boys'];
    if(word==='poboy')return ['poboy','poboys'];
    return DISH_JOINED_WORDS.get(word) || [word];
  });
}
const matchesDishTerm = (tokens,term)=>tokens.some(token=>token.startsWith(term));
const matchesDishTerms = (tokens,terms)=>terms.every(term=>matchesDishTerm(tokens,term));

export function dishSearchAlias(dish, query = '') {
  const terms=tokenize(query);
  if (!terms.length) return '';
  const current=dishTokens([dish.name,dish.components,dish.service,dish.menuSection].filter(Boolean).join(' '));
  const missing=terms.filter(term=>!matchesDishTerm(current,term));
  if (!missing.length) return '';
  return (dish.aliases||[]).find(alias=>missing.some(term=>matchesDishTerm(dishTokens(alias),term))) || '';
}

// Context-only lookup is limited to one recorded special name plus
// ordinary dish words. Never combine separate programs or index the
// evidence text as if that text described ordinary recipe ingredients.
function matchDishServiceLabel(dish,words,terms,preparedIdentity=null) {
  if(!terms.length||matchesDishTerms(words,terms))return '';
  // Combine a special name with dish identity/ingredients, never the
  // ordinary service or section label: "Lunch Special" must not imply
  // that a Wednesday or evening promotion belongs to the lunch program.
  const identityWords=preparedIdentity||[...dishTokens([dish.name,dish.components].filter(Boolean).join(' ')),...(dish.aliases||[]).flatMap(dishTokens)];
  const phrase=' '+terms.join(' ')+' ';
  return (dish.serviceEvidence||[]).find(note=>
    matchesDishTerms([...identityWords,...dishTokens(note.label)],terms)||
    // A full literal program heading can be searched as a phrase. Do
    // not treat "prime rib" alone as matching the Tomahawk promotion.
    (note.aliases||[]).some(alias=>phrase.includes(' '+normalizeText(alias)+' ')&&matchesDishTerms([...identityWords,...dishTokens(alias)],terms))
  )?.label||'';
}
export function dishServiceContextMatch(dish,query='',service='') {
  if(Object.hasOwn(DISH_PROGRAMS,service))return programDishNote(dish,service,query)?.label||'';
  const words=[...dishTokens([dish.name,dish.components,dish.service,dish.menuSection].filter(Boolean).join(' ')),...(dish.aliases||[]).flatMap(dishTokens)];
  return matchDishServiceLabel(dish,words,tokenize(query));
}

// A menu record can belong to lunch, dinner and dessert at the same
// time. Use only its recorded service label, never inferred components.
export const DISH_SERVICES = ['Brunch','Lunch','Dinner','Dessert'];
// Exact recorded note labels, not inferred hours, dish availability or ordinary meals.
export const DISH_PROGRAMS=Object.freeze({
  'program:happy-hour':{label:'Happy Hour',notes:['Happy Hour bar bites','Happy Hour oysters','Happy Hour wings']},
  'program:happy-hour-bar-bites':{label:'Happy Hour bar bites',notes:['Happy Hour bar bites']},
  'program:happy-hour-oysters':{label:'Happy Hour oysters',notes:['Happy Hour oysters']},
  'program:happy-hour-wings':{label:'Happy Hour wings',notes:['Happy Hour wings']},
  'program:you-pick-2':{label:'You Pick 2 lunch special',notes:['You Pick 2 lunch special']},
  'program:wild-oyster-wednesday':{label:'Wild Oyster Wednesdays',notes:['Wednesday oyster special']},
  'program:fat-tuesdays':{label:'Fat Tuesdays',notes:['Fat Tuesday wings special','Fat Tuesday po’ boy special']},
  'program:prime-rib-thursday':{label:'Prime Rib Thursday',notes:['Thursday tomahawk special','Thursday special · October 12, 2026 PDF']},
});
// Exact food intent only. Bare beverage programs and partial dish names
// keep their original search meaning; no mixed group-price membership.
const GLOBAL_FOOD_PROGRAM_QUERIES=Object.freeze({
  'happy hour food':'program:happy-hour','happy hour food specials':'program:happy-hour','happy hour food menu':'program:happy-hour',
  'happy hour bar bites':'program:happy-hour-bar-bites','happy hour oysters':'program:happy-hour-oysters','happy hour wings':'program:happy-hour-wings',
  'you pick 2':'program:you-pick-2','you pick 2 lunch special':'program:you-pick-2','you pick two':'program:you-pick-2','you pick two lunch special':'program:you-pick-2',
  'wild oyster wednesdays':'program:wild-oyster-wednesday','wild oyster wednesday':'program:wild-oyster-wednesday',
  'fat tuesday food':'program:fat-tuesdays','fat tuesdays food':'program:fat-tuesdays','fat tuesday food specials':'program:fat-tuesdays','fat tuesdays food specials':'program:fat-tuesdays',
  'prime rib thursday':'program:prime-rib-thursday','prime rib thursdays':'program:prime-rib-thursday'
});
// Strip only a fixed question/lookup prefix. The entire remaining subject
// must be a known exact recorded program alias; no fuzzy, date, price,
// allergy, or other inferred request is accepted.
function exactProgramQuestionSubject(text){
  const cost=/^(?:what|how much) (?:do|does) (?:the )?(.+) cost$/.exec(text);
  const match=/^(?:(?:whats|what is) (?:the )?price of|whats|what (?:is|are)|how much (?:is|are)|show(?: me)?|prices? (?:of|for)) (?:the )?(.+)$/.exec(text);
  return cost?.[1]||match?.[1]||'';
}
export function exactFoodProgramQuery(query){
  const text=normalizeText(query);
  if(Object.hasOwn(GLOBAL_FOOD_PROGRAM_QUERIES,text))return GLOBAL_FOOD_PROGRAM_QUERIES[text];
  const subject=exactProgramQuestionSubject(text);
  return Object.hasOwn(GLOBAL_FOOD_PROGRAM_QUERIES,subject)?GLOBAL_FOOD_PROGRAM_QUERIES[subject]:'';
}
export const DISH_LOOKUP_SERVICES=Object.freeze([...DISH_SERVICES,...Object.keys(DISH_PROGRAMS)]);
export const dishLookupServiceLabel=service=>Object.hasOwn(DISH_PROGRAMS,service)?DISH_PROGRAMS[service].label:service||'Any service';
// Dated program headings, not a schedule/holiday/opening-hours assertion.
// Calendar-day choice is in venue time, independent of device time zone.
const VENUE_DAY_DISH_SHORTCUTS=Object.freeze({Monday:'program:you-pick-2',Tuesday:'program:fat-tuesdays',Wednesday:'program:wild-oyster-wednesday',Thursday:'program:prime-rib-thursday',Friday:'program:you-pick-2',Saturday:'Brunch',Sunday:'Brunch'});
// Ambiguous exact wording offers both independent source routes, never a
// merged special list or a claim of current service.
export function isVenueDayChoiceQuery(query){
  const words=normalizeText(query),subject=exactProgramQuestionSubject(words);
  const aliases=['todays specials','today specials'];
  return aliases.includes(words)||aliases.includes(subject);
}
export function isVenueDayFoodQuery(query){
  const words=normalizeText(query),subject=exactProgramQuestionSubject(words);
  const aliases=['todays food specials','today food specials','todays dish specials','today dish specials','todays food special','todays dish special'];
  return aliases.includes(words)||aliases.includes(subject);
}
export function getVenueDishDayShortcut(date=new Date()){
  try{
    const day=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',weekday:'long'}).format(date);
    const service=VENUE_DAY_DISH_SHORTCUTS[day];
    return service?{day,service,label:dishLookupServiceLabel(service)}:null;
  }catch{return null;}
}

// One useful dated beverage program by venue weekday. These are headings
// already in the source chart, never a claim of current hours or stock.
const VENUE_DAY_BEVERAGE_QUERY=Object.freeze({
  Monday:'bourbon bash drinks',Tuesday:'fat tuesday drinks',Wednesday:'happy hour menu',
  Thursday:'happy hour menu',Friday:'happy hour menu',Saturday:'brunch drink special',Sunday:'brunch drink special'
});
export function isVenueDayBeverageQuery(query){
  const words=normalizeText(query),subject=exactProgramQuestionSubject(words);
  const aliases=['todays drink specials','today drink specials','todays beverage specials','today beverage specials','todays drink special','todays beverage special'];
  return aliases.includes(words)||aliases.includes(subject);
}
export function getVenueBeverageDayShortcut(date=new Date()){
  const day=getVenueDishDayShortcut(date)?.day;
  const query=day&&VENUE_DAY_BEVERAGE_QUERY[day],count=query?getDailyDrinkSpecialRows(query).length:0;
  return count?{day,query,count}:null;
}

function programDishNote(dish,service,query='',prepared=null){
  if(!Object.hasOwn(DISH_PROGRAMS,service))return null;
  const notes=(dish.serviceEvidence||[]).filter(note=>DISH_PROGRAMS[service].notes.includes(note.label)&&typeof note.sourceUrl==='string'&&note.sourceUrl.startsWith('https://voodoobayou.com/'));
  const terms=prepared?.terms||tokenize(query);
  if(!terms.length)return notes[0]||null;
  const identity=prepared?.identity||[...dishTokens([dish.name,dish.components].filter(Boolean).join(' ')),...(dish.aliases||[]).flatMap(dishTokens)];
  const phrase=' '+terms.join(' ')+' ';
  // Same special labels only. A literal full alias can be matched, never
  // another program or a fragment of a program alias as a dish ingredient.
  return notes.find(note=>matchesDishTerms([...identity,...dishTokens(note.label)],terms)||
    (note.aliases||[]).some(alias=>phrase.includes(' '+normalizeText(alias)+' ')&&matchesDishTerms([...identity,...dishTokens(alias)],terms)))||null;
}
export const dishServiceMatches = (dish,service='') => !service ||
  (Object.hasOwn(DISH_PROGRAMS,service)?Boolean(programDishNote(dish,service)):
    DISH_SERVICES.includes(service)&&tokenize(dish.service || '').includes(normalizeText(service)));

// Explicit regular meal menu amounts. Do not conflate dayparts, specials,
// meal combinations, or portion-specific discounts with regular listings.
const REGULAR_DISH_PRICE_ROWS=[
  ["cornbread","$9.50","$13.50",null],
  ["cajun-crab-hushpuppies","$12.99","$14.99",null],
  ["gator","$16.99","$16.99",null],
  ["biscuits","$14.99","$14.99",null],
  ["wings","$14.99","$16.99","8 wings"],
  ["eggs","$14.99","$14.99",null],
  ["tomato","$16.99","$16.99",null],
  ["bbq-shrimp","$16.99","$18.99",null],
  ["corn-ribs","$8.99","$9.99",null],
  ["garden-district-ceviche","$16.99","$17.99",null],
  ["salmon-tartare","$17.99","$18.99",null],
  ["caesar","$14.99","$15.99",null],
  ["pear","$14.99","$16.99",null],
  ["roasted-peach-salad","$14.99","$16.99",null],
  ["gumbo","$11.99 small / $21.99 large","$12.99 small / $22.99 large","Small/Large labels as listed; not cup/bowl equivalence."],
  ["fried-chicken","$19.99","$24.99",null],
  ["waffles","$26.99","$29.99",null],
  ["carbonara","$19.99","$24.99",null],
  ["voodoo-krewe-snapper","$34.99","$34.99",null],
  ["etouffee","$22.99","$24.99",null],
  ["jambalaya","$24.99","$34.99",null],
  ["mushroom","$21.99","$24.99",null],
  ["roast-chicken","$19.99","$24.99",null],
  ["redfish","$39.99","$44.99",null],
  ["salmon","$19.99","$29.99",null],
  ["crab","$38.99","$39.99",null],
  ["hanger-steak","$30.99","$34.99",null],
  ["ribeye","$54.99","$64.99",null],
  ["filet","$49.99","$49.99",null],
  ["cajun-tomahawk","$125.99","$149.99",null],
  ["blackened-chicken-po-boy","$14.99","$17.99",null],
  ["shrimp-po-boy","$15.99","$19.99",null],
  ["fried-oyster-po-boy","$14.99","$18.99",null],
  ["prime-rib-po-boy","$22.99","$23.99",null],
  ["fried-chicken-sandwich","$15.99","$19.99",null],
  ["burger","$15.99","$17.99",null],
  ["raw-oysters","$15.99 half dozen / $24.99 dozen","$16.99 half dozen / $24.99 dozen","Half dozen/dozen labels as listed; not per-oyster special price."],
  ["wood-oysters","$18.99","$18.99","5 oysters"],
  ["oysters-rockefeller","$17.99","$18.99","5 oysters"],
  ["frenchmen-fried-oysters","$16.99","$16.99","5 oysters"],
  ["tasso-ham-mac-cheese","$13","$13",null],
  ["crawfish-cornbread-stuffing","$8","$8",null],
  ["smokey-collards","$9","$9",null],
  ["scalloped-potatoes","$11","$11",null],
  ["braised-green-beans","$9","$9",null],
  ["cajun-waffle-fries","$8","$8",null],
  ["red-beans-rice","$11","$11",null],
  ["charred-broccolini-cauliflower","$14","$14",null],
  ["beignets","$12.99","$12.99",null],
  ["chocolate","$14.99","$14.99",null],
  ["date-cake","$12.99","$12.99",null],
  ["holy-sunday","$15.99","$15.99",null],
  ["elvis","$13.99","$13.99",null],
];
const REGULAR_DISH_PRICE_MAP=new Map(REGULAR_DISH_PRICE_ROWS.map(([id,lunch,dinner,portion])=>[id,{lunch,dinner,portion}]));
// Regular menu serving descriptions separately reviewed on Dec 28. These are
// not printed price units: preserve the recorded base-amount comparison and
// never carry these descriptions into specials, combinations or Brunch.
const REGULAR_DISH_SERVINGS=new Map([
  ['hanger-steak','8 oz bone-in'],
  ['ribeye','16 oz bone-in'],
  ['filet','8 oz'],
  ['cajun-tomahawk','38 oz'],
  ['fried-chicken','4 pieces'],
]);
// The Brunch menu separately states these four base portions. Optional
// additions (e.g. avocado toast bacon), unspecified Benedict egg counts and
// ordinary Lunch/Dinner portions must not become Brunch base quantities.
const REGULAR_BRUNCH_SERVINGS=new Map([
  ['bayou-breakfast-slam','2 eggs'],
  ['avocado-toast','2 poached eggs'],
  ['steak-eggs','6 oz blackened sirloin · 2 eggs'],
  ['eggs-sardou','3 baked eggs'],
]);
export function getPublishedRegularDishServing(dish,service){
  if(dish?.status!=='listed'||!['Lunch','Dinner','Brunch'].includes(service)||!dishServiceMatches(dish,service)||!compatibleMenuPriceEvidence(dish,'2026-12-28'))return null;
  const text=(service==='Brunch'?REGULAR_BRUNCH_SERVINGS:REGULAR_DISH_SERVINGS).get(dish.id);
  return text?{text,checkedAt:'2026-12-28',sourceUrl:'https://voodoobayou.com/menu/'}:null;
}

// Brunch is its own explicit source section; included side choices do
// not receive a hypothetical standalone menu price.
const REGULAR_BRUNCH_PRICE_MAP=new Map([
  ["bayou-breakfast-slam","$20",null],
  ["avocado-toast","$20","Optional 2 bacon pieces +$3, not included in base."],
  ["steak-eggs","$30",null],
  ["eggs-sardou","$19",null],
  ["gravy","$16",null],
  ["voodoo-brunch-burger","$19",null],
  ["banana-french-toast-sticks","$13",null],
  ["crab-benedict","$26",null],
  ["crawfish-benedict","$20",null],
  ["bacon-benedict","$19",null],
].map(([id,brunch,portion])=>[id,{brunch,portion}]));
function recordedRegularDishRow(dish,service){
  if(dish?.status!=='listed'||!['Lunch','Dinner','Brunch'].includes(service)||!dishServiceMatches(dish,service))return null;
  return (service==='Brunch'?REGULAR_BRUNCH_PRICE_MAP:REGULAR_DISH_PRICE_MAP).get(dish.id)||null;
}
export function regularDishPriceNeedsRecheck(dish,service=''){
  if(!dish||compatibleMenuPriceEvidence(dish,'2026-12-26'))return false;
  if(service==='Dessert'){
    const row=recordedRegularDishRow(dish,'Lunch');
    return Boolean(row&&recordedRegularDishRow(dish,'Dinner')&&row.lunch===row.dinner&&dishServiceMatches(dish,'Dessert'));
  }
  return (service?[service]:['Lunch','Dinner','Brunch']).some(meal=>recordedRegularDishRow(dish,meal));
}
export function getPublishedRegularDishRate(dish,service){
  const row=recordedRegularDishRow(dish,service);
  if(!row||!compatibleMenuPriceEvidence(dish,'2026-12-26'))return null;
  const listedServing=getPublishedRegularDishServing(dish,service);
  return {service,rate:row[service.toLowerCase()],portion:row.portion,checkedAt:'2026-12-26',sourceUrl:'https://voodoobayou.com/menu/',regular:true,...(listedServing?{listedServing}:{})};
}
// Dessert is a browsing category, not a separate price listing. Show a
// combined rate only when both named regular meal menus actually agree.
export function getPublishedDessertDishRate(dish){
  if(!dish||!dishServiceMatches(dish,'Dessert'))return null;
  const lunch=getPublishedRegularDishRate(dish,'Lunch'),dinner=getPublishedRegularDishRate(dish,'Dinner');
  if(!lunch||!dinner||lunch.rate!==dinner.rate||lunch.portion!==dinner.portion||
    lunch.checkedAt!==dinner.checkedAt||lunch.sourceUrl!==dinner.sourceUrl)return null;
  return {...lunch,service:'Lunch / Dinner'};
}
export function getPublishedRegularDishRates(dish){
  return ['Lunch','Dinner','Brunch'].map(service=>getPublishedRegularDishRate(dish,service)).filter(Boolean);
}

// Independent, unchanged ordinary menu rechecks. Keep the original primary
// and price evidence dates intact; this does not certify actual ingredients,
// available stock or service. A changed identity, wording, scope or amount
// must never inherit a prior recheck merely because its stable ID matches.
const REGULAR_DISH_RECHECKS=new Map([
  ['garden-district-ceviche',['Garden District Ceviche','2026-09-07','Fresh catch with citrus tomato water, small heirloom tomatoes, corn, red onion, jalapeños and crisp shallots','$16.99','$17.99']],
  ['corn-ribs',['Corn Ribs','2026-10-03','Cane vinegar aioli, Parmesan and blackening','$8.99','$9.99']],
  ['roasted-peach-salad',['Roasted Peach Salad','2026-09-07','Roasted peach, arugula, whipped ricotta, cornbread crumble, pink peppercorn, candied pecans and lemon-thyme vinaigrette','$14.99','$16.99']],
  ['voodoo-krewe-snapper',['Voodoo Krewe Snapper','2026-09-07','Snapper with Creole sauce, braised green beans and crawfish-cornbread stuffing','$34.99','$34.99']],
]);
export function getRegularDishRecheck(dish){
  const row=REGULAR_DISH_RECHECKS.get(dish?.id),sourceUrl='https://voodoobayou.com/menu/';
  if(!row||dish.status!=='listed'||dish.service!=='Lunch / Dinner'||dish.sourceUrl!==sourceUrl||
    dish.name!==row[0]||dish.checkedAt!==row[1]||dish.components!==row[2])return null;
  const lunch=getPublishedRegularDishRate(dish,'Lunch'),dinner=getPublishedRegularDishRate(dish,'Dinner');
  if(lunch?.rate!==row[3]||dinner?.rate!==row[4]||lunch.sourceUrl!==sourceUrl||dinner.sourceUrl!==sourceUrl)return null;
  return {checkedAt:'2026-12-29',sourceUrl,scope:'Lunch / Dinner'};
}


// Compare only the recorded amount for the same literal printed portion
// within the two ordinary meal menus. No per-person or serving-size inference.
function comparePrintedDishRates(firstRate,secondRate){
  const comparisons=[];
  if(!firstRate||!secondRate||firstRate.sourceUrl!==secondRate.sourceUrl||firstRate.checkedAt!==secondRate.checkedAt||firstRate.portion!==secondRate.portion)return comparisons;
  const parts=rate=>{
    const rows=new Map();
    for(const printed of String(rate.rate||'').split(' / ')){
      const match=/^\$([0-9]+)(?:\.([0-9]{1,2}))?(?: (small|large|half dozen|dozen))?$/.exec(printed);
      if(!match)return null;
      const key=match[3]||'';
      if(rows.has(key))return null;
      rows.set(key,Number(match[1])*100+Number((match[2]||'').padEnd(2,'0')));
    }
    return rows;
  };
  const l=parts(firstRate),d=parts(secondRate);
  if(l&&d)for(const [key,firstCents] of l){
    if(!d.has(key))continue;
    const secondCents=d.get(key);
    comparisons.push({label:key||firstRate.portion||'listed base amount',firstCents,secondCents,differenceCents:secondCents-firstCents});
  }
  return comparisons;
}
export function compareDishMealPrices(dish){
  const lunch=getPublishedRegularDishRate(dish,'Lunch'),dinner=getPublishedRegularDishRate(dish,'Dinner');
  return {lunch,dinner,comparisons:comparePrintedDishRates(lunch,dinner).map(row=>({label:row.label,lunchCents:row.firstCents,dinnerCents:row.secondCents,differenceCents:row.differenceCents}))};
}
// Only an explicitly named ordinary meal. Printed rates can be compared,
// not a guarantee that different dishes have equivalent sizes or ingredients.
export function compareDishRegularPrices(first,second,service){
  const firstRate=getPublishedRegularDishRate(first,service),secondRate=getPublishedRegularDishRate(second,service);
  return {firstRate,secondRate,comparisons:first?.id!==second?.id?comparePrintedDishRates(firstRate,secondRate):[]};
}

// Same-dish price changes across ordinary meal menus are a source roster,
 // not an overall food-price rank or a serving comparison.
const DISH_MEAL_PRICE_ROSTER_WORDS=Object.freeze({'dinner regular price higher':'dinner-higher','lunch regular price higher':'lunch-higher','same lunch and dinner regular prices':'same'});
export function parseFoodMealPriceRosterLookup(query){
  const text=normalizeText(query);return Object.hasOwn(DISH_MEAL_PRICE_ROSTER_WORDS,text)?DISH_MEAL_PRICE_ROSTER_WORDS[text]:'';
}
export function exactFoodMealPriceRosterQuery(query){
  const text=normalizeText(query);
  const mode=/^(?:which|what) dishes cost more at dinner than lunch$/.test(text)?'dinner-higher':/^(?:which|what) dishes cost more at lunch than dinner$/.test(text)?'lunch-higher':/^(?:which|what) dishes cost the same at (?:lunch and dinner|dinner and lunch)$/.test(text)?'same':'';
  return mode?{words:Object.keys(DISH_MEAL_PRICE_ROSTER_WORDS).find(key=>DISH_MEAL_PRICE_ROSTER_WORDS[key]===mode),mode}:null;
}
function foodMealPriceRosterServiceMatches(dish,service){
  return !service||['Lunch','Dinner','Dessert'].includes(service)&&dishServiceMatches(dish,service);
}
function foodMealPriceRosterComparisonMatches({lunch,dinner,comparisons},mode){
  if(!comparisons.length)return false;
  if(mode==='any')return true;
  if(mode==='same')return comparisons.length===lunch.rate.split(' / ').length&&comparisons.length===dinner.rate.split(' / ').length&&comparisons.every(row=>row.differenceCents===0);
  return mode==='dinner-higher'?comparisons.some(row=>row.differenceCents>0):mode==='lunch-higher'?comparisons.some(row=>row.differenceCents<0):false;
}
export function foodMealPriceRosterMatches(dish,mode,service=''){
  return Boolean(mode&&foodMealPriceRosterServiceMatches(dish,service)&&foodMealPriceRosterComparisonMatches(compareDishMealPrices(dish),mode));
}
// One ephemeral pass per lookup render. Its prospective service counts,
// current rows and source coverage all reuse exactly the same comparisons.
// No cache survives a replacement roster or a later render.
export function prepareDishMealPriceRoster(dishes,mode,compare=compareDishMealPrices){
  const rows=dishes.map(dish=>{const comparison=compare(dish);return {dish,eligible:foodMealPriceRosterComparisonMatches(comparison,'any'),matches:foodMealPriceRosterComparisonMatches(comparison,mode)};}).sort((a,b)=>a.dish.name.localeCompare(b.dish.name));
  const select=(service,field)=>rows.filter(row=>row[field]&&foodMealPriceRosterServiceMatches(row.dish,service)).map(row=>row.dish);
  return {search:(service='')=>select(service,'matches'),eligible:(service='')=>select(service,'eligible')};
}
// Explicit currency-only shortcuts. Never reinterpret a dish name or the
// number in a program name. Only actual base regular-menu rate amounts are
// searched; add-on charges, per-item specials and combinations are excluded.
export function parseRegularDishPriceQuery(query){
  const raw=String(query||'').trim().replace(/\?$/,'').trim();
  // A few context-neutral lookup prefixes keep the entire remaining
  // expression currency-only. No dish/product words, totals or promotions.
  const wrapped=raw.match(/^(?:show(?: me)?|what (?:can|could) i get(?: for)?)\s+(.+)$/i);
  const text=wrapped?wrapped[1].trim():raw;
  const range=text.match(/^between\s+\$([0-9]{1,4})(?:\.([0-9]{1,2}))?\s+and\s+\$([0-9]{1,4})(?:\.([0-9]{1,2}))?$/i)||text.match(/^\$([0-9]{1,4})(?:\.([0-9]{1,2}))?\s*[-–—]\s*\$?([0-9]{1,4})(?:\.([0-9]{1,2}))?$/);
  if(range){
    const minCents=Number(range[1])*100+Number((range[2]||'').padEnd(2,'0'));
    const maxCents=Number(range[3])*100+Number((range[4]||'').padEnd(2,'0'));
    return {kind:'range',minCents,maxCents,valid:minCents<=maxCents};
  }
  const match=text.match(/^(?:(under|less than|below|at most|up to|no more than)\s+)?\$([0-9]{1,4})(?:\.([0-9]{1,2}))?$/i);
  if(!match)return null;
  const cents=Number(match[2])*100+Number((match[3]||'').padEnd(2,'0'));
  const operator=match[1]?.toLowerCase();
  return {kind:['under','less than','below'].includes(operator)?'under':operator?'at-most':'exact',cents};
}
// A joint local food-price lookup matches an exact positive phrase in the
// recorded regular description only. Keep this grammar separate from the
// context-neutral amount parser used by drink pricing.
export function parseFoodPriceLookupQuery(query){
  const direct=parseRegularDishPriceQuery(query);if(direct)return direct;
  const raw=String(query||'').trim().replace(/\?$/,'').trim();
  const joint=/^(.+?)\s+lists?\s+(.+)$/i.exec(raw);
  const reverse=joint?null:/^lists?\s+(.+?)\s+((?:(?:under|less than|below|at most|up to|no more than|between)\s+)?\$[0-9].*)$/i.exec(raw);
  if(!joint&&!reverse)return null;
  const price=parseRegularDishPriceQuery(joint?joint[1]:reverse[2]),words=normalizeText(joint?joint[2]:reverse[1]);
  return price&&positiveReferenceGroups(words)?{...price,componentWords:words}:null;
}
// Exact source wording is opt-in, unlike broad word-prefix dish search.
export function parseFoodWordingLookupQuery(query){
  const raw=String(query||'').trim().replace(/\?$/,'').trim();
  if(raw.includes('$'))return '';
  const match=/^lists?\s+(.+)$/i.exec(raw);
  const words=match?normalizeText(match[1]):'';
  return words&&positiveReferenceGroups(words)?words:'';
}
export function exactFoodWordingQuery(query){
  const raw=String(query||'').trim().replace(/\?$/,'').trim();
  const match=/^(?:what|which)\s+(?:(lunch|dinner|brunch)\s+)?(?:food|dishes|menu dishes)\s+(lists?\s+.+)$/i.exec(raw);
  const dessert=match?null:/^(?:what|which)\s+desserts?\s+(lists?\s+.+)$/i.exec(raw);
  const words=match?.[2]||dessert?.[1]||'',componentWords=parseFoodWordingLookupQuery(words);
  if(!componentWords)return null;
  const service=dessert?'Dessert':DISH_SERVICES.find(s=>s.toLowerCase()===match[1]?.toLowerCase())||'';
  return {words,componentWords,service};
}
export function foodDescriptionWordsMatch(description,words){
  const groups=words&&positiveReferenceGroups(words),text=' '+normalizeText(description)+' ';
  return Boolean(groups&&groups.sets.every(terms=>text.includes(' '+terms.join(' ')+' ')));
}
export function recordedFoodWordingMatches(dish,words,service=''){
  return Boolean(words&&dish&&dish.status!=='not-found'&&
    (service?DISH_SERVICES.includes(service)&&dishServiceMatches(dish,service):DISH_SERVICES.some(s=>dishServiceMatches(dish,s)))&&
    foodDescriptionWordsMatch(dish.components,words));
}
// Explicit food-only global budget intent. Keep its amount separate from
// ordinary beverage search; the local food price lookup consumes that amount.
export function exactFoodBudgetQuery(query){
  const raw=String(query||'').trim().replace(/\?$/,'').trim();
  const scoped=/^(?:(?:show(?: me)?|what|which)\s+)?(?:the\s+)?(?:(lunch|dinner|brunch)\s+(?:food|dishes|menu dishes)|desserts?)(?:\s+(?:is|are|costs?))?\s+(.+)$/i.exec(raw);
  const match=scoped?null:/^(?:(?:show(?: me)?|what|which)\s+)?(?:the\s+)?(?:food|dishes|menu dishes)(?:\s+(?:is|are))?\s+(.+)$/i.exec(raw);
  if(!scoped&&!match)return null;
  const words=(scoped?scoped[2]:match[1]).trim(),price=parseFoodPriceLookupQuery(words);
  const service=scoped?DISH_SERVICES.find(value=>value.toLowerCase()===(scoped[1]||'dessert').toLowerCase()):'';
  return price&&price.valid!==false?{words,price,...(service?{service}:{})}:null;
}
// Drink surfaces can also name the drink corpus explicitly. Food lookup
// deliberately continues to call the context-neutral price parser.
export const DRINK_QUESTION_FAMILIES=Object.freeze({wine:'Wine',wines:'Wine',cocktail:'Cocktail',cocktails:'Cocktail',beer:'Beer',beers:'Beer',whiskey:'Whiskey',whiskeys:'Whiskey',whisky:'Whiskey',whiskies:'Whiskey',spirit:'Spirit',spirits:'Spirit',mocktail:'Mocktail',mocktails:'Mocktail','soft drink':'Soft Drink','soft drinks':'Soft Drink',water:'Water',rtd:'RTD',rtds:'RTD'});
export function positiveReferenceTerms(words){
  const terms=words.split(' ');
  return words.length<=64&&terms.length<=5&&terms.every(term=>/^[a-z0-9]+$/.test(term))&&!terms.some(term=>/^(?:no|not|without|free|exclude|excluding|avoid|and|or|allerg.*|safe|unsafe|dietary|intoleran.*)$/.test(term))?terms:null;
}
// Keep the same positive-word and length rules in both source queries.
export function positiveReferenceGroups(request){
  const groups=request.split(' and ');
  if(groups.length>2||groups.some(group=>!group))return null;
  const sets=groups.map(positiveReferenceTerms),terms=sets.every(Boolean)?sets.flat():null;
  if(!terms||terms.length>5||request.length>64||groups.length===2&&groups[0]===groups[1])return null;
  return {sets,words:terms.join(' '),request:groups.length===2?request:''};
}
// Exact published regular section wording; special/group prices remain separate.
const REGULAR_PRICE_SECTION_SUBJECTS=Object.freeze({'brunch cocktails':'brunch','spirit forward cocktails':'spirit-forward','frozen cocktails':'frozen','after dinner cocktails':'after-dinner','after dinner drinks':'after-dinner'});
export function regularPriceSectionSubject(words){const key=normalizeText(words);return Object.hasOwn(REGULAR_PRICE_SECTION_SUBJECTS,key)?REGULAR_PRICE_SECTION_SUBJECTS[key]:'';}
export function regularPriceSectionQuestionWords(section){return Object.keys(REGULAR_PRICE_SECTION_SUBJECTS).find(key=>REGULAR_PRICE_SECTION_SUBJECTS[key]===section)||'';}
// Explicit phrase mode is stricter than the existing all-recorded-words
// search. It never combines separate ingredient lines, reverses word order,
// or infers a recipe/absence. The returned examples retain original qualifiers.
function exactIngredientPhraseFields(mode,wording){
  const terms=positiveReferenceGroups(wording),plural=mode==='phrases';
  if(!terms||terms.sets.length!==(plural?2:1))return null;
  return {ingredientWords:terms.words,ingredientPhrase:true,...(plural?{ingredientPhraseGroups:terms.request.split(' and ')}:{})};
}
export function parseRecordedIngredientPhraseQuery(query){
  const raw=String(query||'');if(raw.length>160||raw.includes('$'))return null;
  const match=/^(?:what|which) (?:(brunch|spirit forward|frozen|after dinner) )?cocktails? lists? the exact (phrase|phrases) (.+)$/.exec(normalizeText(raw));
  if(!match)return null;
  const fields=exactIngredientPhraseFields(match[2],match[3]);if(!fields)return null;
  const menuSection=match[1]?regularPriceSectionSubject(match[1]+' cocktails'):'';
  return {family:'Cocktail',...fields,...(menuSection?{menuSection}:{})};
}
// Explicit unpriced recorded-word grammar uses the same positive word
// groups as priced lookup, but never claims contiguous phrase or recipe.
export function parseRecordedIngredientWordQuery(query){
  const raw=String(query||'').trim().replace(/\?$/,'').trim();
  if(raw.length>160)return null;
  const match=/^(?:what|which)\s+(?:(brunch|spirit[- ]forward|frozen|after[- ]dinner)\s+)?cocktails?\s+lists?\s+([\p{L}\p{N} ]+)$/iu.exec(raw);
  if(!match)return null;
  const wording=normalizeText(match[2]);
  if(/^the exact\b|\b(?:pairs?|go(?:es)?) with\b/.test(wording))return null;
  const groups=positiveReferenceGroups(wording);if(!groups)return null;
  const menuSection=match[1]?regularPriceSectionSubject(match[1]+' cocktails'):'';
  return {family:'Cocktail',...(menuSection?{menuSection}:{}),ingredientWords:groups.words};
}
function recordedIngredientWordQueryLines(entry,query){
  const words=query.ingredientWords.split(' '),rows=entry._ingredientRows||[];
  if(!words.every(word=>entry._ingredientTokens?.includes(word)))return [];
  return rows.filter(row=>words.some(word=>row.tokens.includes(word))).map(row=>row.line);
}
function recordedIngredientWordMatches(entry,query){
  return entry.family===query.family&&(!query.menuSection||getBeverageMenuSections(entry).includes(query.menuSection))&&Boolean(recordedIngredientWordQueryLines(entry,query).length);
}
export function recordedIngredientPhraseLines(entry,phrase){
  const words=positiveReferenceTerms(normalizeText(phrase||''));if(!words)return [];
  const exact=' '+words.join(' ')+' ';
  return (entry._ingredientRows||[]).filter(row=>(' '+row.tokens.join(' ')+' ').includes(exact)).map(row=>row.line);
}
function recordedIngredientQueryLines(entry,query){
  const phrases=query.ingredientPhraseGroups||[query.ingredientWords],groups=phrases.map(phrase=>recordedIngredientPhraseLines(entry,phrase));
  if(groups.some(lines=>!lines.length))return [];
  const matches=new Set(groups.flat());
  return (entry._ingredientRows||[]).filter(row=>matches.has(row.line)).map(row=>row.line);
}
function recordedIngredientPhraseMatches(entry,query){
  return entry.family===query.family&&(!query.menuSection||getBeverageMenuSections(entry).includes(query.menuSection))&&recordedIngredientQueryLines(entry,query).length>0;
}

// Explicit superlatives are a price overview, never a menu-wide ranking
// or an inferred budget. Restrict the entire subject to a known drink
// corpus or exact regular-menu section.
function regularPriceOverviewQuery(query){
  if(!/cheapest|expensive|costs? the (?:least|most)|(?:lowest|highest)(?: recorded)?(?: regular)? prices?/i.test(String(query||'')))return null;
  const text=normalizeText(query);
  const prefix=/^(?:what|which) (?:are|is) the (cheapest|most expensive) (.+)$/.exec(text);
  const suffix=prefix?null:/^(?:what|which) (.+?) (?:are|is) (?:the )?(cheapest|most expensive)$/.exec(text);
  const cost=prefix||suffix?null:/^(?:what|which) (.+?) costs? the (least|most)$/.exec(text);
  const bound=prefix||suffix||cost?null:/^(?:what|which) (.+?) (?:has|have) the (lowest|highest)(?: recorded)?(?: regular)? prices?$/.exec(text);
  const match=prefix||suffix||cost||bound;if(!match)return null;
  const subject=prefix?match[2]:match[1],word=prefix?match[1]:match[2];
  const extreme=['cheapest','least','lowest'].includes(word)?'lowest':'highest';
  const section=regularPriceSectionSubject(subject);
  if(section)return {kind:'overview',extreme,family:'Cocktail',menuSection:section};
  if(/^(?:non alcoholic|nonalcoholic) (?:drinks?|beverages?)$/.test(subject))return {kind:'overview',extreme,nonalcoholic:true};
  if(/^(?:drinks?|beverages?)$/.test(subject))return {kind:'overview',extreme};
  return Object.hasOwn(DRINK_QUESTION_FAMILIES,subject)?{kind:'overview',extreme,family:DRINK_QUESTION_FAMILIES[subject]}:null;
}
// Natural "taste like/of" is an affirmative recorded Palate question,
// including a currency-free price comparison. Rewrite only exact grammar;
// a named explicit stage or conjunction in the taste phrase is not inferred.
function priceOverviewImpliedTasting(raw,stage='Palate'){
  if(raw.length>160||/\b(?:on|in) the (?:palate|aroma|body|finish)\b/i.test(raw))return '';
  const first=/^((?:what|which)\s+.+?)\s+(?:and|that)\s+tastes?\s+(?:like|of)\s+([a-z0-9]+(?: [a-z0-9]+)*)$/i.exec(raw);
  const last=!first&&/^((?:what|which)\s+.+?)\s+tastes?\s+(?:like|of)\s+([a-z0-9]+(?: [a-z0-9]+)*?)\s+and\s+(.+)$/i.exec(raw);
  const match=first||last;
  if(!match||!regularPriceOverviewQuery(first?match[1]:match[1]+' '+match[3])||positiveReferenceGroups(normalizeText(match[2]))?.sets.length!==1)return '';
  const phrase=match[2]+' '+(stage==='Palate'?'on':'in')+' the '+stage.toLowerCase();
  return first?match[1]+' and have '+phrase:match[1]+' have '+phrase+' and '+match[3];
}
export function parseRegularDrinkPriceQuery(query){
  // Currency-free exact superlatives are treated separately; ordinary
  // name searches and unrelated text are not price queries.
  if(!String(query||'').includes('$')){
    const raw=String(query||'').trim().replace(/\?$/,'').trim();
    const implied=priceOverviewImpliedTasting(raw);if(implied)return parseRegularDrinkPriceQuery(implied);
    // Exact tasting criteria may restrict the existing like-for-like price
    // overview. No currency threshold or global rank is inferred.
    const first=raw.length<=160?/^((?:what|which)\s+.+?)\s+and\s+(?:has|have)\s+([a-z0-9]+(?: [a-z0-9]+)*)\s+(?:on|in) the (palate|aroma|body|finish)$/i.exec(raw):null;
    const last=!first&&raw.length<=160?/^((?:what|which)\s+.+?)\s+(?:has|have)\s+([a-z0-9]+(?: [a-z0-9]+)*)\s+(?:on|in) the (palate|aroma|body|finish)\s+and\s+(.+)$/i.exec(raw):null;
    if(first||last){
      const match=first||last,overview=regularPriceOverviewQuery(first?match[1]:match[1]+' '+match[4]),terms=positiveReferenceGroups(normalizeText(match[2]));
      if(overview&&terms?.sets.length===1)return {...overview,tastingStage:TASTING_STAGES.find(stage=>stage.toLowerCase()===match[3].toLowerCase()),tastingPhrase:terms.words};
      if(overview)return null;
    }
    return regularPriceOverviewQuery(query);
  }
  const direct=parseRegularDishPriceQuery(query);if(direct)return direct;
  const raw=String(query||'').trim().replace(/\?$/,'').trim();
  // A single exact affirmative primary phrase may be combined with the
  // existing published ordinary menu price grammar. Preserve the exact
  // stage; do not reinterpret it as ingredients, name text or sensory rank.
  const taste=raw.length<=160?/^(?:what|which|show(?: me)?)\s+(.+?)\s+(?:has|have|with)\s+([a-z0-9]+(?: [a-z0-9]+)*)\s+(?:on|in) the (palate|aroma|body|finish)$/i.exec(raw):null;
  // In a spoken service question the amount may follow the exact stage.
  // Reuse the same amount and subject grammar; no adjectives or fuzzy words.
  const trailingTaste=!taste&&raw.length<=160?/^(?:what|which|show(?: me)?)\s+(.+?)\s+(?:has|have|with)\s+([a-z0-9]+(?: [a-z0-9]+)*)\s+(?:on|in) the (palate|aroma|body|finish)\s+((?:(?:under|less than|below|at most|up to|no more than|between)\s+)?\$[0-9].*)$/i.exec(raw):null;
  // "Taste like/of" explicitly asks for palate wording, not ingredients.
  // Never assume a tasting stage from a bare "with" phrase.
  const impliedTaste=!taste&&!trailingTaste&&raw.length<=160?/^(?:what|which|show(?: me)?)\s+(.+?)\s+(?:that\s+)?tastes?\s+(?:like|of)\s+([a-z0-9]+(?: [a-z0-9]+)*?)(?:\s+((?:(?:under|less than|below|at most|up to|no more than|between)\s+)?\$[0-9].*))?$/i.exec(raw):null;
  if(taste||trailingTaste||impliedTaste){
    const match=taste||trailingTaste||impliedTaste,subjectAmount=taste?match[1]:trailingTaste?match[1]+' '+match[4]:[match[1],match[3]].filter(Boolean).join(' ');
    if(impliedTaste&&/\b(?:on|in) the (?:palate|aroma|body|finish)\b/i.test(match[2]))return null;
    const amount=parseRegularDrinkPriceQuery('Which '+subjectAmount),groups=positiveReferenceGroups(normalizeText(match[2]));
    if(!amount||amount.kind==='overview'||amount.ingredientWords||amount.tastingStage||groups?.sets.length!==1)return null;
    const tastingStage=impliedTaste?'Palate':TASTING_STAGES.find(stage=>stage.toLowerCase()===match[3].toLowerCase());
    return {...amount,tastingStage,tastingPhrase:groups.words};
  }
  // "List" asks about recorded wording, never a recipe or absence claim.
  const ingredient=/^(?:what|which)\s+(?:(brunch|spirit[- ]forward|frozen|after[- ]dinner)\s+)?cocktails?\s+(.+?)\s+lists?\s+(.+)$/i.exec(raw);
  const ingredientFirst=ingredient?null:/^(?:what|which)\s+(?:(brunch|spirit[- ]forward|frozen|after[- ]dinner)\s+)?cocktails?\s+lists?\s+(.+?)\s+((?:(?:under|less than|below|at most|up to|no more than|between)\s+)?\$[0-9].*)$/i.exec(raw);
  if(ingredient||ingredientFirst){
    const match=ingredient||ingredientFirst,section=match[1]?regularPriceSectionSubject(match[1]+' cocktails'):'';
    const amount=parseRegularDishPriceQuery(ingredient?match[2]:match[3]),wording=normalizeText(ingredient?match[3]:match[2]),phrase=/^the exact (phrase|phrases) (.+)$/.exec(wording);
    const terms=phrase?exactIngredientPhraseFields(phrase[1],phrase[2]):positiveReferenceGroups(wording),fields=phrase?terms:terms?{ingredientWords:terms.words}:null;
    return amount&&fields?{...amount,family:'Cocktail',...fields,...(section?{menuSection:section}:{})}:null;
  }
  const match=/^(?:(?:show(?: me)?|what|which)\s+)?(?:the\s+)?(non[- ]?alcoholic\s+)?(?:drinks?|beverages?)(?:\s+(?:(?:is|are)\s+priced(?:\s+at(?=\s+\$))?|costs?|is|are))?\s+(.+)$/i.exec(raw);
  if(match){const price=parseRegularDishPriceQuery(match[2]);return price&&match[1]?{...price,nonalcoholic:true}:price;}
  // An entire known family name, followed by an exact currency expression.
  // Extra adjectives, ingredients, preparation and dish names are not parsed.
  const familyMatch=/^(?:(?:show(?: me)?|what|which)\s+)?(?:the\s+)?(.+?)(?:\s+(?:(?:is|are)\s+priced(?:\s+at(?=\s+\$))?|costs?|is|are))?\s+((?:(?:under|less than|below|at most|up to|no more than|between)\s+)?\$[0-9].*)$/i.exec(raw);
  const familyKey=familyMatch?normalizeText(familyMatch[1]):'';
  const exactSection=regularPriceSectionSubject(familyKey);
  const family=exactSection?'Cocktail':Object.hasOwn(DRINK_QUESTION_FAMILIES,familyKey)?DRINK_QUESTION_FAMILIES[familyKey]:null;
  const price=family?parseRegularDishPriceQuery(familyMatch[2]):null;
  return price?{...price,family,...(exactSection?{menuSection:exactSection}:{})}:null;
}
// Reword only the terminal primary stage of a valid compound price query.
// Preserve the actual amount expression, subject and exact affirmative phrase.
export function changePriceTastingStageQuery(query,stage){
  const parsed=parseRegularDrinkPriceQuery(query);
  if(!parsed?.tastingStage||parsed.valid===false||!TASTING_STAGES.includes(stage)||stage===parsed.tastingStage)return '';
  const raw=String(query).trim().replace(/\?$/,'').trim(),wording=(stage==='Palate'?'on':'in')+' the '+stage.toLowerCase();
  const terminal=/(?:on|in) the (?:palate|aroma|body|finish)$/i;
  const priceAfter=/(?:on|in) the (?:palate|aroma|body|finish)(?=\s+(?:(?:under|less than|below|at most|up to|no more than|between)\s+)?\$)/i;
  const implied=/(?:that\s+)?(tastes?)\s+(?:like|of)\s+([a-z0-9]+(?: [a-z0-9]+)*?)(?=$|\s+(?:(?:under|less than|below|at most|up to|no more than|between)\s+)?\$)/i;
  const overviewAfter=/(?:on|in) the (?:palate|aroma|body|finish)(?=\s+and\s+(?:are|is|costs?|has|have)\b)/i;
  const revised=terminal.test(raw)?raw.replace(terminal,wording):priceAfter.test(raw)?raw.replace(priceAfter,wording):parsed.kind==='overview'?(priceOverviewImpliedTasting(raw,stage)||raw.replace(overviewAfter,wording)):
    raw.replace(implied,(_,verb,phrase)=>(/^show/i.test(raw)?'with':verb.toLowerCase()==='tastes'?'has':'have')+' '+phrase+' '+wording);
  const target=revised+'?';
  const next=parseRegularDrinkPriceQuery(target);
  return next?.tastingStage===stage&&JSON.stringify({...parsed,tastingStage:stage})===JSON.stringify(next)?target:'';
}
// Pure exact grammar is independent of selected filters. Retain exactly one
// input per reader, including a null parse, and keep nested parsed scopes
// immutable so a later card/scope cannot mutate the shared result.
export function createExactQueryReader(parse){
  let lastQuery=null,lastResult=null;
  const freeze=value=>{
    if(value&&typeof value==='object'&&!Object.isFrozen(value)){
      for(const item of Object.values(value))freeze(item);
      Object.freeze(value);
    }
    return value;
  };
  return query=>{
    const key=String(query||'');
    if(key!==lastQuery){const value=parse(key);lastResult=value?freeze(value):null;lastQuery=key;}
    return lastResult;
  };
}
export function createRegularPriceQueryReader(parse=parseRegularDrinkPriceQuery){
  return createExactQueryReader(parse);
}
function regularPricePartMatches(part,query,allowOverview=false){
  const match=String(part).match(/^\$([0-9]+)(?:\.([0-9]{1,2}))?(?=\s|$)/);
  if(!match||!query)return false;
  const cents=Number(match[1])*100+Number((match[2]||'').padEnd(2,'0'));
  if(query.kind==='overview')return allowOverview&&['lowest','highest'].includes(query.extreme);
  if(query.kind==='range')return query.valid&&cents>=query.minCents&&cents<=query.maxCents;
  return query.kind==='under'?cents<query.cents:query.kind==='at-most'?cents<=query.cents:cents===query.cents;
}
// Matching published drink placements retain the printed unit and source
// heading. Exclude promotions, including the separate brunch daily special.
export function getPublishedRegularDrinkPriceRates(entry,section=''){
  const rows=entry.family==='Cocktail'?[...getPublishedRegularCocktailPrices(entry).map(rate=>({...rate,heading:BEVERAGE_MENU_SECTIONS[rate.section]})),...getPublishedBrunchCocktailPrices(entry).filter(rate=>rate.heading!=='Daily Specials · Brunch Special').map(rate=>({...rate,section:'brunch'}))]:[getPublishedOtherMenuPrice(entry)].filter(Boolean);
  return rows.filter(rate=>!section||rate.section===section);
}
export function priceTastingRows(entry,query){
  if(!TASTING_STAGES.includes(query?.tastingStage)||!query.tastingPhrase)return [];
  return crossStageTastingRows(entry,{family:query.family,independent:false,stages:[{stage:query.tastingStage,words:query.tastingPhrase}]});
}
export function matchingRegularDrinkPriceRates(entry,query,section=''){
  if(!query||query.family&&entry.family!==query.family||query.nonalcoholic&&(entry.menu?.status!=='listed'||strengthScope(entry.strength)!=='menu-nonalcoholic')||
     query.ingredientWords&&!(query.ingredientPhrase?recordedIngredientQueryLines(entry,query).length:query.ingredientWords.split(' ').every(word=>entry._ingredientTokens?.includes(word)))||query.tastingStage&&!priceTastingRows(entry,query).length)return [];
  if(query.menuSection&&section&&query.menuSection!==section)return [];
  return getPublishedRegularDrinkPriceRates(entry,query.menuSection||section).filter(rate=>regularPricePartMatches(rate.rate,query,true));
}
export function matchingRegularDishPriceRates(dish,query,service=''){
  if(!query||!['','Lunch','Dinner','Brunch','Dessert'].includes(service)||
      query.componentWords&&!foodDescriptionWordsMatch(dish?.components,query.componentWords))return [];
  const rates=service==='Dessert'?[getPublishedDessertDishRate(dish)]:service?[getPublishedRegularDishRate(dish,service)]:getPublishedRegularDishRates(dish);
  return rates.filter(Boolean).flatMap(rate=>{
    const parts=rate.rate.split(' / '),matchedParts=parts.filter(part=>regularPricePartMatches(part,query));
    return matchedParts.length?[{...rate,matchedParts}]:[];
  });
}
// The location-linked HTML Lunch and Dinner Desserts sections agree on
// the additional-scoop charge and five flavors. This is not a dish price,
// standalone order, or Kids Menu charge; don't infer other service terms.
export const DESSERT_SCOOP_REFERENCE=Object.freeze({
  rate:'$3 per additional scoop',flavors:Object.freeze(['Cookies & Cream','Coffee','Butter Pecan','Vanilla','Chocolate']),
  sourceUrl:'https://voodoobayou.com/menu/',checkedAt:'2026-12-27'
});
export function isDessertScoopQuery(value){
  return /^(?:dessert )?(?:(?:additional |extra )?ice cream(?: scoops?| flavors?| flavours?| options?)?|(?:additional|extra) scoops?)$/.test(normalizeText(value));
}

// Official location-linked ordering reference, independent of dish IDs.
// Source links only. Do not interpret or normalize the PDF allergen matrix.
export const ALLERGEN_GUIDE_LINKS=Object.freeze([
  Object.freeze({label:'Lunch / Dinner allergen guide',url:'https://voodoobayou.com/wp-content/uploads/2026/08/Voodoo-Bayou-Allergy-Menu-Voodoo-Bayou-LUNCH_DINNER.pdf',printedDate:'2026-08-25'}),
  Object.freeze({label:'Brunch allergen guide',url:'https://voodoobayou.com/wp-content/uploads/2025/04/Allergy-Menu-Voodoo-Bayou-BRUNCH.pdf',printedDate:'2025-04-04'})
]);
export const KIDS_MENU_REFERENCE=Object.freeze({
  age:'Kids 12 & Under',rule:'Choice of one side and soft drink',
  groups:Object.freeze([
    Object.freeze({id:'entrees',label:'Entrées',items:Object.freeze(['Grilled Cheese','Fried Chicken strips','Mac & Cheese','Pasta with Butter','Peanut Butter & Grape Jelly','Grilled Chicken Breast'])}),
    Object.freeze({id:'sides',label:'Sides',items:Object.freeze(['Cajun waffle fries','Celery & Carrots','Side Salad','Sliced Apples','Seasonal Veggies'])}),
    Object.freeze({id:'desserts',label:'Desserts',items:Object.freeze(['Beignet','Ice Cream Scoop'])})
  ]),
  sourceUrl:'https://voodoobayou.com/menu/',checkedAt:'2026-12-27'
});
// Explicit Kids Menu navigation only. Match printed option names by word
// prefix, never ingredients, prices, allergies, or an adult counterpart.
export function kidsMenuQueryMatch(query){
  const normalized=normalizeText(query);
  if(!/^(?:kids?|children|childrens)(?: |$)/.test(normalized))return null;
  const term=normalized.replace(/^(?:kids?|childrens?)(?: |$)/,'').replace(/^menu(?: |$)/,'');
  if(!term||['menu','options','menu options'].includes(term))return {specific:false,items:[],groupIds:[]};
  const aliases={entree:'entrees',entrees:'entrees',main:'entrees',mains:'entrees',side:'sides',sides:'sides',dessert:'desserts',desserts:'desserts'};
  const alias=Object.hasOwn(aliases,term)?aliases[term]:null;
  if(alias)return {specific:true,items:[],groupIds:[alias]};
  const words=term.split(' ');
  const groups=KIDS_MENU_REFERENCE.groups.map(group=>({id:group.id,items:group.items.filter(item=>words.every(word=>normalizeText(item).split(' ').some(token=>token.startsWith(word))))})).filter(group=>group.items.length);
  return {specific:true,items:groups.flatMap(group=>group.items),groupIds:groups.map(group=>group.id)};
}
export function getMenuOrderingStudyCards(kind){
  if(kind==='kids')return [
    {id:'ordering:kids:rule',name:'Kids Menu · age and included choices',answer:[KIDS_MENU_REFERENCE.age,KIDS_MENU_REFERENCE.rule]},
    ...KIDS_MENU_REFERENCE.groups.map(group=>({id:'ordering:kids:'+group.id,name:'Kids Menu · '+group.label,answer:[...group.items]}))
  ].map(row=>({...row,sourceUrl:KIDS_MENU_REFERENCE.sourceUrl,checkedAt:KIDS_MENU_REFERENCE.checkedAt,kind:'kids'}));
  if(kind==='dessert')return [
    {id:'ordering:dessert:scoop-rate',name:'Additional ice cream scoop · charge',answer:[DESSERT_SCOOP_REFERENCE.rate]},
    {id:'ordering:dessert:scoop-flavors',name:'Additional ice cream scoop · listed flavors',answer:[...DESSERT_SCOOP_REFERENCE.flavors]}
  ].map(row=>({...row,sourceUrl:DESSERT_SCOOP_REFERENCE.sourceUrl,checkedAt:DESSERT_SCOOP_REFERENCE.checkedAt,kind:'dessert'}));
  if(kind==='brunch')return BRUNCH_STANDALONE_ORDERING.map(row=>({id:'ordering:brunch:'+row.id,name:row.name,answer:[row.rate],sourceUrl:BRUNCH_ORDERING_REFERENCE.sourceUrl,checkedAt:BRUNCH_ORDERING_REFERENCE.checkedAt,kind:'brunch'}));
  return [];
}

// Standalone ordering prices printed in Brunch · Odds N’ Ends. These are
// intentionally not dish pairing records or prices for included substitutions.
export const BRUNCH_ORDERING_REFERENCE=Object.freeze({sourceUrl:'https://voodoobayou.com/menu/',checkedAt:'2026-12-27',serviceWindow:'Saturday–Sunday, open–3 PM'});
const BRUNCH_STANDALONE_ORDERING=Object.freeze([
  Object.freeze({id:'cheddar-waffle',name:'Cheddar Waffle',rate:'$10'}),
  Object.freeze({id:'multi-grain-toast',name:'Multi-grain Toast',rate:'$6'}),
  Object.freeze({id:'bacon',name:'Bacon',rate:'$8'}),
  Object.freeze({id:'sausage',name:'Sausage',rate:'$9'}),
  Object.freeze({id:'breakfast-potatoes',name:'Breakfast Potatoes',rate:'$9'}),
]);
export function searchBrunchStandaloneOrdering(query='',service=''){
  if(service&&service!=='Brunch')return [];
  const price=parseFoodPriceLookupQuery(query);
  if(price)return price.componentWords?[]:BRUNCH_STANDALONE_ORDERING.filter(row=>regularPricePartMatches(row.rate,price));
  if(parseFoodWordingLookupQuery(query)||parseFoodMealPriceRosterLookup(query))return [];
  const normalized=normalizeText(query),explicit=normalized.startsWith('brunch ');
  if((service==='Brunch'&&!normalized)||['brunch sides','brunch side','odds n ends','odds and ends','brunch odds n ends','brunch odds and ends'].includes(normalized))return [...BRUNCH_STANDALONE_ORDERING];
  const term=explicit?normalized.slice(7):normalized;
  if(!explicit&&service!=='Brunch'&&!['cheddar waffle','multi grain toast','multigrain toast','breakfast potatoes'].includes(term))return [];
  const tokens=term.split(' ').filter(Boolean);
  if(!tokens.length)return [];
  return BRUNCH_STANDALONE_ORDERING.filter(row=>{
    const aliases=[normalizeText(row.name),...(row.name==='Multi-grain Toast'?['multigrain toast']:[])];
    if(!explicit&&service!=='Brunch')return aliases.includes(term);
    return aliases.some(alias=>tokens.every(token=>alias.split(' ').some(word=>word.startsWith(token))));
  });
}

export function searchDishLookup(dishes,query='',service=''){
  const price=parseFoodPriceLookupQuery(query);
  const wording=price?'':parseFoodWordingLookupQuery(query),mealRoster=price||wording?'':parseFoodMealPriceRosterLookup(query);
  return price||wording||mealRoster?dishes.filter(dish=>price?matchingRegularDishPriceRates(dish,price,service).length:wording?recordedFoodWordingMatches(dish,wording,service):foodMealPriceRosterMatches(dish,mealRoster,service)).sort((a,b)=>a.name.localeCompare(b.name)):searchDishes(dishes,query,service);
}


// Exact current HTML Happy Hour headings and named options. Keep prices
// separate from ordinary dish records, especially portions and Rockefeller.
// The service-note audit (Dec 25) and the rate audit (Dec 26) are
// separate. A changed or ambiguous note must be reviewed again before
// reusing an old rate, even when the page URL is unchanged.
const DISH_PRICE_NOTE_CHECKED_AT='2026-12-25';
function auditedDishPriceNote(dish,label,sourceUrl){
  const notes=(dish?.serviceEvidence||[]).filter(note=>note.label===label);
  const note=notes.length===1?notes[0]:null;
  return note?.sourceUrl===sourceUrl&&note.checkedAt===DISH_PRICE_NOTE_CHECKED_AT&&note.detail?.trim()?note:null;
}
const STANDARD_HAPPY_HOUR_BITE_RATE=HAPPY_HOUR_RATE_REFERENCE.rows.find(([label])=>label==='Standard bar bites')[1];
const DISH_HAPPY_HOUR_RATES=Object.freeze({
  biscuits:['program:happy-hour-bar-bites',STANDARD_HAPPY_HOUR_BITE_RATE,'Portion not restated.'],
  eggs:['program:happy-hour-bar-bites',STANDARD_HAPPY_HOUR_BITE_RATE,'Portion and toppings not restated.'],
  cornbread:['program:happy-hour-bar-bites',STANDARD_HAPPY_HOUR_BITE_RATE,'Portion not restated.'],
  gumbo:['program:happy-hour-bar-bites',STANDARD_HAPPY_HOUR_BITE_RATE,'Cup of Gumbo Ya Ya.'],
  pear:['program:happy-hour-bar-bites',STANDARD_HAPPY_HOUR_BITE_RATE,'Lunch portion of Pear & Pecan Salad.'],
  gator:['program:happy-hour-bar-bites',STANDARD_HAPPY_HOUR_BITE_RATE,'Portion not restated.'],
  burger:['program:happy-hour-bar-bites',STANDARD_HAPPY_HOUR_BITE_RATE,'Single patty, not the regular double-patty dish.'],
  'garden-district-ceviche':['program:happy-hour-bar-bites','$12','Separate listed rate; portion not restated.'],
  wings:['program:happy-hour-wings','$1.30 listing','Minimum order 3 wings.'],
  'raw-oysters':['program:happy-hour-oysters','$1.55 each','4–7 PM; minimum order 3 oysters.'],
  'wood-oysters':['program:happy-hour-oysters','$2.30 each','4–7 PM; minimum order 3 oysters; chili butter or Rockefeller option.'],
  'frenchmen-fried-oysters':['program:happy-hour-oysters','$2.10 each','4–7 PM; minimum order 3 oysters.'],
  'oysters-rockefeller':['program:happy-hour-oysters','$2.30 each','4–7 PM; minimum order 3 oysters; wood-fired Rockefeller option only, not the standalone dish price.'],
});
export function getPublishedDishHappyHourRate(dish,section){
  if(dish?.status!=='listed'||!Object.hasOwn(DISH_HAPPY_HOUR_RATES,dish.id))return null;
  const [group,rate,detail]=DISH_HAPPY_HOUR_RATES[dish.id];
  if(section!=='program:happy-hour'&&section!==group)return null;
  const r=HAPPY_HOUR_RATE_REFERENCE;
  const label=DISH_PROGRAMS[group].notes[0];
  if(!auditedDishPriceNote(dish,label,r.sourceUrl))return null;
  return {label,rate,detail,checkedAt:r.checkedAt,sourceUrl:r.sourceUrl,noteSourceUrl:r.sourceUrl,window:r.window,program:"Happy Hour",programId:"happy-hour",scope:"bar only"};
}

// Distinct dine-in daily programs; never transfer Happy Hour conditions.
const DAILY_DISH_SPECIAL_RATES=Object.freeze({
  wings:['program:fat-tuesdays','Fat Tuesday wings special','$1.30 listing','Minimum order 3 wings.'],
  'blackened-chicken-po-boy':['program:fat-tuesdays','Fat Tuesday po’ boy special','Half off Po’ Boys (group wording)','Group listing only; confirm offered choice, portion and final price.'],
  'fried-oyster-po-boy':['program:fat-tuesdays','Fat Tuesday po’ boy special','Half off Po’ Boys (group wording)','Group listing only; confirm offered choice, portion and final price.'],
  'prime-rib-po-boy':['program:fat-tuesdays','Fat Tuesday po’ boy special','Half off Po’ Boys (group wording)','Group listing only; confirm offered choice, portion and final price.'],
  'shrimp-po-boy':['program:fat-tuesdays','Fat Tuesday po’ boy special','Half off Po’ Boys (group wording)','Group listing only; confirm offered choice, portion and final price.'],
  'raw-oysters':['program:wild-oyster-wednesday','Wednesday oyster special','$1.55 each','Minimum order 3 of the same oyster option.'],
  'wood-oysters':['program:wild-oyster-wednesday','Wednesday oyster special','$2.30 each','Minimum order 3 of the same oyster option; chili butter or Rockefeller.'],
  'frenchmen-fried-oysters':['program:wild-oyster-wednesday','Wednesday oyster special','$2.10 each','Minimum order 3 of the same oyster option.'],
  'oysters-rockefeller':['program:wild-oyster-wednesday','Wednesday oyster special','$2.30 each','Minimum order 3 of the same oyster option; wood-fired Rockefeller only, not standalone dish price.'],
  'thursday-prime-rib':['program:prime-rib-thursday','Thursday special · October 12, 2026 PDF','$25','12 oz House-Smoked Angus Prime Rib; accompaniments not restated.'],
  'cajun-tomahawk':['program:prime-rib-thursday','Thursday tomahawk special','$99','Cut size and accompaniments not restated.'],
});
const DAILY_DISH_RATE_CHECKED_AT='2026-12-26';
const PRIME_RIB_NOTE_SOURCE='https://voodoobayou.com/wp-content/uploads/2026/10/VB-MENU-Happy-Hour-10.12.26.pdf#page=2';
export function getPublishedDishDailyRate(dish,section) {
  if(dish?.status!=='listed'||!Object.hasOwn(DAILY_DISH_SPECIAL_RATES,dish.id))return null;
  const [group,label,rate,detail]=DAILY_DISH_SPECIAL_RATES[dish.id];
  if(section!==group)return null;
  const sourceUrl='https://voodoobayou.com/menu/';
  const noteSourceUrl=dish.id==='thursday-prime-rib'?PRIME_RIB_NOTE_SOURCE:sourceUrl;
  if(!auditedDishPriceNote(dish,label,noteSourceUrl))return null;
  if(dish.id==='thursday-prime-rib'&&dish.sourceUrl!==sourceUrl)return null;
  return {label,rate,detail,checkedAt:DAILY_DISH_RATE_CHECKED_AT,sourceUrl,noteSourceUrl,
    program:DISH_PROGRAMS[group].label,programId:group,scope:'dine-in only',groupOnly:label==='Fat Tuesday po’ boy special'};
}
export function getPublishedDishServiceRates(dish){
  return [getPublishedDishHappyHourRate(dish,'program:happy-hour'),
    ...['program:fat-tuesdays','program:wild-oyster-wednesday','program:prime-rib-thursday'].map(section=>getPublishedDishDailyRate(dish,section))].filter(Boolean);
}

// A complete weekday token or literal Happy Hour in Any service may
// bring along the same exact note's rates without changing the search.
export function getPublishedDishLookupRate(dish,query='',service=''){
  if(dish?.status!=='listed')return null;
  let program=service;
  if(!program){
    const terms=tokenize(query),phrase=' '+terms.join(' ')+' ';
    const programs=[
      phrase.includes(' happy hour ')&&'program:happy-hour',
      (terms.includes('tuesday')||terms.includes('tuesdays'))&&'program:fat-tuesdays',
      (terms.includes('wednesday')||terms.includes('wednesdays'))&&'program:wild-oyster-wednesday',
      (terms.includes('thursday')||terms.includes('thursdays'))&&'program:prime-rib-thursday',
    ].filter(Boolean);
    if(programs.length!==1)return null;
    program=programs[0];
  }
  if(!Object.hasOwn(DISH_PROGRAMS,program))return null;
  const rate=getPublishedDishHappyHourRate(dish,program)||getPublishedDishDailyRate(dish,program);
  if(!rate)return null;
  const note=programDishNote(dish,program,query);
  return note&&note===auditedDishPriceNote(dish,rate.label,rate.noteSourceUrl)?rate:null;
}

// The menu publishes one standard combination price, not a price for
// an individual soup, side, entree, paired drink or unspecified upgrade.
export const YOU_PICK_TWO_PRICE_REFERENCE=Object.freeze({
  program:'You Pick 2',programId:'program:you-pick-2',comboOnly:true,
  rate:'$15.99',scope:'Mon–Fri open–3 PM',
  detail:'Choose one soup, salad or side and one entree. Upgrades listed, not priced; not a per-item or drink price.',
  checkedAt:'2026-12-26',sourceUrl:'https://voodoobayou.com/menu/',
});
// Exact roster in audits/you-pick-2-2026-12-25.json. A newly named
// choice requires a new price/choice audit before inheriting this rate.
const LUNCH_COMBO_RATE_IDS=new Set(['caesar','cajun-fries-lunch-special','gumbo','pear','red-beans-rice','smokey-collards','blackened-chicken-po-boy','fried-chicken-lunch-special','fried-oyster-po-boy','shrimp-po-boy','wings']);
export function getPublishedLunchComboScope(dish,query='',service=''){
  if(dish?.status!=='listed'||dish.sourceUrl!==YOU_PICK_TWO_PRICE_REFERENCE.sourceUrl||!LUNCH_COMBO_RATE_IDS.has(dish.id))return null;
  const ref=YOU_PICK_TWO_PRICE_REFERENCE;
  const phrase=' '+tokenize(query).join(' ')+' ';
  if(service!==ref.programId&&(service||!phrase.includes(' you pick 2 ')))return null;
  const note=programDishNote(dish,ref.programId,query);
  return note&&note===auditedDishPriceNote(dish,'You Pick 2 lunch special',ref.sourceUrl)?ref:null;
}

// Dated exact menu relationship ledger: a plate mentioning a side does not
// establish the standalone recipe or transfer any pairing/ingredient claim.
// If a record changes, suppress that relationship until reviewed again.
const MENU_LINK_SOURCE='https://voodoobayou.com/menu/';
const MENU_LINK_CHECKED_AT='2026-12-25';
const MENU_LINK_SIDE_NAMES=Object.freeze({
  "crawfish-cornbread-stuffing": "Crawfish-Cornbread Stuffing",
  "smokey-collards": "Smokey Collards",
  "braised-green-beans": "Braised Green Beans",
  "cajun-waffle-fries": "Cajun Waffle Fries"
});
const MENU_LINK_RECORDS=Object.freeze([
  {
    "plateId": "redfish",
    "components": "Half-shell redfish, chili butter, charred lemon, white rice and braised green beans (menu lists pork)",
    "sideIds": [
      "braised-green-beans"
    ]
  },
  {
    "plateId": "voodoo-krewe-snapper",
    "components": "Snapper with Creole sauce, braised green beans and crawfish-cornbread stuffing",
    "sideIds": [
      "braised-green-beans",
      "crawfish-cornbread-stuffing"
    ]
  },
  {
    "plateId": "roast-chicken",
    "components": "Bourbon jus, herb butter, white rice and smoky collards (menu lists pork)",
    "sideIds": [
      "smokey-collards"
    ]
  },
  {
    "plateId": "blackened-chicken-po-boy",
    "components": "Blackened chicken, lettuce, tomato, NOLA remoulade and Cajun waffle fries.",
    "sideIds": [
      "cajun-waffle-fries"
    ]
  },
  {
    "plateId": "shrimp-po-boy",
    "components": "Choice of blackened or fried shrimp; lettuce, tomatoes, NOLA remoulade and Cajun waffle fries.",
    "sideIds": [
      "cajun-waffle-fries"
    ]
  },
  {
    "plateId": "fried-oyster-po-boy",
    "components": "Fried oyster filling with shredded lettuce, tomato, NOLA remoulade and Cajun waffle fries.",
    "sideIds": [
      "cajun-waffle-fries"
    ]
  },
  {
    "plateId": "fried-chicken-sandwich",
    "components": "Brioche, brown butter, house pickles, Slap Ya Momma aioli and Cajun waffle fries.",
    "sideIds": [
      "cajun-waffle-fries"
    ]
  }
]);
export function getDishMenuLinks(dishes,id){
  const current=new Map(dishes.filter(d=>d.status==='listed'&&d.sourceUrl===MENU_LINK_SOURCE).map(d=>[d.id,d]));
  if(!current.has(id))return [];
  const result=[];
  for(const record of MENU_LINK_RECORDS){
    const plate=current.get(record.plateId);
    if(!plate||plate.components!==record.components)continue;
    for(const sideId of record.sideIds){
      const side=current.get(sideId);
      if(!side||side.menuSection!=='Sides'||side.name!==MENU_LINK_SIDE_NAMES[sideId])continue;
      if(id===sideId)result.push({dish:plate,kind:'plate',sourceUrl:MENU_LINK_SOURCE,checkedAt:MENU_LINK_CHECKED_AT});
      else if(id===plate.id)result.push({dish:side,kind:'side',sourceUrl:MENU_LINK_SOURCE,checkedAt:MENU_LINK_CHECKED_AT});
    }
  }
  return result.sort((a,b)=>a.dish.name.localeCompare(b.dish.name)||a.dish.id.localeCompare(b.dish.id));
}

// Explicit regular ordering corpus: never index optional choices as base
// ingredients or special membership. Match all words within a single option
// (or the request sentence), not across unrelated options. Keep the full
// request and its caveat for display, but don't search the caveat itself.
export function dishRegularOptionMatches(dish, query = '', service = '') {
  const row=dish?.regularOptions;
  if(!['','Lunch','Dinner'].includes(service)||dish?.status!=='listed'||dish.service!=='Lunch / Dinner'||row?.scope!=='Lunch / Dinner'||!Array.isArray(row.addOns)||!row.addOns.length)return null;
  const terms=tokenize(query);
  const addOns=row.addOns.filter(option=>matchesDishTerms(dishTokens(option),terms));
  const request=row.request&&matchesDishTerms(dishTokens(row.request.split(/\.\s+Confirm\b/i)[0]),terms)?row.request:'';
  return addOns.length||request?{addOns,request,checkedAt:row.checkedAt}:null;
}
export function searchDishRegularOptions(dishes, query = '', service = '') {
  return dishes.filter(dish=>dishRegularOptionMatches(dish,query,service))
    .sort((a,b)=>a.name.localeCompare(b.name));
}

function dishSearchRank(normalized,terms,name,aliases,nameTokens,aliasTokens){
  return !normalized||name===normalized?0:aliases.includes(normalized)?1:name.startsWith(normalized)?2:
    aliases.some(alias=>alias.startsWith(normalized))?3:(' '+name).includes(' '+normalized)?4:
    matchesDishTerms(nameTokens,terms)?5:matchesDishTerms([...nameTokens,...aliasTokens],terms)?6:7;
}
const byDishSearchRank=(a,b)=>a.rank-b.rank||a.dish.name.localeCompare(b.dish.name);

// Ephemeral normalization for one roster/query and its prospective service
// counts. No persistent cache or stale cross-query menu data. The original
// single-service search still uses the same ranking and matching helpers.
export function prepareDishSearch(dishes,query=''){
  const normalized=normalizeText(query),terms=tokenize(query);
  const rows=dishes.filter(dish=>dish.status!=='not-found').map(dish=>{
    const name=normalizeText(dish.name),aliases=(dish.aliases||[]).map(normalizeText),nameTokens=dishTokens(dish.name),aliasTokens=(dish.aliases||[]).flatMap(dishTokens);
    const componentTokens=dishTokens(dish.components||''),identity=[...nameTokens,...aliasTokens,...componentTokens];
    const words=[...nameTokens,...aliasTokens,...dishTokens([dish.components,dish.service,dish.menuSection].filter(Boolean).join(' '))];
    const ordinary=matchesDishTerms(words,terms),programOrdinary=matchesDishTerms(identity,terms);
    const rank=dishSearchRank(normalized,terms,name,aliases,nameTokens,aliasTokens);
    return {dish,ordinary,anyMatch:ordinary||Boolean(matchDishServiceLabel(dish,words,terms,identity)),programOrdinary,rank,identity,serviceTokens:tokenize(dish.service||'')};
  });
  return {search(service=''){
    const program=Object.hasOwn(DISH_PROGRAMS,service),meal=DISH_SERVICES.includes(service),serviceWord=normalizeText(service);
    return rows.flatMap(row=>{
      if(program){if(!programDishNote(row.dish,service,query,{terms,identity:row.identity}))return [];return [{dish:row.dish,rank:row.programOrdinary?row.rank:8}];}
      if(!service?row.anyMatch:meal&&row.ordinary&&row.serviceTokens.includes(serviceWord))return [{dish:row.dish,rank:row.ordinary?row.rank:8}];
      return [];
    }).sort(byDishSearchRank).map(row=>row.dish);
  }};
}

export function searchDishes(dishes, query = '', service = '') {
  const normalized = normalizeText(query);
  const terms = tokenize(query);
  return dishes.filter(dish=>dish.status !== 'not-found' && dishServiceMatches(dish,service)).map(dish=>{
    const name = normalizeText(dish.name);
    const aliases=(dish.aliases||[]).map(normalizeText);
    const nameTokens=dishTokens(dish.name);
    const aliasTokens=(dish.aliases||[]).flatMap(dishTokens);
    const words=[...nameTokens,...aliasTokens,...dishTokens([dish.components,dish.service,dish.menuSection].filter(Boolean).join(' '))];
    const program=Object.hasOwn(DISH_PROGRAMS,service);
    const ordinary=matchesDishTerms(program?[...nameTokens,...aliasTokens,...dishTokens(dish.components||'')]:words,terms);
    if(program&&!programDishNote(dish,service,query))return null;
    // Any service permits matching a named special. A selected ordinary
    // meal never implies that the special is served during that meal.
    if(!program&&!ordinary&&(service||!matchDishServiceLabel(dish,words,terms)))return null;
    const rank=ordinary?dishSearchRank(normalized,terms,name,aliases,nameTokens,aliasTokens):8;
    return {dish,rank};
  }).filter(Boolean).sort(byDishSearchRank).map(item=>item.dish);
}

export function getCategories(entries, family = 'All') {
  const counts = new Map();
  for (const entry of entries) {
    if (family !== 'All' && entry.family !== family) continue;
    counts.set(entry.category, (counts.get(entry.category) || 0) + 1);
  }
  return [...counts.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([name, count]) => ({ name, count }));
}

// Keep producer-name matches apart from drink identity, tasting and original
// source text. Generic ingredient words alone do not establish a brand.
const GENERIC_PRODUCT_NAME_WORDS=new Set(['rum','gin','bourbon','whiskey','liqueur','creme','de','cacao','menthe','blonde','white','bitters','aromatic','orange','aloe','chicory','coffee','espresso','verde','glaciale','no','6','1888','americano','tequila','reposado','vodka','bloody','mary','mix','fresh','veggie']);
export function findSupplementalProductMatches(index,query,{trainingOnly=false,trainingField=''}={}) {
  const terms=tokenize(query);
  const matches=new Map();
  if(!terms.length)return matches;
  for(const rows of index.values()){
    const product=rows[0]?.product;
    if(!product)continue;
    const tokens=tokenize(product.name);
    if(!terms.every(term=>tokens.some(token=>token.startsWith(term))))continue;
    if(!terms.some(term=>term.length>=3&&tokens.some(token=>token.startsWith(term)&&!GENERIC_PRODUCT_NAME_WORDS.has(token))))continue;
    for(const row of rows){
      if(trainingOnly&&(!row.trainingLine||(trainingField&&row.trainingField!==trainingField)))continue;
      const known=matches.get(row.recipeId)||[];
      known.push(row);matches.set(row.recipeId,known);
    }
  }
  return matches;
}

// Several render surfaces ask for the same prospective word-search count.
// Keep only the latest immutable roster and exact public filter route; no
// query history or persistent cache. Null results are also memoized.
export function createScopedReferenceProspectCache(){
  let roster=null,scope=null;
  const values=new Map();
  return (entries,key,kind,compute)=>{
    if(entries!==roster||key!==scope){roster=entries;scope=key;values.clear();}
    if(!values.has(kind))values.set(kind,compute());
    return values.get(kind);
  };
}
// Named comparison identity is independent of filter membership. Retain
// only one exact query/immutable roster tuple, including the optional food
// source state, and cache null as deliberately as a successful identity.
export function createExactPairProspectCache(){
  let prior=null,value=null;
  return (drinks,food,foodUnavailable,query,compute)=>{
    if(prior&&prior.drinks===drinks&&prior.food===food&&prior.foodUnavailable===foodUnavailable&&prior.query===query)return value;
    const next=compute();
    prior={drinks,food,foodUnavailable,query};value=next;return value;
  };
}
// The former eager default argument resolved the broad result list even
// when the caller already had two exact candidates. Keep the ordinary
// fallback lazy, including explicit empty lists.
export function resolveStudyRoster(exact,prepared,readSelection){
  return exact??prepared??readSelection();
}
export function isQuotedWordQuery(query){return /^"[^"]+"$/.test(String(query||'').trim())&&Boolean(normalizeText(query));}
// Exact menu evidence search, not an inventory or generic wording search.
export function parseMenuAvailabilityQuery(query){
  if(isQuotedWordQuery(query))return null;
  const text=normalizeText(query);
  if(['menu limited availability','which whiskeys have limited availability','which whiskies have limited availability'].includes(text))return 'limited';
  if(['menu while supplies last','which whiskeys are listed while supplies last','which whiskies are listed while supplies last'].includes(text))return 'supplies-last';
  return text==='menu availability qualifiers'?'all':null;
}
export function filterCatalog(entries, state, {navigationCounts=null,members=null} = {}) {
  const terms = tokenize(state.query);
  const ingredients = !state.trainingOnly && state.ingredientsOnly;
  const exactWords=isQuotedWordQuery(state.query);
  const ingredientWordMatches=(token,term)=>exactWords?token===term:token.startsWith(term);
  const tasting = !state.trainingOnly && !ingredients && state.tastingOnly;
  const stage = tasting&&TASTING_SEARCH_SCOPES.includes(state.tastingStage)?state.tastingStage:'';
  const countStages=tasting&&navigationCounts?.tastingStages;
  const exactStrength=!state.trainingOnly&&!ingredients&&!tasting?parseLibraryStrengthQuery(state.query):null;
  const crossStage=!state.trainingOnly&&!ingredients&&!tasting?parseCrossStageTastingQuery(state.query):null;
  const exactPrice=!state.trainingOnly&&!ingredients&&!tasting?parseRegularDrinkPriceQuery(state.query):null;
  const exactPhrase=!state.trainingOnly&&!tasting?parseRecordedIngredientPhraseQuery(state.query):null;
  const exactIngredientWords=!state.trainingOnly&&!tasting?parseRecordedIngredientWordQuery(state.query):null;
  const exactAvailability=!state.trainingOnly&&!ingredients&&!tasting?parseMenuAvailabilityQuery(state.query):null;
  const matchesWords=tokens=>Boolean(tokens?.length)&&terms.every(term=>tokens.some(token=>exactWords?token===term:token.startsWith(term)));
  const sizes=exactWords?[]:bodySizeQuery(terms);
  const matchesStage=(entry,stage)=>matchesWords(stage?(exactWords&&isAdditionalTastingScope(stage)?entry._tastingLiteralReviewTokens?.[stage]||entry._tastingStageTokens?.[stage]:entry._tastingStageTokens?.[stage]):entry._tastingTokens)&&hasReviewBodySize(entry,stage,sizes);
  if(navigationCounts){navigationCounts.additionalReferenceCount=0;navigationCounts.trainingReferenceCount=0;}
  const field = state.trainingOnly && Object.hasOwn(TRAINING_FIELDS,state.trainingField) ? state.trainingField : '';
  const add = (map,key) => map.set(key,(map.get(key)||0)+1);
  // Unrestricted counts within the chosen search corpus let empty-state
  // recovery offer the narrowest useful destination without extra scans.
  const recovery = navigationCounts ? (navigationCounts.recovery={all:0,scope:0,current:0,currentProfiles:0}) : null;
  return entries.filter((entry) => {
    const inCorpus = state.trainingOnly ? Boolean(entry._trainingSearch) : ingredients ? Boolean(entry._ingredientRows?.length) : tasting ? Boolean((stage?entry._tastingStageTokens?.[stage]:entry._tastingTokens)?.length) : true;
    if (recovery && inCorpus) recovery.all++;
    if (state.scope === 'favorites' && !state.favorites.has(entry.id)) return false;
    if (state.scope === 'recent' && !state.recent.includes(entry.id)) return false;
    if (recovery && inCorpus) recovery.scope++;
    if (members && !members.has(entry.id)) return false;
    if (recovery) {
      recovery.currentProfiles++;
      if (inCorpus) recovery.current++;
    }
    const matchesAdditional=Boolean(!exactStrength?.stage&&!crossStage&&!exactPrice&&!exactPhrase&&!exactIngredientWords&&!exactAvailability&&navigationCounts&&matchesStage(entry,ADDITIONAL_TASTING_SCOPE));
    const matchesTraining=Boolean(!exactStrength?.stage&&!crossStage&&!exactPrice&&!exactPhrase&&!exactIngredientWords&&!exactAvailability&&navigationCounts&&entry._trainingSearch&&terms.every(term=>entry._trainingSearch.includes(term)));
    if (!inCorpus && !matchesAdditional && !matchesTraining && (!countStages||(!entry._tastingTokens?.length&&!entry._tastingStageTokens?.[ADDITIONAL_TASTING_SCOPE]?.length))) return false;
    const familyMatches = state.family === 'All' || entry.family === state.family;
    const categoryMatches = state.category === 'All' || entry.category === canonicalCategory(state.family,state.category);
    if (!navigationCounts && (!familyMatches || !categoryMatches)) return false;
    if (state.confidence !== 'All' && entry.research?.confidence !== state.confidence) return false;
    if (state.pairingsOnly && !entry._hasPairings) return false;
    if (state.caveatsOnly && !entry._hasCaveat) return false;
    const dishMatches = !state.dish || entry.pairings?.restaurant?.some(pair=>pair.dishId===state.dish);
    // Prospective dish counts must ignore just the selected dish, while
    // still requiring the current family/category and every other filter.
    if (!dishMatches && (!navigationCounts?.dishes || !familyMatches || !categoryMatches)) return false;
    const flavorMatches=!state.flavor||entry._flavors.includes(state.flavor);
    // Predict flavor alternatives while ignoring only the active flavor.
    // Candidates outside it must not inflate other facet or product counts.
    if(!flavorMatches&&(!navigationCounts?.flavors||!familyMatches||!categoryMatches||!dishMatches))return false;
    const menuMatches=!state.menu||entry.menu?.status===state.menu;
    // Predict only alternatives that satisfy every other filter.
    if(!menuMatches&&(!navigationCounts?.menuStatuses||!familyMatches||!categoryMatches||!dishMatches||!flavorMatches))return false;
    const priceMatches=exactPrice?matchingRegularDrinkPriceRates(entry,exactPrice):null;
    if(exactPrice&&!priceMatches.length)return false;
    const sectionKeys=(state.menuSection||navigationCounts?.menuSections)?(exactPrice?[...new Set(priceMatches.map(rate=>rate.section).filter(Boolean))]:getBeverageMenuSections(entry)):[];
    const sectionMatches=!state.menuSection||sectionKeys.includes(state.menuSection);
    if(!sectionMatches&&(!navigationCounts?.menuSections||!familyMatches||!categoryMatches||!dishMatches))return false;
    const strengthConflict=Boolean((state.strengthScope==='menu-strength-conflict'||navigationCounts?.strengths)&&recordedStrengthConflict(entry));
    const labelCheck=Boolean((isLabelCheckScope(state.strengthScope)||navigationCounts?.strengths)&&needsLabelCheck(entry));
    const identityCheck=labelCheck&&needsIdentityLabelCheck(entry);
    const sourceMatched=Boolean((state.strengthScope==='reference-source-matched'||navigationCounts?.strengths)&&sourceMatchedStrength(entry));
    const strengthMatches=state.strengthScope==='reference-source-matched'?sourceMatched:state.strengthScope==='menu-strength-conflict'?strengthConflict:state.strengthScope==='label-check-needed'?labelCheck:state.strengthScope==='label-identity-needed'?identityCheck:matchesStrengthScope(entry.strength,state.strengthScope);
    // Strength options predict the active selection ignoring just strength.
    // Ineligible strength still cannot enter dish or tasting-stage counts.
    if(!strengthMatches&&(!navigationCounts?.strengths||!familyMatches||!categoryMatches||!dishMatches))return false;
    // Predict an explicit switch to independent references without applying
    // the previous search corpus. All other selected filters remain intact.
    if(matchesAdditional&&menuMatches&&familyMatches&&categoryMatches&&dishMatches&&strengthMatches&&sectionMatches&&flavorMatches)
      navigationCounts.additionalReferenceCount++;
    if(matchesTraining&&menuMatches&&familyMatches&&categoryMatches&&dishMatches&&strengthMatches&&sectionMatches&&flavorMatches)
      navigationCounts.trainingReferenceCount++;
    if(!inCorpus&&!countStages)return false;
    // Separate name results obey all current recipe filters but not the
    // original text query; never add them to the ordinary profile counts.
    if(navigationCounts?.supplementalCandidates?.get(entry.id)?.some(row=>!state.trainingOnly||(row.trainingLine&&(!field||row.trainingField===field)))&&menuMatches&&familyMatches&&categoryMatches&&dishMatches&&strengthMatches&&sectionMatches&&flavorMatches&&
      !tasting&&!state.pendingDish)
      navigationCounts.supplementalEligible?.add(entry.id);
    if(exactPhrase){
      if(!recordedIngredientPhraseMatches(entry,exactPhrase))return false;
    } else if(exactIngredientWords){
      if(!recordedIngredientWordMatches(entry,exactIngredientWords))return false;
    } else if (ingredients) {
      if (!terms.every(term=>(entry._ingredientTokens||[]).some(token=>ingredientWordMatches(token,term)))) return false;
    } else if (tasting) {
      // Predict the alternatives while ignoring only this stage selection.
      // All other filters, including a selected dish, still apply.
      if (countStages && menuMatches && familyMatches && categoryMatches && dishMatches && strengthMatches && sectionMatches && flavorMatches) {
        if (matchesWords(entry._tastingTokens)) add(countStages,'');
        for (const candidate of TASTING_SEARCH_SCOPES) if(matchesStage(entry,candidate)) add(countStages,candidate);
      }
      if (!matchesStage(entry,stage)) return false;
    } else if (field) {
      // An explicit field uses word prefixes, so "ice" does not match "juice".
      // All query terms must occur within that original field, not a name or menu.
      if (!terms.every(term=>(entry._trainingFieldTokens?.[field] || []).some(token=>field==='ingredients'?ingredientWordMatches(token,term):token.startsWith(term)))) return false;
    } else if(crossStage) {
      if(!crossStageTastingRows(entry,crossStage).length)return false;
    } else if(exactStrength) {
      if(!referenceStrengthMatches(entry.strength,exactStrength))return false;
      if(exactStrength.stage&&((exactStrength.family&&entry.family!==exactStrength.family)||(exactStrength.category&&entry.category!==exactStrength.category)||/^(?:Style expectation|Expected |Reference needs confirmation)/.test(entry._previewLabel||'')||!referenceStrengthTastingRows(entry,exactStrength).length))return false;
    } else if(exactAvailability) {
      const qualifier=getWhiskeyMenuAvailabilityQualifier(entry);
      if(!qualifier||exactAvailability!=='all'&&qualifier.kind!==exactAvailability)return false;
    } else if(exactPrice) {
      // Price-match placement membership was checked above; do not also
      // match its numeric text against tasting or identity words.
    } else {
      const search = state.trainingOnly ? entry._trainingSearch : entry._search;
      if (terms.length && !terms.every((term) => search.includes(term))) return false;
    }
    if(navigationCounts?.flavors&&menuMatches&&familyMatches&&categoryMatches&&dishMatches&&sectionMatches&&strengthMatches){
      add(navigationCounts.flavors,'');
      for(const flavor of entry._flavors)add(navigationCounts.flavors,flavor);
    }
    if(!flavorMatches)return false;
    if(navigationCounts?.menuSections&&menuMatches&&familyMatches&&categoryMatches&&dishMatches&&strengthMatches){
      add(navigationCounts.menuSections,'');
      for(const key of sectionKeys)add(navigationCounts.menuSections,key);
    }
    if(!sectionMatches)return false;
    if(navigationCounts?.strengths && menuMatches && familyMatches && categoryMatches && dishMatches){
      add(navigationCounts.strengths,'');
      add(navigationCounts.strengths,strengthScope(entry.strength));
      if(strengthConflict)add(navigationCounts.strengths,'menu-strength-conflict');
      if(labelCheck)add(navigationCounts.strengths,'label-check-needed');
      if(identityCheck)add(navigationCounts.strengths,'label-identity-needed');
      if(sourceMatched)add(navigationCounts.strengths,'reference-source-matched');
      const range=strengthRange(entry.strength);
      if(range)add(navigationCounts.strengths,range);
    }
    if(!strengthMatches)return false;
    if(navigationCounts?.menuStatuses&&familyMatches&&categoryMatches&&dishMatches){
      add(navigationCounts.menuStatuses,'');
      if(entry.menu?.status)add(navigationCounts.menuStatuses,entry.menu.status);
      if(navigationCounts.menuExactTitles&&terms.length&&entry._searchName===normalizeText(state.query)&&entry.menu?.status){
        const titles=navigationCounts.menuExactTitles.get(entry.menu.status)||[];
        titles.push(entry.name);navigationCounts.menuExactTitles.set(entry.menu.status,titles);
      }
    }
    if(!menuMatches)return false;
    if (navigationCounts?.dishes && familyMatches && categoryMatches) {
      add(navigationCounts.dishes,'');
      for (const id of new Set((entry.pairings?.restaurant||[]).map(pair=>pair.dishId).filter(Boolean))) add(navigationCounts.dishes,id);
    }
    if (!dishMatches) return false;
    if (navigationCounts) {
      // Choosing a family resets category; choosing a category retains family.
      // All other eligibility restrictions are evaluated once for both counts.
      add(navigationCounts.families,'All');
      add(navigationCounts.families,entry.family);
      if (familyMatches) {
        add(navigationCounts.categories,'All');
        add(navigationCounts.categories,entry.category);
      }
    }
    return familyMatches && categoryMatches;
  });
}

// Named pairing questions need both shared and separate evidence. Restrict to
// the exact dish union before expensive text/strength/price filters, then
// partition the same ordered result. No counts or filters are widened.
export function planNamedPairingRows(entries,state,primary,secondary='',{scan=filterCatalog}={}){
  if(!secondary){
    const matches=scan(entries,{...state,dish:primary});
    return {matches,eligible:matches};
  }
  const belongs=(entry,id)=>Boolean(entry.pairings?.restaurant?.some(pair=>pair.dishId===id));
  const union=entries.filter(entry=>belongs(entry,primary)||belongs(entry,secondary));
  const eligible=scan(union,{...state,dish:''});
  const matches=eligible.filter(entry=>!entry.duplicateOf&&primary!==secondary&&belongs(entry,primary)&&belongs(entry,secondary));
  return {matches,eligible};
}
// Predict exact alternate stages in one traversal of the applicable
// candidate set. The same filter engine guards all other active filters
// and membership; the caller may pre-restrict to an exact reviewed pair.
export function countTastingStageOptions(entries,state,{members=null,scan=filterCatalog}={}){
  const navigationCounts={families:new Map(),categories:new Map(),tastingStages:new Map()};
  const currentCount=scan(entries,state,{members,navigationCounts}).length;
  return {currentCount,stages:navigationCounts.tastingStages};
}

// Display original lines unchanged, including alternatives and source qualifiers.
export function ingredientMatchLines(entry,query) {
  const phrase=parseRecordedIngredientPhraseQuery(query);if(phrase)return recordedIngredientQueryLines(entry,phrase);
  const words=parseRecordedIngredientWordQuery(query);if(words)return recordedIngredientWordQueryLines(entry,words);
  const terms=tokenize(query);
  const exact=isQuotedWordQuery(query);
  return (entry._ingredientRows||[]).filter(row=>!terms.length||terms.some(term=>row.tokens.some(token=>exact?token===term:token.startsWith(term)))).map(row=>row.line);
}

export function trainingMatchLines(entry,query,limit=3,field='') {
  const terms = tokenize(query);
  const scoped = Object.hasOwn(TRAINING_FIELDS,field),exact=field==='ingredients'&&isQuotedWordQuery(query);
  const lines = (entry._trainingLines || []).filter(row=>!scoped || row.field===field);
  if (!terms.length) return scoped ? lines.slice(0,limit) : [];
  return lines.map((row,index)=>({
    row,index,score:terms.filter(term=>scoped ? row.normalized.split(/\s+/).some(token=>exact?token===term:token.startsWith(term)) : row.normalized.includes(term)).length,
  })).filter(match=>match.score>0)
    .sort((a,b)=>b.score-a.score || a.index-b.index)
    .slice(0,limit).map(match=>match.row);
}

// Labels identify where query terms occur, not whether they are positive
// tasting claims. Mixed terms can span multiple groups.
export function searchMatchContext(entry, query) {
  const terms = tokenize(query);
  const groups = entry._searchGroups || [];
  return {
    direct: terms.length > 0 && terms.every(term=>(entry._directSearch || '').includes(term)),
    partialWord: terms.some(term=>!hasWordStart(entry._search || '',term)),
    labels: groups.filter(group=>terms.some(term=>group.text.includes(term))).map(group=>group.label),
  };
}

// Broad search still matches the original corpus. On visible result cards,
// select at most two exact field values that explain different query terms.
// Never truncate a qualifier or reconstruct a quote from the search index.
export function searchMatchExcerpts(entry,query,limit=2) {
  const remaining=new Set(tokenize(query));
  if(!remaining.size||limit<1)return [];
  // Exact source aliases are stronger explanations than incidental word
  // matches. Keep the canonical heading and show the source spelling only
  // for a full alias query, not as a new ingredient or tasting assertion.
  const exactAlias=reviewedNameAliases(entry).find(alias=>normalizeText(alias)===normalizeText(query));
  if(exactAlias){
    const field=({
      'Bottomless Mimosa':'Menu name · singular search alias',
      'Grey Whale Gin':'Original training spelling · p27',
      'Liquor 43':'Menu / original training spelling · p16',
      'Brancamenta':'Producer spelling',
      'Aqua Panna':'Historical catalog spelling',
      'Cuarenta Y Tres':'Alternate name · independent review',
      'Cuarenta Y Tres liqueur':'Alternate name · independent review',
      'Saint Germain':'Alternate name · independent review',
      'Santa Teresa 1796 Triple-Aged Solera Rum':'Alternate name · independent review',
      'Fernet-Menta':'Menu / original training spelling · p24',
    })[exactAlias]||'Menu spelling';
    return [{group:'name / identity',field,line:exactAlias,contextual:false}];
  }
  const recipe=['Cocktail','Mocktail'].includes(entry.family);
  const summaryLabel=entry._previewLabel||tastingSummary(entry).label;
  const unresolved=summaryLabel==='Reference needs confirmation';
  const sensoryField=stage=>unresolved?`Unresolved ${stage.toLowerCase()} text`:recipe?`Expected ${stage.toLowerCase()}`:
    summaryLabel==='Style expectation'?`Style expectation (${stage.toLowerCase()})`:
      summaryLabel.startsWith('Conditional reference')?`Conditional ${stage.toLowerCase()} reference`:`${stage} reference`;
  const rows=[];
  const add=(group,field,values,contextual=false)=>{
    for(const line of values) {
      if(typeof line!=='string'||!line.trim())continue;
      const normalized=normalizeText(line);
      const terms=new Set([...remaining].filter(term=>normalized.includes(term)));
      if(terms.size)rows.push({group,field,line,contextual,terms,wordTerms:new Set([...terms].filter(term=>hasWordStart(normalized,term)))});
    }
  };
  add('ingredients','Ingredient reference',entry.ingredients||[]);
  add('tasting notes',sensoryField('Palate'),entry.tasting?.flavor||[],unresolved);
  add('tasting notes',sensoryField('Aroma'),entry.tasting?.aroma||[],unresolved);
  add('tasting notes',sensoryField('Body'),[entry.tasting?.body],unresolved);
  add('tasting notes',sensoryField('Finish'),[entry.tasting?.finish],unresolved);
  add('name / identity','Name or alias',[entry.name,...(entry.aliases||[]),entry.menu?.displayName]);
  add('name / identity','Recorded style',[entry.family,entry.category,entry.subtype,entry.varietal]);
  add('name / identity','Reference producer',[entry.producer]);
  add('name / identity','Recorded origin',[entry.origin?.display,entry.origin?.country,entry.origin?.region]);
  add('profile descriptors',unresolved?'Unresolved descriptor text':'Profile descriptor',[...(entry.tags||[]),...(entry.whiskey?.displayTags||[]),...(entry.whiskey?.styleTerms||[]),...(entry.signatureTraits||[])],unresolved);
  add('research caveats','Research caveat',entry.research?.caveats||[],true);
  for(const pair of entry.pairings?.restaurant||[]){
    add('pairing text','Paired dish name',[pair.name],true);
    add('pairing text','Pairing reason',[pair.reason],true);
  }
  const selected=[];
  while(remaining.size&&selected.length<limit){
    let best=null,bestCoverage=[],bestWordCoverage=0;
    for(const row of rows){
      const coverage=[...row.terms].filter(term=>remaining.has(term));
      if(!coverage.length)continue;
      const wordCoverage=coverage.filter(term=>row.wordTerms.has(term)).length;
      if(!best || wordCoverage>bestWordCoverage ||
          (wordCoverage===bestWordCoverage && (Number(row.contextual)<Number(best.contextual) ||
          (row.contextual===best.contextual&&coverage.length>bestCoverage.length)))){
        best=row;bestCoverage=coverage;bestWordCoverage=wordCoverage;
      }
    }
    if(!best)break;
    selected.push({group:best.group,field:best.field,line:best.line,contextual:best.contextual});
    bestCoverage.forEach(term=>remaining.delete(term));
  }
  return selected;
}

export function sortCatalog(entries, sort, query = "", {trainingOnly = false,tastingOnly=false,tastingStage=''} = {}) {
  const result = [...entries];
  switch (sort) {
    case 'relevance': {
      const normalized = normalizeText(query);
      if (!normalized) return result.sort((a,b)=>a.name.localeCompare(b.name));
      const terms = normalized.split(/\s+/);
      if(tastingOnly&&!trainingOnly){
        const ranks=result.map(entry=>{
          const stage=TASTING_SEARCH_SCOPES.includes(tastingStage)?tastingStage:'';
          const all=(stage?entry._tastingStageTokens?.[stage]:entry._tastingTokens)||[];
          const palate=(!stage||stage==='Palate')?entry._tastingStageTokens?.Palate||[]:[];
          return {entry,exact:terms.filter(term=>all.includes(term)).length,palate:terms.filter(term=>palate.some(token=>token.startsWith(term))).length};
        });
        return ranks.sort((a,b)=>b.exact-a.exact||b.palate-a.palate||a.entry.name.localeCompare(b.entry.name)).map(row=>row.entry);
      }
      const allTerms = text => terms.every(term => text.includes(term));
      // Compute ranks once, not on each sort comparison. Exact/prefix identity wins
      // over descriptions, but every existing filter still controls eligibility.
      const rank = entry => {
        const name = entry._searchName ?? normalizeText(entry.name);
        const aliases = entry._searchAliases ?? (entry.aliases || []).map(normalizeText);
        if (name === normalized) return 0;
        if (aliases.includes(normalized)) return 1;
        if (name.startsWith(normalized)) return 2;
        if (name.includes(normalized)) return 3;
        if (allTerms(name)) return 4;
        if (aliases.some(alias => alias.includes(normalized))) return 5;
        if (aliases.some(allTerms)) return 6;
        if (allTerms(entry._searchIdentity ?? normalizeText(entry.producer))) return 7;
        if (!trainingOnly && allTerms(entry._directSearch || "")) return 8;
        return 9;
      };
      // Broad lookup deliberately keeps substrings, but a query like
      // "pear" should show actual pear notes before Spearfish or spearmint.
      // Word-prefix matching still supports incremental typing.
      const wordTier=entry=>trainingOnly?0:
        terms.every(term=>hasWordStart(entry._directSearch||'',term))?0:
        terms.every(term=>hasWordStart(entry._search||'',term))?1:2;
      return result.map(entry => ({entry,rank:rank(entry),tier:wordTier(entry)}))
        .sort((a,b)=>a.tier-b.tier || a.rank-b.rank || a.entry.name.localeCompare(b.entry.name))
        .map(item=>item.entry);
    }
    case 'abv-asc':
    case 'abv-desc':
      return result.sort((a, b) => {
        const aAbv = a.strength?.abv;
        const bAbv = b.strength?.abv;
        const aKnown = hasNumericStrength(a.strength);
        const bKnown = hasNumericStrength(b.strength);
        // Unknown strength stays last in either direction; 0% is a known ABV.
        if (aKnown !== bKnown) return aKnown ? -1 : 1;
        const difference = aKnown && bKnown ? (aAbv - bAbv) * (sort === 'abv-desc' ? -1 : 1) : 0;
        return difference || a.name.localeCompare(b.name);
      });
    case 'name-desc':
      return result.sort((a, b) => b.name.localeCompare(a.name));
    case 'family':
      return result.sort((a, b) => {
        const familyDiff = FAMILY_ORDER.indexOf(a.family) - FAMILY_ORDER.indexOf(b.family);
        return familyDiff || a.name.localeCompare(b.name);
      });
    case 'label-check-priority': {
      // Optional staff review order, not an assessment of product quality,
      // actual stock, or safety. Compute each evidence tier once. Keep all
      // already-filtered entries, and preserve alphabetical ties.
      const priority=entry=>!needsLabelCheck(entry)?4:
        needsIdentityLabelCheck(entry)?0:
        recordedStrengthConflict(entry)?1:getAlternateStrengthReference(entry)?2:3;
      return result.map(entry=>({entry,tier:priority(entry)}))
        .sort((a,b)=>a.tier-b.tier||a.entry.name.localeCompare(b.entry.name)).map(row=>row.entry);
    }
    case 'confidence':
      return result.sort((a, b) => {
        const confidenceDiff = (CONFIDENCE_RANK[a.research?.confidence] ?? 9) - (CONFIDENCE_RANK[b.research?.confidence] ?? 9);
        return confidenceDiff || a.name.localeCompare(b.name);
      });
    case 'original':
      return result.sort((a, b) => a._index - b._index);
    case 'name':
    default:
      return result.sort((a, b) => a.name.localeCompare(b.name));
  }
}

// Comparison is an identity lookup, not the broad library's sensory or
// pairing search. Keep old name/alias/ID matches and allow documented
// identity fields to work together; exact name and alias win.
export function searchComparison(entries,originId,query,{priceSection=''}={}) {
  const normalized=normalizeText(query);
  if (!normalized) return [];
  const exactStrength=parseReferenceStrengthQuery(query);
  if(exactStrength)return entries.filter(entry=>entry.id!==originId&&referenceStrengthMatches(entry.strength,exactStrength)).sort((a,b)=>a.name.localeCompare(b.name));
  const priceQuery=parseRegularDrinkPriceQuery(query);
  if(priceQuery)return entries.filter(entry=>entry.id!==originId&&matchingRegularDrinkPriceRates(entry,priceQuery,priceSection).length).sort((a,b)=>a.name.localeCompare(b.name));
  const phraseQuery=parseRecordedIngredientPhraseQuery(query);if(phraseQuery)return entries.filter(entry=>entry.id!==originId&&recordedIngredientPhraseMatches(entry,phraseQuery)&&(!priceSection||getBeverageMenuSections(entry).includes(priceSection))).sort((a,b)=>a.name.localeCompare(b.name));
  const wordsQuery=parseRecordedIngredientWordQuery(query);if(wordsQuery)return entries.filter(entry=>entry.id!==originId&&recordedIngredientWordMatches(entry,wordsQuery)&&(!priceSection||getBeverageMenuSections(entry).includes(priceSection))).sort((a,b)=>a.name.localeCompare(b.name));
  const terms=normalized.split(/\s+/);
  const allTerms=value=>terms.every(term=>value.includes(term));
  return entries.filter(entry=>entry.id!==originId).map(entry=>{
    const name=entry._searchName ?? normalizeText(entry.name);
    const aliases=[...(entry._searchAliases || [...(entry.aliases||[]),entry.menu?.displayName].filter(Boolean).map(normalizeText)),
      normalizeText(entry.id),...(entry.legacyIds||[]).map(normalizeText)];
    const identity=entry._searchIdentity ?? normalizeText([entry.producer,entry.subtype,entry.varietal,entry.category,entry.family].filter(Boolean).join(' '));
    const rank=name===normalized?0:aliases.includes(normalized)?1:name.startsWith(normalized)?2:
      name.includes(normalized)?3:allTerms(name)?4:aliases.some(alias=>alias.startsWith(normalized))?5:
      aliases.some(allTerms)?6:allTerms([name,...aliases,identity].join(' '))?7:-1;
    return {entry,rank};
  }).filter(item=>item.rank>=0)
    .sort((a,b)=>a.rank-b.rank || a.entry.name.localeCompare(b.entry.name)).map(item=>item.entry);
}

// The default rail is a browsing aid within a beverage family, not a
// substitution or sensory similarity prediction. A user can still explicitly
// compare any two drinks. Use indexed positive profile themes, not generic
// repeated tags or a lone word shared with another kind of beverage.
// A universal Cocktail/Mocktail category and generic house labels do not
// establish a meaningful recipe connection. These literal phrases occur in
// existing recorded recipe lists. Match
// whole words in individual lines only (including conditional alternatives),
// never tasting prose, ingredient absence, or a specific current recipe.
const RECIPE_REFERENCE_TERMS=[
  'espresso','borghetti','whipped cream','coconut cream','nutmeg','milkshake',
  'creme de cacao','creme de menthe','fernet branca','brancamenta',
  'bloody mary mix','bacon','amaro nonino','angostura bitters','orange bitters',
  'maple syrup','brown sugar','orange peel','champagne','peach','orange juice',
  'aperol','orgeat','ancho reyes','st germain','pineapple','grapefruit','blackberries',
  'basil','hibiscus','passionfruit','pear','mint','jalapeno','cacao','chai',
  'chartreuse','yuzu','egg white','rosemary','strawberries','cinnamon','licor 43',
  'luxardo amaretto','munyons paw paw','corazon reposado','redemption bourbon',
  'benchmark bourbon','chinola','cocchi americano','carpano bianco','orange blossom honey',
];
const recipeFamily=entry=>['Cocktail','Mocktail'].includes(entry.family);
const genericHouse=entry=>recipeFamily(entry)&&normalizeText(entry.subtype)==='house cocktail';
function recordedRecipeTerms(entry) {
  const lines=(entry.ingredients||[]).map(line=>' '+normalizeText(line)+' ');
  return RECIPE_REFERENCE_TERMS.filter(term=>lines.some(line=>line.includes(' '+term+' ')));
}
function relatedContext(a,b) {
  const same=(x,y)=>typeof x==='string'&&typeof y==='string'&&Boolean(normalizeText(x)&&normalizeText(x)===normalizeText(y));
  const category=same(a.category,b.category);
  const subtype=same(a.subtype,b.subtype)&&!genericHouse(a);
  const producer=!['Cocktail','Mocktail'].includes(a.family)&&same(a.producer,b.producer);
  const themes=entry=>(entry._flavors||[]).filter(theme=>!SENSORY_IMPRESSION_FILTERS.has(theme));
  const aThemes=themes(a),bThemes=themes(b);
  const flavors=a.research?.confidence==='Low'||b.research?.confidence==='Low' ? [] : aThemes.filter(theme=>bThemes.includes(theme));
  const union=new Set([...aThemes,...bThemes]).size;
  const otherTerms=recipeFamily(a)?new Set(recordedRecipeTerms(b)):null;
  const ingredientTerms=otherTerms?recordedRecipeTerms(a).filter(term=>otherTerms.has(term)):[];
  return {category,subtype,producer,flavors,ingredientTerms,overlap:union?flavors.length/union:0};
}
export function relatedReasons(a,b) {
  if(!a||!b||a.id===b.id||a.family!==b.family)return [];
  const context=relatedContext(a,b);
  if(recipeFamily(a))return [
    ...(context.subtype?['Same recorded subtype']:[]),
    ...(context.ingredientTerms.length?['Shared ingredient-reference terms: '+context.ingredientTerms.join(', ')]:[]),
    ...(context.flavors.length>=2?['Shared profile themes: '+context.flavors.join(', ')]:[]),
  ];
  return [
    context.category ? 'Same category: '+b.category : 'Same beverage family: '+b.family,
    ...(context.subtype?['Same recorded subtype']:[]),
    ...(context.producer?['Same reference producer']:[]),
    ...(context.flavors.length?['Shared profile themes: '+context.flavors.join(', ')]:[]),
  ];
}
export function getRelated(entries, entry, limit = 6) {
  if (!entry) return [];
  const unresolved=tastingSummary(entry).label==='Reference needs confirmation';
  // Unknown flight contents provide no basis for automatic related picks.
  if(unresolved&&/flight/i.test(entry.category||''))return [];
  const scored = entries
    .filter(candidate=>candidate.id!==entry.id&&candidate.family===entry.family)
    .map(candidate=>{
      const context=relatedContext(entry,candidate);
      return {candidate,context,score:5*Number(context.subtype)+5*Number(context.producer)+2*context.flavors.length+5*context.ingredientTerms.length};
    })
    .filter(({context})=>unresolved?context.producer||context.subtype:recipeFamily(entry)?context.subtype||context.ingredientTerms.length>0||context.flavors.length>=2:context.category||context.subtype||context.producer||context.flavors.length>=2)
    .sort((a,b)=>Number(b.context.category)-Number(a.context.category)||b.score-a.score||
      b.context.overlap-a.context.overlap||
      Number(b.candidate.menu?.status==='listed')-Number(a.candidate.menu?.status==='listed')||
      a.candidate.name.localeCompare(b.candidate.name));
  return scored.slice(0,limit).map(item=>item.candidate);
}

// A related profile remains a same-family documented connection. Within
// an explicit one/two-dish scope, prioritize only current-listed references
// with exact item-specific reviewed relationships for every scoped dish.
// Ordinary getRelated ordering is untouched; no venue, taste, price or
// dietary claims and no substitution of an unmatched dish.
export function getRelatedForReviewedDishes(entries,origin,dishIds=[],limit=6){
  const ordinary=()=>({entries:getRelated(entries,origin,limit),reviewedIds:new Set(),eligibleCount:0,scoped:false});
  const ids=Array.isArray(dishIds)?dishIds:[];
  const reviewed=(e,id)=>e?.pairings?.restaurant?.some(p=>p.dishId===id&&p.reason&&p.sourceUrl&&p.editorialReview?.checkedAt&&p.editorialReview?.drinkSourceUrl&&p.editorialReview?.foodSourceUrl);
  if(!origin||origin.menu?.status!=='listed'||origin.duplicateOf||ids.length<1||ids.length>2||new Set(ids).size!==ids.length||!ids.every(id=>typeof id==='string'&&id&&reviewed(origin,id)))return ordinary();
  const ranked=getRelated(entries,origin,entries.length);
  const matches=ranked.filter(e=>e.menu?.status==='listed'&&!e.duplicateOf&&ids.every(id=>reviewed(e,id)));
  const allReviewedIds=new Set(matches.map(e=>e.id));
  const shown=[...matches,...ranked.filter(e=>!allReviewedIds.has(e.id))].slice(0,limit);
  return {entries:shown,reviewedIds:new Set(shown.filter(e=>allReviewedIds.has(e.id)).map(e=>e.id)),eligibleCount:matches.length,scoped:true};
}

// App catalogs are immutable for the lifetime of one loaded page. Cache
// the complete deterministic related order per exact origin/dish tuple so
// expanding, copying, nested validation and return need not re-rank it.
// Bounded session-only LRU; every read returns a fresh array and Set.
export function createRelatedSelectionReader(entries,capacity=32){
  const refs=new Map(entries.map((entry,index)=>[entry,index])),contexts=new Map();
  const max=Number.isSafeInteger(capacity)?Math.max(1,Math.min(64,capacity)):32;
  return (origin,dishIds=[],limit=6)=>{
    if(!refs.has(origin)||!Array.isArray(dishIds)||dishIds.length>2||dishIds.some(id=>typeof id!=='string')||!Number.isSafeInteger(limit)||limit<0)return getRelatedForReviewedDishes(entries,origin,dishIds,limit);
    const key=JSON.stringify([refs.get(origin),dishIds]);
    let full=contexts.get(key);
    if(full)contexts.delete(key);
    else full=getRelatedForReviewedDishes(entries,origin,dishIds,entries.length);
    contexts.set(key,full);
    if(contexts.size>max)contexts.delete(contexts.keys().next().value);
    const shown=full.entries.slice(0,limit);
    return {entries:shown,reviewedIds:new Set(shown.filter(e=>full.reviewedIds.has(e.id)).map(e=>e.id)),eligibleCount:full.eligibleCount,scoped:full.scoped};
  };
}

export function catalogStats(entries) {
  const families = new Set(entries.map((entry) => entry.family));
  const highConfidence = entries.filter((entry) => entry.research?.confidence === 'High').length;
  return {
    total: entries.length,
    families: families.size,
    highConfidencePct: entries.length ? Math.round((highConfidence / entries.length) * 100) : 0,
  };
}

// Normalized text uses single ASCII spaces between words.
function hasWordStart(text,term) {
  return text.startsWith(term)||text.includes(" "+term);
}

function tokenize(value = '') {
  return normalizeText(value).trim().split(/\s+/).filter(Boolean);
}

// Exact source lookup shares one index per immutable loaded catalog. Keep
// duplicate rows out and mark collisions explicitly instead of choosing
// the first match. The ordinary listed index excludes historical rows; the
// availability index is separate. Menu display wording is not an alias.
const exactListedDrinkIndexes=new WeakMap(),exactAvailabilityDrinkIndexes=new WeakMap();
export function resolveExactListedDrink(entries,normalizedName){
  return resolveExactMenuDrinkIdentity(entries,normalizedName,exactListedDrinkIndexes,false);
}
// Availability alone can answer a uniquely identified historical record;
// an alias collision across current and historical is still unresolved.
export function resolveExactAvailabilityDrink(entries,normalizedName){
  return resolveExactMenuDrinkIdentity(entries,normalizedName,exactAvailabilityDrinkIndexes,true);
}
function resolveExactMenuDrinkIdentity(entries,normalizedName,indexes,includeHistorical){
  if(!normalizedName)return null;
  let index=indexes.get(entries);
  if(!index){
    index=new Map();
    for(const entry of entries){
      if(entry.duplicateOf||!(entry.menu?.status==='listed'||includeHistorical&&entry.menu?.status==='not-found'))continue;
      for(const name of new Set([entry.name,...(entry.aliases||[])].map(normalizeText).filter(Boolean))){
        if(!index.has(name))index.set(name,entry);
        else index.set(name,null);
      }
    }
    indexes.set(entries,index);
  }
  return index.get(normalizedName)||null;
}
export function normalizeText(value = '') {
  return String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[’‘'`]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim();
}

function lower(value) {
  return String(value || '').toLowerCase();
}
