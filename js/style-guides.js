import { normalizeText } from './catalog.js';

// General style education. Never used to infer a particular bottle's identity,
// tasting notes, ABV, stock, or compliance from its library category.
const US_WHISKY = {title:'U.S. 27 CFR § 5.143 · 2025 edition',url:'https://www.govinfo.gov/content/pkg/CFR-2025-title27-vol1/xhtml/CFR-2025-title27-vol1-sec5-143.html'};
const US_RESTRICTED_LABELS={title:'U.S. 27 CFR §§ 5.87–5.88 · 2025 edition',url:'https://www.govinfo.gov/content/pkg/CFR-2025-title27-vol1/xhtml/CFR-2025-title27-vol1-part5-subpartF.html'};
const US_AGE_LABEL={title:'U.S. 27 CFR § 5.74 · 2025 edition',url:'https://www.govinfo.gov/content/pkg/CFR-2025-title27-vol1/xhtml/CFR-2025-title27-vol1-sec5-74.html'};
const US_LABEL_ROLES={title:'TTB · Name and address on distilled-spirit labels',url:'https://www.ttb.gov/regulated-commodities/beverage-alcohol/distilled-spirits/ds-labeling-home/ds-name-address'};
const FOUR_ROSES_PROCESS={title:'Four Roses · Bottling process (example only)',url:'https://www.fourrosesbourbon.com/our-process'};
const FOUR_ROSES_BATCH={title:'Four Roses · Small Batch (example only)',url:'https://www.fourrosesbourbon.com/bourbon/small-batch'};
const US_LIQUEUR={title:'U.S. 27 CFR § 5.150 · Cordials and liqueurs',url:'https://www.ecfr.gov/current/title-27/chapter-I/subchapter-A/part-5/subpart-I/section-5.150'};
const CAMPARI_APERITIVO={title:'Campari · Aperitivo tradition (producer example)',url:'https://www.campari.com/en-us/our-history/'};
const FERNET_SERVICE={title:'Fernet-Branca · Traditional service (producer example)',url:'https://us.fernetbranca.com/'};
const guides = [
  {
    id:'bourbon-rye',family:'Whiskey',categories:['Bourbon','Rye whiskey'],title:'Bourbon vs. rye',
    points:[
      ['Grain','U.S. bourbon starts with at least 51% corn; U.S. rye whisky calls for at least 51% rye. Both use new oak barrels that have been charred.',[US_WHISKY]],
      ['Straight','For either straight designation, two years of maturation are required. The basic types do not have that minimum.',[US_WHISKY]],
      ['Check the label','A high-rye bourbon is still bourbon if it meets the bourbon definition. A category alone does not establish the exact mash bill, age or taste.',[US_WHISKY]],
      ['Bottled in bond','For U.S. bonded whiskey, the same type and material class come from one distiller at one distillery in a single distilling season. It ages in contact with wood for four years or longer and is bottled at 100 proof (50% ABV). Only pure water may lower proof; permitted physical treatments such as filtration remain possible, but flavor additions are not allowed. Bonded does not mean single barrel.',[US_RESTRICTED_LABELS]],
      ['Barrel proof vs. entry proof','U.S. barrel proof or cask strength permits a bottling proof up to two proof degrees below the dump proof. Entry proof (or original proof) instead matches the proof before barrel aging to the proof at bottling. Neither term alone gives the exact bottle ABV.',[US_RESTRICTED_LABELS]],
      ['Age statement','For U.S. whiskey without neutral spirits, a single stated age refers to the youngest whiskey, not an average. Understating age is allowed if consistent with its identity standard. Storage in the bottle does not add barrel age. Age is normally optional at four years or more, subject to age-representation rules; absence of a number does not establish exact age.',[US_AGE_LABEL]],
      ['Single barrel vs. small batch','For example, Four Roses describes using one selected barrel for each single-barrel bottling, while its Small Batch combines whiskey from multiple barrels and four recipes. A recipe count is not a barrel count. Check the producer rather than assuming the size, age or strength of a batch.',[FOUR_ROSES_PROCESS,FOUR_ROSES_BATCH]],
      ['Distilled vs. bottled by','The U.S. label may identify a bottler, distiller or importer using different role statements. Bottled by identifies the bottling party; it does not by itself identify who distilled the whiskey. Look for a distillation statement or exact producer documentation.',[US_LABEL_ROLES]],
    ],sources:[US_WHISKY,US_RESTRICTED_LABELS,US_AGE_LABEL,FOUR_ROSES_PROCESS,FOUR_ROSES_BATCH,US_LABEL_ROLES],
  },
  {
    id:'american-single-malt',family:'Whiskey',categories:['American single malt'],title:'American single malt',
    points:[
      ['Grain and place','The 2025 U.S. standard specifies all-malted-barley mash, one American distillery, and U.S. maturation.'],
      ['Oak','New or previously used oak is allowed, unlike the new charred oak required for ordinary bourbon. Straight American single malt requires two years of aging.'],
      ['Older labels','The regulation provides a transition for bottles filled before January 19, 2030 under the prior applicable standards. Check the actual bottling.'],
    ],sources:[US_WHISKY],
  },
  {
    id:'scotch',family:'Whiskey',categories:['Scotch whisky'],title:'Scotch: single malt vs. blends',
    points:[
      ['Place and time','Scotch is made in Scotland and ages there in oak for at least three years.'],
      ['Single malt','Malted barley only, distilled in pot stills at one distillery. Single is about the distillery, not one barrel.'],
      ['Blends','Blended Scotch combines malt and grain Scotch whiskies; blended malt joins malts from different distilleries. Single grain and blended grain are separate categories.'],
      ['At the table','Scotch does not automatically mean smoky. Check the profile’s actual documented reference notes.'],
    ],sources:[
      {title:'UK Scotch Whisky Regulations 2009 · regulation 3',url:'https://www.legislation.gov.uk/uksi/2009/2890/regulation/3'},
      {title:'Scotch Whisky Association · categories and production',url:'https://www.scotch-whisky.org.uk/discover-scotch/enjoying-scotch/scotch-whisky-categories/'},
      {title:'Scotch Whisky Association · FAQs (peat)',url:'https://www.scotch-whisky.org.uk/discover-scotch/faqs/'}
    ],
  },
  {
    id:'irish',family:'Whiskey',categories:['Irish whiskey'],title:'Irish whiskey: pot still, malt, grain',
    points:[
      ['Pot still vs. malt','Pot still Irish whiskey uses both malted and unmalted barley; malt Irish whiskey uses malted barley alone. Both use pot stills.'],
      ['Grain and blend','Grain whiskey includes other cereals and uses column stills; blended Irish whiskey combines two or more different whiskey types.'],
      ['Maturation','Irish whiskey matures for three years or more on the island of Ireland. Triple distillation is a tradition, not a universal requirement.'],
    ],sources:[{title:'Irish Department of Agriculture · Irish Whiskey technical file, § 4.2',url:'https://assets.gov.ie/static/documents/irish-whiskey-technical-file-pdf-428kb.pdf'}],
  },
  {
    id:'agave',family:'Spirit',categories:['Tequila','Mezcal'],title:'Tequila vs. mezcal',
    points:[
      ['Agave','Tequila uses blue Weber agave; the 100% agave category uses only its sugars. Mezcal has its own protected origin and permits multiple eligible agave species.'],
      ['Tequila classes','Blanco can have under two months of oak maturation. Reposado requires at least two months; añejo at least one year; extra añejo at least three years. Gold/joven is not proof of age.'],
      ['Mezcal methods','Mezcal, Artesanal and Ancestral describe different permitted production processes, not an age hierarchy. Blanco/joven, reposado and añejo are separate maturation classes.'],
      ['At the table','Agave species, processing and maturation vary. Never assume a particular taste, smoke level or bottle from the category alone.'],
    ],sources:[
      {title:'Mexico · NOM-006-SCFI-2012, §§ 4.36, 5, 6.4',url:'https://dof.gob.mx/normasOficiales/4970/seeco11_C/seeco11_C.html'},
      {title:'Mexico · NOM-070-SCFI-2016, §§ 4.1–4.5',url:'https://sidof.segob.gob.mx/notas/docFuente/5472787'}
    ],
  },

  {
    id:'still-wine',family:'Wine',categories:['Red wine','White wine','Rose wine'],title:'Red, white and rosé: skin contact',
    points:[
      ['Red','Typically fermented with grape skins, which supply color and contribute to tannin and texture. Extraction depends on the winemaking process.'],
      ['White','Typically pressed before fermentation, separating the skins. Prolonged skin-contact white wines (sometimes called orange or amber wines) are an exception.'],
      ['Rosé','Direct pressing or shorter skin contact can create pink wine. Rules on blending red and white wine differ by place and type.'],
      ['Describe separately','Color, acidity, tannin and sweetness are different qualities. A fruity smell is not a measurement of residual sugar.'],
    ],sources:[
      {title:'OIV · 2023 wine production by colour, § 1.1',url:'https://www.oiv.int/sites/default/files/documents/OIV-FOCUS-2023_Evolution_of_the_world_wine_production_and_consumption_by_colour_7.pdf#page=6'},
      {title:'Australian Wine Research Institute · Skin contact',url:'https://www.awri.com.au/industry_support/winemaking_resources/winemaking-practices/winemaking-treatment-skin-contact/'},
      {title:'AWRI · Dynamics of wine show judging, sensory distinctions',url:'https://www.awri.com.au/wp-content/uploads/2019/11/02-AWAC-Dynamics-of-wine-show-judging.pdf#page=3'}
    ],
  },
  {
    id:'sparkling-wine',family:'Wine',categories:['Sparkling wine'],title:'Champagne and sparkling wine labels',
    points:[
      ['Origin and bubbles','Champagne is from the protected French region and gains its bubbles through a second fermentation in the bottle. Other sparkling wines can use different methods and regions.'],
      ['Brut vs. Extra Dry','For Champagne, Extra Dry has 12–17 g/L sugar, while Brut is under 12 g/L. Extra Dry is therefore not the drier designation.'],
      ['Vintage','Vintage Champagne uses the named harvest year; non-vintage (NV) wines commonly combine harvest years for a house style.'],
      ['Grape and color','Blanc de blancs uses white grapes, whereas blanc de noirs uses dark-skinned grapes. Neither term tells you the sweetness or exact tasting profile.'],
    ],sources:[
      {title:'Comité Champagne · designation',url:'https://www.champagne.fr/en/about-champagne/a-great-blended-wine/champagne-designation'},
      {title:'Comité Champagne · bottle fermentation',url:'https://www.champagne.fr/en/about-champagne/how-champagne-is-made/bottling-and-second-fermentation'},
      {title:'Comité Champagne · dosage',url:'https://www.champagne.fr/en/about-champagne/how-champagne-is-made/dosage'},
      {title:'Comité Champagne · understanding a label',url:'https://www.champagne.fr/en/enjoying-champagne/prepare-to-enjoy-champagne/understanding-a-label'},
    ],
  },
  {
    id:'beer-styles',family:'Beer',categories:['Beer'],title:'Beer styles: lager, ale and hops',
    points:[
      ['Lager vs. ale','They are traditionally associated with different yeasts and fermentation temperatures, not a simple light-versus-dark distinction.'],
      ['IPA vs. hazy IPA','American IPA guidelines emphasize pronounced hop character and bitterness. Hazy IPA often emphasizes fruit-like hop aromas with softer perceived bitterness.'],
      ['Wheat and Belgian styles','Hefeweizen can show banana- or clove-like yeast character; Belgian tripel is a distinct stronger ale style. These are style expectations, not guaranteed bottle flavors.'],
      ['Bitterness and strength','IBU (international bitterness units) is not the same as perceived bitterness, nor is it ABV. Malt, fermentation and balance influence how bitterness is experienced.'],
    ],sources:[
      {title:'Brewers Association · beer style guidelines (current 2026 edition)',url:'https://www.brewersassociation.org/edu/brewers-association-beer-style-guidelines/'},
      {title:'CraftBeer.com / Brewers Association · beer glossary',url:'https://www.craftbeer.com/beer/beer-glossary'},
      {title:'CraftBeer.com / Brewers Association · styles and bitterness ratio',url:'https://www.craftbeer.com/beer/beer-styles-guide'}
    ],
  },
  {
    id:'gin-vodka',family:'Spirit',categories:['Gin','Vodka'],title:'Gin vs. vodka',
    points:[
      ['Gin','Under U.S. rules juniper provides the defining character; other botanicals can vary. Gin can be made through different permitted methods.'],
      ['Vodka','U.S. vodka is a neutral spirit made from suitable fermentable material, not necessarily potatoes. A small permitted addition of sugar or citric acid does not establish the exact recipe.'],
      ['Different labels','The U.S. gin standard permits oak aging. Flavored vodka or a specialty spirit has a different designation. The category alone cannot identify a botanical, base material or bottle flavor.'],
    ],sources:[
      {title:'U.S. 27 CFR § 5.142 · Vodka, 2025 edition',url:'https://www.govinfo.gov/content/pkg/CFR-2025-title27-vol1/xhtml/CFR-2025-title27-vol1-sec5-142.html'},
      {title:'U.S. 27 CFR § 5.144 · Gin, 2025 edition',url:'https://www.govinfo.gov/content/pkg/CFR-2025-title27-vol1/xhtml/CFR-2025-title27-vol1-sec5-144.html'}
    ],
  },
  {
    id:'rum-styles',family:'Spirit',categories:['Rum'],title:'Rum: source, color and age',
    points:[
      ['Sugarcane','The U.S. rum standard permits fermented cane juice, syrup, molasses or other cane-derived materials. It is not limited to molasses.'],
      ['Color is not age','Clear rum can have spent time in wood. BACARDÍ describes its Superior white rum as oak-aged and charcoal-filtered; that producer reference illustrates why appearance cannot establish age.'],
      ['Spiced or flavored','Spiced rum can contain added spices and flavorings. Check the particular expression instead of assuming that color, cane origin or spice determines sweetness or strength.'],
    ],sources:[
      {title:'U.S. 27 CFR § 5.147 · Rum, 2025 edition',url:'https://www.govinfo.gov/content/pkg/CFR-2025-title27-vol1/xhtml/CFR-2025-title27-vol1-sec5-147.html'},
      {title:'BACARDÍ US · Superior production reference',url:'https://www.bacardi.com/us/en/our-rums/superior-rum/'},
      {title:'BACARDÍ US · Rum FAQ (spiced vs. gold)',url:'https://www.bacardi.com/us/en/faq/'}
    ],
  },

  {
    id:'aperitifs-liqueurs',family:'Spirit',categories:['Aperitif','Liqueur'],title:'Aperitifs, digestifs and liqueur labels',checkedAt:'2026-12-25',
    points:[
      ['Before or after a meal','An aperitif is traditionally served before a meal (Campari is one example); a digestif is traditionally served after (Fernet-Branca is one example). These describe service roles, not guaranteed strength, composition or health benefits.',[CAMPARI_APERITIVO,FERNET_SERVICE]],
      ['Cordial, liqueur and dry','Under the U.S. cordial or liqueur standard, a flavored distilled spirit contains at least 2.5% sugar by weight. The dry designation may be used below 10% sugar by weight; it does not mean sugar-free. Check the specific label or producer for actual sugar and strength.',[US_LIQUEUR]],
      ['Orange liqueurs','U.S. triple sec and curaçao designations both describe orange-flavored liqueurs. Neither name alone establishes sweetness, the base spirit or exact strength.',[US_LIQUEUR]],
      ['Amaretto','The U.S. amaretto designation describes almond flavor. A flavor designation alone does not prove an almond ingredient or establish allergen safety; verify the particular product.',[US_LIQUEUR]],
      ['Sloe gin','Under the U.S. standard, sloe gin is a cordial or liqueur characterized by the flavor of sloe berries. Treat it separately from standard gin, even when both carry the same brand.',[US_LIQUEUR]],
      ['Crème de','The U.S. crème de designation refers to the predominant flavor, such as mint or cacao. It does not by itself establish dairy ingredients or allergen safety; check the actual product.',[US_LIQUEUR]],
    ],sources:[CAMPARI_APERITIVO,FERNET_SERVICE,US_LIQUEUR],
  },
];

export const STYLE_GUIDES_CHECKED_AT='2026-12-23';
export function getStyleGuides(family,category='All'){
  return guides.filter(guide=>guide.family===family &&
    (category==='All' || guide.categories.includes(category)));
}

// Four deliberately authored cross-whiskey comparisons. These are legal
// designation summaries, not sensory, strength or venue assertions. Reuse
// only exact categories/aliases for an explicitly supported comparison.
const SCOTCH_STANDARD={title:'UK Scotch Whisky Regulations 2009 · regulation 3',url:'https://www.legislation.gov.uk/uksi/2009/2890/made'};
const IRISH_STANDARD={title:'Irish Department of Agriculture · Irish Whiskey technical file §§ 2–3',url:'https://assets.gov.ie/static/documents/irish-whiskey-technical-file-pdf-428kb.pdf'};
const US_SINGLE_MALT={title:'TTB · American single malt standard, December 19, 2024',url:'https://www.ttb.gov/public-information/featured-stories/ttb-establishes-american-single-malt-whisky-standard-identity'};
const whiskeyComparisonFacts={
  bourbon:{name:'Bourbon',brief:'United States · 51%+ corn · new charred oak. No minimum age for basic bourbon.',facts:['Distilled and aged in the United States under the U.S. designation.','At least 51% corn in the fermented grain mash.','New charred oak barrels; the basic designation has no minimum aging duration, while straight bourbon requires at least two years.'],sources:[US_WHISKY]},
  scotch:{name:'Scotch whisky',brief:'Scotland · malted barley with permitted other cereals by type · oak, at least three years.',facts:['Distilled and matured in Scotland.','Malted barley, with other whole cereal grains permitted for types other than single malt; single malt is a separate category.','Oak casks, maximum 700 liters, for at least three years.'],sources:[SCOTCH_STANDARD]},
  irish:{name:'Irish whiskey',brief:'Island of Ireland · malted cereals · wooden casks, at least three years; not limited to oak.',facts:['Distilled and matured on the island of Ireland, including Northern Ireland.','Malted cereals, with other whole cereal grains permitted; malt, pot still, grain and blends are distinct types.','Wooden casks, not limited to oak, maximum 700 liters, for at least three years.'],sources:[IRISH_STANDARD]},
  americanSingleMalt:{name:'American single malt',brief:'United States · 100% malted barley · distilled at one distillery · new or used oak.',facts:['Mash and maturation must occur in the United States; all distillation must occur at one U.S. distillery.','100% malted barley in the fermented mash.','New or used oak barrels up to 700 liters, with new oak allowed charred or uncharred; straight requires at least two years.'],sources:[US_WHISKY,US_SINGLE_MALT]},
  scotchSingleMalt:{name:'Single malt Scotch',brief:'Scotland · malted barley only · one distillery, pot still · oak, at least three years.',facts:['Distilled at one distillery in Scotland and matured in Scotland.','Malted barley only, distilled in pot stills.','Oak casks, maximum 700 liters, for at least three years.'],sources:[SCOTCH_STANDARD]}
};
const whiskeyComparisonAliases=new Map([
  ['bourbon','bourbon'],['bourbon whisky','bourbon'],['bourbon whiskey','bourbon'],['scotch','scotch'],['scotch whisky','scotch'],['scotch whiskey','scotch'],['irish whiskey','irish'],['irish whisky','irish'],['irish','irish'],['american single malt','americanSingleMalt'],['american single malt whisky','americanSingleMalt'],['american single malt whiskey','americanSingleMalt'],['single malt scotch','scotchSingleMalt'],['single malt scotch whisky','scotchSingleMalt'],['single malt scotch whiskey','scotchSingleMalt']
]);
const supportedWhiskeyComparisons=new Set(['bourbon|scotch','bourbon|irish','irish|scotch','americanSingleMalt|scotchSingleMalt']);
export const WHISKEY_COMPARISON_STUDY_PAIRS=Object.freeze([...supportedWhiskeyComparisons].flatMap(pair=>[pair,pair.split('|').reverse().join('|')]));
export function whiskeyComparisonQueryForPair(pair){
  if(!WHISKEY_COMPARISON_STUDY_PAIRS.includes(pair))return '';
  return pair.split('|').map(key=>whiskeyComparisonFacts[key].name).join(' vs ');
}
function exactCrossWhiskeyComparison(left,right){
  const canonical=word=>whiskeyComparisonAliases.get(word.replace(/^(?:a|an|the) /,'')),a=canonical(left),b=canonical(right);
  if(!a||!b||a===b||!supportedWhiskeyComparisons.has([a,b].sort().join('|')))return null;
  const l=whiskeyComparisonFacts[a],r=whiskeyComparisonFacts[b],sources=[...new Map([...l.sources,...r.sources].map(source=>[source.url,source])).values()];
  return {id:'whiskey-comparison:'+a+'|'+b,family:'Whiskey',title:l.name+' vs. '+r.name,checkedAt:'2026-12-30',comparison:{labels:[l.name,r.name],briefs:[l.brief,r.brief],rows:['Production location','Grain and production','Maturation'].map((label,i)=>({label,values:[l.facts[i],r.facts[i]]}))},points:[],sources};
}
// Exact education requests use the authored guides or one specifically
// researched cross-whiskey comparison. Never infer a partial or arbitrary pair.
export function exactStyleGuideQuestion(query){
  const text=normalizeText(query),aliases={rye:'rye whiskey',scotch:'scotch whisky',rose:'rose wine'};
  const byCategory=word=>{
    const name=word.replace(/^(?:a|an|the) /,'');
    const category=Object.hasOwn(aliases,name)?aliases[name]:name;
    const found=guides.filter(guide=>guide.categories.some(value=>normalizeText(value)===category));
    return found.length===1?found[0]:null;
  };
  const comparison=/^(?:what is the difference between|whats the difference between|difference between|compare) (.+) (?:and|with|vs|versus) (.+)$/.exec(text)||/^(.+) (?:vs|versus) (.+)$/.exec(text);
  if(comparison){const left=byCategory(comparison[1]),right=byCategory(comparison[2]);return left&&right&&left.id===right.id?left:exactCrossWhiskeyComparison(comparison[1],comparison[2]);}
  const named=/^what is (.+)$/.exec(text)?.[1];return named?byCategory(named):null;
}

// Project a tiny exact recall round from an authored pair. Ordinary style
// cards, their identifiers and their source material are unchanged.
export function getWhiskeyComparisonStudyCards(query){
  const guide=exactStyleGuideQuestion(query),comparison=guide?.comparison;
  if(!comparison)return [];
  const prompts=['Where must each designation be produced?','What grain and production distinctions separate them?','What maturation and cask rules distinguish them?'];
  const keys=['location','grain','maturation'];
  return comparison.rows.map((row,i)=>({id:guide.id+':'+keys[i],title:guide.title,label:row.label,
    question:comparison.labels.join(' and ')+' — '+prompts[i],
    answer:row.values.map((value,index)=>comparison.labels[index]+': '+value).join('\n'),comparisonLabels:[...comparison.labels],comparisonValues:[...row.values],sources:guide.sources.map(source=>({...source})),checkedAt:guide.checkedAt}));
}

// Authored recall prompts correspond one-to-one with the guide points above.
// Keep the answer and evidence in the original guide, avoiding a second copy.
const questions = {
  'bourbon-rye':[
    'What grain minimum distinguishes U.S. bourbon from U.S. rye, and what oak do they share?',
    'What aging rule distinguishes straight bourbon or straight rye from the basic designations?',
    'Does high-rye bourbon automatically become rye whisky? What should you verify?',
    'What production, maturation and bottling-proof requirements apply to U.S. bottled-in-bond whiskey?',
    'How do the U.S. barrel-proof and entry-proof statements differ?',
    'What does a U.S. whiskey age statement refer to, and does bottle storage add age?',
    'How does the Four Roses single-barrel example differ from its Small Batch? Does four recipes mean four barrels?',
    'Does a bottled-by statement identify the distiller? What should you check?'
  ],
  'american-single-malt':[
    'What grain and distillery requirements define American single malt under the 2025 U.S. standard?',
    'What oak is allowed for American single malt, and what does straight mean?',
    'Why should you check when an older American single malt bottling was filled?'
  ],
  scotch:[
    'Where is Scotch made and how long must it mature?',
    'What does single malt Scotch mean? Does single mean one barrel?',
    'How do blended Scotch and blended malt differ?',
    'Does a Scotch label automatically imply smoky flavor?'
  ],
  irish:[
    'What is the grain distinction between Irish pot still and Irish malt whiskey?',
    'How do grain Irish whiskey and blended Irish whiskey differ?',
    'What is the required maturation time, and is all Irish whiskey triple distilled?'
  ],
  agave:[
    'How do tequila and mezcal differ in permitted agave?',
    'What distinguishes blanco, reposado, añejo and extra añejo? Does gold guarantee age?',
    'What do Mezcal Artesanal and Ancestral describe?',
    'Can you infer the exact smoke level of an agave spirit from its category?'
  ],
  'still-wine':[
    'How does typical red winemaking extract color and tannin?',
    'How is white wine typically made and what is the skin-contact exception?',
    'How can rosé wine obtain its pink color?',
    'Does a wine’s fruit aroma establish its residual sugar?'
  ],
  'sparkling-wine':[
    'What distinguishes Champagne from sparkling wine generally, and where does its second fermentation take place?',
    'For Champagne, which classification is drier: Brut or Extra Dry?',
    'What is the difference between vintage and non-vintage Champagne?',
    'What grape colors do blanc de blancs and blanc de noirs describe?'
  ],
  'beer-styles':[
    'What traditionally distinguishes lager and ale fermentation?',
    'How do American IPA and hazy IPA style expectations differ?',
    'What character can hefeweizen yeast produce, and what is a Belgian tripel?',
    'Does a beer’s IBU tell you exactly how bitter it tastes or its ABV?'
  ],
  'gin-vodka':[
    'What botanical gives gin its defining character under U.S. rules?',
    'Does vodka have to be made from potatoes under U.S. rules?',
    'Can gin age in oak, and what does a flavored vodka designation tell you?'
  ],
  'aperitifs-liqueurs':[
    'When are aperitifs and digestifs traditionally served, and what does the distinction not establish?',
    'What sugar threshold applies to U.S. cordials or liqueurs, and does dry mean sugar-free?',
    'What flavor do U.S. triple sec and curaçao designations share?',
    'What does amaretto describe, and can the name establish allergen safety?',
    'What distinguishes sloe gin from standard gin under the U.S. labeling rules?',
    'What does crème de describe, and does it establish dairy ingredients?'
  ],
  'rum-styles':[
    'Which sugarcane-derived materials can be used for rum under U.S. rules?',
    'Does clear rum necessarily mean unaged rum?',
    'What is a spiced rum, and why should you check its specific expression?'
  ]
};
export function getStyleStudyCards(family,category='All'){
  return getStyleGuides(family,category).flatMap(guide=>guide.points.map(([label,answer,pointSources],index)=>({
    id:guide.id+':'+index,title:guide.title,label,answer,
    question:questions[guide.id]?.[index],sources:pointSources || guide.sources,...(guide.checkedAt?{checkedAt:guide.checkedAt}:{})
  })).filter(card=>card.question));
}


// Match only terms explicitly present in a U.S. bourbon/rye library name.
// This offers education, not a finding about the corresponding actual bottle.
export function getWhiskeyLabelTerms(entry){
  if(entry?.family!=='Whiskey' || !['Bourbon','Rye whiskey'].includes(entry.category)) return [];
  const name=String(entry.name || '').toLowerCase().replace(/[^a-z0-9]+/g,' ');
  const matches={
    'Bottled in bond':/\b(?:bottled in bond|bonded)\b/.test(name),
    'Barrel proof vs. entry proof':/\b(?:barrel proof|cask strength|entry proof|original proof)\b/.test(name),
    'Age statement':/\b\d+\s*(?:years?|yr)\b(?!\s+anniversary)/.test(name),
    'Single barrel vs. small batch':/\b(?:single barrel|small batch)\b/.test(name),
  };
  return getStyleStudyCards(entry.family,entry.category).filter(card=>matches[card.label]===true);
}
