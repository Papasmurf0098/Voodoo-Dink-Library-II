// Page numbers refer to the user-supplied 30-page training PDF, not the online menu.
// Preserve exact recipe versions and legacy profile IDs. Never substitute a similar drink.
export const BUILD_SHEET_SOURCE = '25 Update lates 9-18.pdf';
const pages = [
  ['espresso-old-fashioned', 2, 'Espresso Old Fashioned (Carajillo)'],
  ['verdita', 3, 'Verdita'],
  ['blanche-devereaux-vol-3', 4, 'Blanche Devereaux (vol3)'],
  ['bourbon-peach-tea', 5, 'Bourbon Peach Tea'],
  ['gris-gris-rita', 6, 'Gris Gris Margarita'],
  ['jameoretto-sour', 7, 'Jameo-retto Sour'],
  ['black-magic-lemonade', 8, 'Black Magic Lemonade'],
  ['saint-vallencourt', 9, 'Saint Vallencourt'],
  ['the-mixtress', 10, 'The Mistress'],
  ['snake-oil-saloon', 11, 'Snake Oil Salesman'],
  ['lavender-love', 12, 'Lavender Love Spell'],
  ['turbo-lover-espresso-martini', 13, 'Turbo Lover (Espresso Martini)'],
  ['voodoo-smoked-old-fashioned', 14, 'Smoked Old Fashioned'],
  ['fortunate-son', 15, 'Fortunate Son'],
  ['frozen-bourbon-milk-punch', 16, 'Frozen Bourbon Milk Punch'],
  ['frozen-hurricane', 17, 'Frozen Hurricane'],
  ['shakeys-cajun-bloody-mary', 21, 'Shakey’s Cajun Bloody Mary'],
  ['breakfast-old-fashioned', 22, 'Breakfast Old Fashioned'],
  ['the-big-lebowski', 23, 'The Big Lebowski'],
  ['hooo-lawd', 24, 'Hooo Lawd'],
  ['grasshopper', 25, 'Grasshopper'],
  ['pimp-chalice', 27, 'Pimp Chalice'],
  ['voodoo-child', 28, 'Voodoo Child'],
  ['blanche-devereaux-vol-2', 29, 'Blanche Devereaux (vol2)'],
  ['depeache-mode', 30, 'DePeache Mode'],
];
const notes = {
  'verdita': 'The source prints “.25 voz Cocchi Americano”; confirm the unit. The two tape-coded pours are listed separately from ingredients.',
  'voodoo-child': 'The source prints “0.25 Macallan 12” without a unit. Confirm the measure, batch and current ingredients before preparation.',
  'blanche-devereaux-vol-2': 'Historical Vol. 2 recipe, not Vol. 3. The source build line has compressed punctuation and differs from the ingredient list; confirm the house batch.',
  'the-big-lebowski': 'The training sheet specifies whipped cream; the menu-based profile lists coconut cream. Confirm the current house recipe.',
  'breakfast-old-fashioned': 'The training sheet specifies a brown sugar cube; the menu-based profile lists maple. Confirm the current house recipe.',
  'frozen-bourbon-milk-punch': 'The source gives machine service and garnish, but no batch quantities.',
  'frozen-hurricane': 'The source gives machine service and garnish, but no batch quantities or Hurricane Mix recipe.',
  'blanche-devereaux-vol-3': 'Vol. 3 only. The batched pour and ingredient measures differ; confirm the house batch.',
  'turbo-lover-espresso-martini': 'The source omits the unit for “0.5 Borghetti”; confirm the measure before preparing.',
  'voodoo-smoked-old-fashioned': 'The source lists a 4 oz batch pour separately from the ingredient measures; batch dilution is not specified.',
};
// Transcription of the original training page, with layout/line-break normalization only.
// Do not recompute batch pours from ingredient amounts or silently fix missing units.
const textReferences = {
  "espresso-old-fashioned": {
    kind: "Infused Cocktail",
    ingredients: ["1 oz Pierre Ferrand Cognac", "1 oz Old Forester Rye", ".25 oz Licor 43", ".5 oz Hoodoo Chicory Liqueur", "1 Pull Espresso", "5 Drops Saline Solution", "3 Drops Regans Orange Bitters", ".25 oz Lady Creme Tea Syrup"],
    ice: ["Voodoo Brick shake strain"],
    presentation: ["Double Old Fashioned", "Fat Mustache Orange Curl"],
    build: ["3 oz Espresso O.F (Black Tape), 1 Espresso Pull"],
  },
  "verdita": {
    kind: "Infused Cocktail",
    ingredients: ["1.5 oz Breckenridge Gin", ".25 oz Chareau Aloe Liqueur", ".25 oz Carpano Bianco Vermouth", ".25 voz Cocchi Americano", ".5 oz Lime Juice", "1 oz Pear Verdita", ".25 oz Lady Creme Syrup"],
    ice: ["N/A shake and strain"],
    presentation: ["Witch Goblet", "Herb Rim", "4 Skewered Pear Cubes"],
    build: ["2.25oz Verdita Booze Green Tape, 1.25 oz Lady Verdita Green/ White Tape"],
  },
  "blanche-devereaux-vol-3": {
    kind: "Infused Cocktail",
    ingredients: ["1.5 oz Corazon Reposado", ".5 oz Luxardo Amaretto", ".5 oz Lime Juice", "1 oz Grapefruit Juice", ".5 oz Orgeat", "9 Dashes B.D Bitters (Ango,Blk Walnut, Cherry)"],
    ice: ["N/A shake and strain"],
    presentation: ["Lime Swathe + Smoked Cinnamon Glass"],
    build: ["1.75 oz Blanche Vol. 3 (Orange Tape), .5 oz Lime, 1 oz GF, .5 oz Orgeat"],
  },
  "bourbon-peach-tea": {
    kind: "Infused Cocktail",
    ingredients: ["2 oz Peach Infused Benchmark", ".5 oz Bourbon Peach Oleo", ".5 oz Peach Tea Syrup", ".75 oz Tea Cordial", "5 Drops Orchard Solution", "3 Drops Saline Solution", "2 oz Brewed Tea Blend"],
    ice: ["1x1 regular Dirty Dump"],
    presentation: ["Cutie Glass"],
    build: ["3.75 oz Bourbon Peach Booze (Brown Tape), 2 oz Brewed Tea Blend"],
  },
  "gris-gris-rita": {
    kind: "Infused Cocktail",
    ingredients: ["1.75 oz Corazon Blanco", ".5 oz Munyons Paw Paw", ".75 oz Pepper & Pineapple Cordial", ".5 oz Roasted Bell Pepper Oleo", ".5 oz Lime Juice"],
    ice: ["1x1 shake and Dirty Dump"],
    presentation: ["½ Gris Gris Rim", "X Yellow Bell Pepper"],
    build: ["3.5 oz Gris Booze (Yellow Tape), .5 oz Lime Juice"],
  },
  "jameoretto-sour": {
    kind: "Infused Cocktail",
    ingredients: ["2 oz Jameson", ".25 oz Luxardo Amaretto", ".5 oz Munyons Paw Paw", ".5 oz Citrus Sherbet (Yellow/Orange Tape)", ".5 oz Lemon Juice", "1 Sprig Thyme"],
    ice: ["1x1 Wet Shake & Strain over Fresh 1x1"],
    presentation: ["Double Old Fashioned", "Lemon Swathe, Smoked Thyme"],
    build: ["Full Build"],
  },
  "black-magic-lemonade": {
    kind: "Infused Cocktail",
    ingredients: ["6 Blackberries (Muddled)", "0.75 oz Lemon Juice", "0.75 oz Rosemary Syrup", "1.5 oz Benchmark Bourbon"],
    ice: ["Pellet"],
    presentation: ["Chalice & Bent Straw", "Torched Rosemary through lemon wheel"],
    build: ["3.25 oz BML Infusion", "Whip Shake, Dirty Dump, Top with Pellet Ice"],
  },
  "saint-vallencourt": {
    kind: "Batched Cocktail",
    ingredients: ["1.00 oz Strawberry Puree", "0.75 oz Lemon Juice", "0.50 oz Honey Syrup", "5 Muddled Basil Leaves", "2 oz Tito’s"],
    ice: ["Pellet"],
    presentation: ["Candle Reviver glass & Long Metal Straw", "Lemon wheel in Glass"],
    build: ["4.25 oz Saint Vallencourt Batch", "Whip Shake, Dirty Dump, Top with Pellet Ice"],
  },
  "the-mixtress": {
    kind: "Batched Cocktail",
    ingredients: ["1.5 oz Brugal 1888 Hibiscus infused", "0.50 oz Chinola", "0.75 oz Lime Juice", "0.50 oz Honey", "0.25 oz Li Hing Mua"],
    ice: ["Pellet"],
    presentation: ["Elvira Glass & Long Metal Straw", "Mint + Powdered Sugar"],
    build: ["4.5 oz Mistress Batch", "Whip Shake, Dirty Dump, Top with Pellet Ice"],
  },
  "snake-oil-saloon": {
    kind: "Batched Cocktail",
    ingredients: ["0.25 oz Agave Nectar", "0.75 oz Jalapeño Syrup (no seeds)", "0.50 oz Lime Juice", "0.50 oz Ancho Reyes Verde", "1.0 oz Corazon Blanco"],
    ice: ["Pellet"],
    presentation: ["Collins & Metal Straw", "Mint Sprig", "Fresno Slice", "Tajin Sprinkle & Metal Straw"],
    build: ["1 oz Snake Juice/ 2 oz Snake Batch/ .5 oz lime", "Whip Shake, Dirty Dump, Top with Pellet Ice"],
  },
  "lavender-love": {
    kind: "",
    ingredients: ["0.75 oz Lavender Syrup", "0.75 oz Lemon Juice", "1.50 oz Empress Gin", "2 oz Champagne BTG"],
    ice: ["N/A"],
    presentation: ["Coupe", "Love Powder"],
    build: ["Shake, Strain, Top up w/ BTG Champagne", "DO NOT OVERFILL OR SPILL OVER"],
  },
  "turbo-lover-espresso-martini": {
    kind: "",
    ingredients: ["0.5 Borghetti", "1.5 oz Ketel One Vodka", "0.5 oz Chai Syrup", "0.5 oz Creme de Cacao (Tempus F)", "1 Single Shot Espresso (made to order)"],
    ice: ["N/A"],
    presentation: ["Coupe", "3 some hearts Turbo Bitters (chocolate bitters and Ango) and Baby Beignet"],
    build: ["Hard Shake, Strain, Garnish"],
  },
  "voodoo-smoked-old-fashioned": {
    kind: "Batched Cocktail",
    ingredients: ["5 Dashes Voodoo Bitters", "0.50 oz Cinn/ Vanilla Demerara", "2.25 oz Old Forester"],
    ice: ["Large Cube (Stamped)"],
    presentation: ["Double Old Fashioned", "Orange Peel", "Smoke Skull"],
    build: ["4 oz Old Fashioned Batch"],
  },
  "fortunate-son": {
    kind: "",
    ingredients: ["0.75 oz Lemon Juice", "0.75 oz Almond Orgeat", "2 oz Redemption Bourbon"],
    ice: ["Large Cube (Stamped)"],
    presentation: ["Double Old Fashioned", "Orange Peel", "2 Dashes Angostura Bitters"],
    build: ["Wet Shake, Strain, Angostura Float"],
  },
  "frozen-bourbon-milk-punch": {
    kind: "Batched Cocktail",
    ingredients: ["Redemption Bourbon", "Liquor 43", "Milk, Sugar, Vanilla Bean Paste"],
    ice: ["N/A"],
    presentation: ["Milk Glass", "Nutmeg Powder"],
    build: ["Pour from Machine & Garnish"],
  },
  "frozen-hurricane": {
    kind: "Batched Cocktail",
    ingredients: ["Papa’s Pilar Blonde", "Hurricane Mix"],
    ice: ["N/A"],
    presentation: ["Hurricane Glass", "Monkey", "Orange Wheel", "Umbrella straw"],
    build: ["Pour from Machine & Garnish"],
  },
  "shakeys-cajun-bloody-mary": {
    kind: "Batched Cocktail",
    ingredients: ["2 oz Grey Goose", "Top with Charleston Bloody Mary Mix"],
    ice: ["Regular Rocks"],
    presentation: ["Hurricane Glass", "Thick Bacon, Andouille, Green Olive, Lemon Wedge, Lime Wedge, Grilled Shrimp, Celery Stick", "Tajin Rim"],
    build: ["Build in Glass Over Ice"],
  },
  "breakfast-old-fashioned": {
    kind: "",
    ingredients: ["1 Brown Sugar Cube", "2 Dashes Angostura Bitters", "2 Dashes Orange Bitters", "0.5 oz Amaro Nonino", "1.5 oz Bacon Infused Redemption Bourbon"],
    ice: ["Large Cube (Stamped)"],
    presentation: ["Double Old Fashioned", "Thick Bacon", "Expressed Orange Peel"],
    build: ["Add Sugar Cube to Glass. Douse with Bitters, Add Amaro, Muddle Together. Add Stamped Ice, Spirit, and stir until properly chilled"],
  },
  "the-big-lebowski": {
    kind: "",
    ingredients: ["1.5 oz Svedka", "1.5 oz Borghetti", "1 oz Whipped Cream"],
    ice: ["N/A"],
    presentation: ["Powdered Nutmeg"],
    build: ["Stirred, Strained with Cream Layered on Top Using Bar Spoon"],
  },
  "hooo-lawd": {
    kind: "",
    ingredients: ["1 oz Fernet Branca", "1 oz Fernet Menta", "1 oz Borghetti", "1 oz Whipped Cream"],
    ice: ["N/A"],
    presentation: ["Nick and Nora", "3 Coffee Beans"],
    build: ["Stirred, Strained with Cream Layered on Top Using Bar Spoon"],
  },
  "grasshopper": {
    kind: "",
    ingredients: ["1.5 oz Tempus Fugit Crème de Cacao", "1.5 oz Tempus Fugit Crème de Menthe", "1.5 oz Whipped Cream"],
    ice: ["N/A"],
    presentation: ["Nick and Nora", "Mint Leaf"],
    build: ["Stirred, Strained with Cream Layered on Top Using Bar Spoon"],
  },
  "pimp-chalice": {
    kind: "Batched Cocktail",
    ingredients: ["0.75 oz Grey Whale Gin", "0.50 oz Grey Goose", "0.50 oz Chartreuse", "2.0 oz Green Apple Juice", "0.50 oz Yuzu Juice", "0.50 oz Honey", "1 Egg White", "2 Dashes Pimp Bitters"],
    ice: ["N/A"],
    presentation: ["Pimp Chalice", "$100 Bill", "Pimp Bitters Art"],
    build: ["3 oz Pimp Juice/ 1.75oz Pimp Batch/ 1 Egg White", "Dry Shake, Wet Shake, Strain"],
  },
  "voodoo-child": {
    kind: "Batched Cocktail",
    ingredients: ["0.75 oz Yuzu Juice", "1 oz Pomegranate Juice", "0.50 oz Cinnamon Demerara", "0.25 oz Blood Orange Puree", "1.75 oz Bulleit Bourbon", "0.25 Macallan 12", "1 Egg White", "1 Pill Activated Charcoal"],
    ice: ["N/A"],
    presentation: ["Coupe", "Edible Pastry Paper"],
    build: ["4.5 oz Voodoo Child Batch/1 Egg White/ 1 Charcoal Pill", "Dry Shake, Wet Shake, Strain"],
  },
  "blanche-devereaux-vol-2": {
    kind: "Infused Cocktail",
    ingredients: ["2.0oz Corazon Reposado", "0.50oz St Germain", "0.25 oz Lemon Juice", "0.25oz Cinnamon Vanilla Demerara"],
    ice: ["N/A"],
    presentation: ["Nick and Nora", "Grapefruit ¼ Wheel", "Shaken with 1x1"],
    build: ["2.75 oz BD 1 oz Grapefruit juice.25 oz Lemon", "Wet Shake, NOT Strained"],
  },
  "depeache-mode": {
    kind: "Infused Cocktail",
    ingredients: ["1.5 oz tea infusion", "1.25 oz Horse Soldier", ".50 oz Peach Puree", "0.25 oz Pineapple Juice", ".15 oz lemon Juice"],
    ice: ["Dirty Dump"],
    presentation: ["Water Glass & Bent Straw", "Lemon Wheel, Pineapple Frond"],
    build: ["4.5 oz DePeache Mode Batch", "Wet Shake (1”x1”), Dirty Dump"],
  },
};
export const COCKTAIL_BUILD_SHEETS = Object.fromEntries(pages.map(([id, page, title]) => [id, {
  page, title, href: `./assets/build-sheets/${id}.pdf`, note: notes[id] || '', text: textReferences[id],
}]));

export function getBuildSheet(entry) {
  return entry.family === 'Cocktail' ? COCKTAIL_BUILD_SHEETS[entry.id] || null : null;
}

// Focused service contrasts, rechecked against the venue menu and the exact
// supplied training pages. Select the existing transcription lines by field
// and index rather than copying a second recipe. Specificity is not conflict.
const recipeContrasts = {
  'the-big-lebowski':{
    kind:'difference', menu:'Coconut cream is the cream named on the menu.',
    refs:[['ingredients',2],['presentation',0]],
    confirm:'Confirm which cream is actually served; neither the menu nor this training reference establishes allergen absence.',
  },
  'breakfast-old-fashioned':{
    kind:'difference', menu:'Maple syrup and double-smoked bacon; the bourbon is described as bacon-infused, without a brand.',
    refs:[['ingredients',0],['ingredients',4],['presentation',1],['presentation',2]],
    confirm:'Confirm the sweetener, bourbon and garnish preparation before describing or preparing the current version.',
  },
  'saint-vallencourt':{
    kind:'specificity', menu:'Orange blossom honey is specified.',
    refs:[['ingredients',2]],
    confirm:'Confirm the honey syrup variety. The listed liquid measures add to the 4.25 oz batch listing, but dilution and the finished profile remain unverified.',
  },
  'snake-oil-saloon':{
    kind:'specificity', menu:'Ancho Reyes (expression not named) and jalapeño elixir.',
    refs:[['ingredients',3],['ingredients',1]],
    confirm:'Confirm the liqueur expression and batch; the recorded juice and batch measures cannot be reconciled from this sheet alone. No measured heat level.',
  },
  'gris-gris-rita':{
    kind:'specificity', menu:'Tony Chachere’s seasoning is named with the roasted bell pepper ingredients.',
    refs:[['presentation',0],['presentation',1]],
    confirm:'Confirm the rim recipe and actual heat. The sheet does not name the seasoning formula, and bell pepper alone does not establish chile heat.',
  },
  'blanche-devereaux-vol-3':{
    kind:'menu-warning', menu:'The menu explicitly prints “Nut Allergy” for Vol. 3 and names amaretto and orgeat.',
    refs:[['ingredients',1],['ingredients',4],['ingredients',5]],
    confirm:'Confirm the allergy concern with the venue; the references are not an allergen or cross-contact assessment. Do not substitute Vol. 2. The grouped batch pour and separately listed measures differ; confirm the house batch.',
  },
};

export function getRecipeContrast(entry) {
  if (entry?.family !== 'Cocktail' || entry.menu?.status !== 'listed') return null;
  const record = recipeContrasts[entry.id];
  const sheet = getBuildSheet(entry);
  if (!record || !sheet?.text) return null;
  const training=record.refs.map(([field,index])=>({field,line:sheet.text[field]?.[index]}));
  if (training.some(row=>!row.line)) return null;
  return {kind:record.kind,menu:record.menu,training,confirm:record.confirm,
    page:sheet.page,href:sheet.href,menuUrl:'https://voodoobayou.com/menu/',checkedAt:'2026-12-23'};
}

// These are supplementary product references tied to exact recorded recipe
// lines. They are not independent menu entries, tasting notes for the mixed
// cocktail, or additions to the reviewed catalog/availability counts.
const supplementalProducts = {
  'benchmark-bourbon-reference':{
    name:'Benchmark Bourbon',kind:'Kentucky straight bourbon family · expression unconfirmed',
    notes:'Old No. 8 reference only: dry tobacco, leather, oak and dried cherry on the palate, with caramel and stone fruit on the nose. The producer identifies this as its original 80-proof expression and lists several other bottlings.',
    sourceUrl:'https://www.buffalotracedistillery.com/our-brands/benchmark/benchmark-old-no-8-brand/',sourceLabel:'Producer Old No. 8 reference',
    additionalSource:'https://www.buffalotracedistillery.com/brands/benchmark/',
    menuContext:'The retrieved menu and original sheets name Benchmark for Black Magic Lemonade and peach-infused Benchmark for Bourbon Peach Tea. The expression and house infusion are not confirmed; the reference is not a tasting of the infused bourbon.',
    checkedAt:'2026-12-25',referenceOnly:true,
  },
  'chinola-reference':{
    name:'Chinola',kind:'Dominican fruit liqueur family · variant unconfirmed',
    notes:'Original Passion Fruit reference only: the cofounder describes a tart, sour fruit impression. The maker separately lists mango, pineapple and guava liqueurs.',
    sourceUrl:'https://chinola.com/chinola-chat-meet-ceo-cofounder-andrew-merinoff/',sourceLabel:'Producer interview (October 16, 2024)',
    additionalSource:'https://chinola.com/',
    menuContext:'The Mixtress menu and original training line name Chinola without a fruit variant. The original passion fruit example is not confirmation of the venue product.',
    checkedAt:'2026-12-25',referenceOnly:true,
  },
  'ferrand-cognac-reference':{
    name:'Pierre Ferrand Cognac',kind:'Cognac family · expression unconfirmed',
    notes:'1840 Original Formula reference only: ripe grape, spice and honey impressions from the producer; the description does not specify separate tasting stages. Other Ferrand cognac expressions are distinct.',
    sourceUrl:'https://ferrandcognac.com/en/collection/1840/',sourceLabel:'Producer 1840 collection reference',
    menuContext:'The Espresso Old Fashioned menu and original sheet name Pierre Ferrand Cognac but do not specify an expression. The 1840 example is not confirmation of the venue bottle.',
    checkedAt:'2026-12-25',referenceOnly:true,
  },
  'charleston-fresh-veggie':{
    name:'Charleston Fresh & Veggie Bloody Mary Mix',kind:'Vegetable-based cocktail mixer',
    notes:'Tomato, vegetable base, cider vinegar, herbs and ground peppercorn are listed by the maker. The producer label page lists fish (anchovies); this is a reference ingredient list, not venue allergen clearance. Confirm the actual label and recipe.',
    sourceUrl:'https://www.charlestonmix.com/ingredients',sourceLabel:'Producer ingredient/label reference',
    menuContext:'The retrieved menu explicitly names Fresh & Veggie for Shakey’s Cajun Bloody Mary. The original sheet only says Charleston Bloody Mary Mix; it does not confirm the specific variant.',
  },
  'irvines-vodka':{
    name:'Irvine’s Vodka',kind:'Corn-distilled vodka',
    notes:'The producer describes a neutral aroma and gently sweet finish from American-grown corn. This is a producer reference, not verification of the venue bottle.',
    sourceUrl:'https://www.irvinespirits.com/spirits',sourceLabel:'Producer reference',
    additionalSource:'https://boardroomspirits.com/product/irvines-vodka/',
    menuContext:'The retrieved menu names Irvine Vodka in Endless Bloody Mary; no original training sheet is mapped to this drink.',
  },
  'zing-zang-bloody-mary':{
    name:'Zing Zang Bloody Mary Mix',kind:'Tomato and vegetable cocktail mixer',
    notes:'The standard reference mix lists tomato, vegetable juices, Worcestershire-style seasoning and pepper. The producer lists packaging-specific formulations; this is not verification of the venue package or an allergen assessment.',
    sourceUrl:'https://zingzang.com/products/bloody-mary-mix/',sourceLabel:'Producer ingredient reference',
    menuContext:'The retrieved menu names Zing Zang Bloody Mary Mix for Endless Bloody Mary. The standard product is a reference; the menu does not confirm the exact packaging or variant.',
  },
  'corazon-reposado':{
    name:'Corazón Reposado Tequila',kind:'Reposado tequila',
    notes:'Earthy palate, rounded with gentle vanilla, almond and fresh herb notes; thyme, grass and agave on the nose. This is the standard Single Estate reference aged 6–8 months in American oak, not a confirmed venue bottle or private barrel.',
    sourceUrl:'https://www.tequilacorazon.com/single-estate-tequila',sourceLabel:'Producer Single Estate reference',
    menuContext:'Retrieved menu names Corazon Reposado for Blanche Devereaux Vol. 3 (December 24); historical Vol. 2 is a separate original training recipe, not a current menu claim.',
  },
  'brugal-1888':{
    name:'Brugal 1888',kind:'Double-aged Dominican rum',
    notes:'Rounded palate with toffee, vanilla, peach, cocoa and clove; dried fruit and cinnamon on the nose. This describes the uninfused reference rum.',
    sourceUrl:'https://www.brugal-rum.com/sites/g/files/jrulke206/files/2020-11/Brugal%201888_The%20Wonder%20of%20Home%20Bartending_Cocktail%20Book_0.pdf#page=4',
    sourceLabel:'Producer tasting guide (2020, p. 4)',
  },
  'bulleit-bourbon':{
    name:'Bulleit Bourbon',kind:'Kentucky straight bourbon',
    notes:'Maple, oak, nutmeg and a little toffee on the palate; woody, smoky aromas with spice.',
    sourceUrl:'https://www.bulleit.com/whiskeys/bulleit-bourbon',sourceLabel:'Producer reference',
  },
  'papas-pilar-blonde':{
    name:"Papa’s Pilar Blonde Rum",kind:'Blended blonde rum',
    notes:'The producer describes a creamy texture, with citrus, almond, apricot and butterscotch on the nose. The standard expression is a reference, not verification of a venue barrel.',
    sourceUrl:'https://www.papaspilar.com/pages/papas-rum',
    sourceLabel:'Producer rum guide',additionalSource:'https://www.papaspilar.com/products/papas-pilar-blonde-rum',
  },
  'caffe-borghetti':{
    name:'Caffè Borghetti',kind:'Espresso coffee liqueur',
    notes:'Sweet, soft palate with an espresso finish; intense coffee aroma. Made with Arabica and Robusta coffee.',
    sourceUrl:'https://www.brancadistillerie.com/en/product/caffe-borghetti-2/',sourceLabel:'Producer reference',
  },
  'tempus-fugit-cacao':{
    name:'Tempus Fugit Crème de Cacao',kind:'Cacao liqueur',
    notes:'Sweet, rich chocolate character with buttery cocoa at entry and powdered cocoa and vanilla on the nose.',
    sourceUrl:'https://www.tempusfugitspirits.com/products/creme-de-cacao/',sourceLabel:'Producer-published tasting notes',
  },
  'tempus-fugit-menthe':{
    name:'Tempus Fugit Crème de Menthe Glaciale',kind:'Mint liqueur',
    notes:'Sweet and viscous, with an intense mint palate and fresh, herbal peppermint aroma.',
    sourceUrl:'https://www.tempusfugitspirits.com/products/creme-de-menthe-glaciale/',sourceLabel:'Producer-published tasting notes',
  },
  'chareau-aloe':{
    name:'Chareau Aloe Liqueur',kind:'Aloe and botanical liqueur',
    notes:'Ingredient reference: aloe, cucumber, lemon peel, muskmelon and spearmint, with eau de vie, sugar and water. The maker describes it as light and refreshing.',
    sourceUrl:'https://chareau.us/products/chareau',sourceLabel:'Producer ingredients (not a staged tasting)',
  },
  'carpano-bianco':{
    name:'Carpano Bianco',kind:'White vermouth',
    notes:'Soft, velvety entry with wine-like character and mineral tones; fresh citrus, tropical fruit, cocoa and almond in the bouquet.',
    sourceUrl:'https://carpano.com/en/prodotto/carpano-bianco-2/',sourceLabel:'Producer reference',
  },
  'hoodoo-chicory':{
    name:'Hoodoo Chicory Liqueur',kind:'Chicory liqueur',
    notes:'Roasty walnut, dark chicory and espresso notes; sweet, rounded, medium-to-full body.',
    sourceUrl:'https://catheaddistillery.com/shop-spirits/hoodoo-chicory-liqueur/',sourceLabel:'Producer reference',
  },
  'breckenridge-gin':{
    name:'Breckenridge Gin',kind:'American-style gin',
    notes:'Juniper leads, with lively citrus, gentle spice and floral aromas.',
    sourceUrl:'https://www.breckenridgedistillery.com/spirits/breckenridge-gin/',sourceLabel:'Producer reference',
  },
  'cocchi-americano':{
    name:'Cocchi Americano (white)',kind:'Aromatized aperitif wine',
    notes:'Bitter and aromatic white wine; the producer lists gentian, wormwood, cinchona bark, bitter orange peel and elderflower among the botanicals. This is the standard Americano, not Cocchi Rosa.',
    sourceUrl:'https://www.cocchi.it/en/wines/americano/',sourceLabel:'Producer ingredients and style',
  },
  'munyons-paw-paw':{
    name:'Munyon’s Paw-Paw',kind:'Florida aperitif liqueur',
    notes:'A blind review describes grapefruit peel and pith with touches of peach and vanilla, lingering bitterness and a floral finish. The producer identifies paw-paw here as papaya, not the unrelated northern pawpaw.',
    sourceUrl:'https://www.wineenthusiast.com/buying-guide/munyons-paw-paw-liqueur/',sourceLabel:'Independent blind review (May 2025)',
    additionalSource:'https://munyonspawpaw.com/our-recipe/',
  },
  'brancamenta':{
    name:'Brancamenta',kind:'Mint-accented herbal bitter liqueur',
    notes:'A refreshing bitter herbal character with peppermint and spice; the maker identifies Piedmont peppermint oil among its ingredients. Distinct from Fernet-Branca.',
    sourceUrl:'https://www.brancadistillerie.com/en/product/brancamenta-en/',sourceLabel:'Producer reference',
    menuContext:'Retrieved menu lists Fernet-Menta under Aperitifs (December 24). This is a name-level reference, not confirmation of the actual bottle.',
  },
  'angostura-aromatic-bitters':{
    name:'Angostura Aromatic Bitters',kind:'Aromatic cocktail seasoning bitters',
    notes:'Aromatic fruit, herb and spice character on the palate and nose. This is the standard aromatic bitters reference, not orange or cocoa bitters or the Amaro di ANGOSTURA liqueur.',
    sourceUrl:'https://angosturabitters.com/portfolio/aromatic-bitters/',sourceLabel:'Producer reference',
    menuContext:'The retrieved menu names Angostura bitters, including separately specified orange bitters in the brunch recipe. The reference does not confirm the bottle in use.',
  },
  'regans-orange-bitters':{
    name:'Regans’ Orange Bitters No. 6',kind:'Cocktail seasoning bitters',
    notes:'Orange and warm spice, with cardamom and coriander in the producer portfolio. The original line names Regans orange bitters; this describes the named reference seasoning, not the finished drink.',
    sourceUrl:'https://sazerac.co.uk/portfolio/regans-bitter/',sourceLabel:'Producer portfolio',
    additionalSource:'https://shop.buffalotracedistillery.com/products/regans-5oz-orange-bitters-no-6',
  },
  'ancho-reyes-verde':{
    name:'Ancho Reyes Verde',kind:'Green poblano chile liqueur',
    notes:'The producer describes a fresh, bright chile character with warmth; made from green poblanos that are fire-roasted. No measured heat level.',
    sourceUrl:'https://www.anchoreyes.com/products/ancho-reyes-verde/',sourceLabel:'Producer reference',
  },
};

// Exact recipe id, product reference key, optional catalog ingredient line,
// original training page and entire original ingredient line. No brand-only
// matching: generic menu cacao, mint, aloe and unspecified Ancho Reyes do not
// identify a particular product. A training-only line stays training-only.
const supplementalIngredientRows = [
  ['black-magic-lemonade','benchmark-bourbon-reference','Benchmark Bourbon',8,'1.5 oz Benchmark Bourbon'],
  ['bourbon-peach-tea','benchmark-bourbon-reference','Peach-infused Benchmark bourbon',5,'2 oz Peach Infused Benchmark'],
  ['the-mixtress','chinola-reference','Chinola',10,'0.50 oz Chinola'],
  ['espresso-old-fashioned','ferrand-cognac-reference','Pierre Ferrand Cognac',2,'1 oz Pierre Ferrand Cognac'],
  ['blanche-devereaux-vol-2','corazon-reposado','Corazón Reposado Tequila',29,'2.0oz Corazon Reposado'],
  ['blanche-devereaux-vol-3','corazon-reposado','Corazón Reposado',4,'1.5 oz Corazon Reposado'],
  ['the-mixtress','brugal-1888','Brugal 1888',10,'1.5 oz Brugal 1888 Hibiscus infused'],
  ['voodoo-child','bulleit-bourbon','Bulleit Bourbon',28,'1.75 oz Bulleit Bourbon'],
  ['frozen-hurricane','papas-pilar-blonde',"Papa's Pilar Blonde Rum",17,'Papa’s Pilar Blonde'],
  ['turbo-lover-espresso-martini','caffe-borghetti','Borghetti',13,'0.5 Borghetti'],
  ['the-big-lebowski','caffe-borghetti',null,23,'1.5 oz Borghetti'],
  ['hooo-lawd','caffe-borghetti',null,24,'1 oz Borghetti'],
  ['turbo-lover-espresso-martini','tempus-fugit-cacao',null,13,'0.5 oz Creme de Cacao (Tempus F)'],
  ['grasshopper','tempus-fugit-cacao',null,25,'1.5 oz Tempus Fugit Crème de Cacao'],
  ['grasshopper','tempus-fugit-menthe',null,25,'1.5 oz Tempus Fugit Crème de Menthe'],
  ['verdita','chareau-aloe',null,3,'.25 oz Chareau Aloe Liqueur'],
  ['verdita','carpano-bianco','Carpano Bianco',3,'.25 oz Carpano Bianco Vermouth'],
  ['espresso-old-fashioned','hoodoo-chicory',null,2,'.5 oz Hoodoo Chicory Liqueur'],
  ['snake-oil-saloon','ancho-reyes-verde',null,11,'0.50 oz Ancho Reyes Verde'],
  ['verdita','breckenridge-gin','Breckenridge Gin',3,'1.5 oz Breckenridge Gin'],
  ['verdita','cocchi-americano','Cocchi Americano',3,'.25 voz Cocchi Americano'],
  ['gris-gris-rita','munyons-paw-paw','Munyon’s Paw-Paw',6,'.5 oz Munyons Paw Paw'],
  ['jameoretto-sour','munyons-paw-paw','Munyon’s Paw-Paw',7,'.5 oz Munyons Paw Paw'],
  ['espresso-old-fashioned','regans-orange-bitters',null,2,'3 Drops Regans Orange Bitters'],
  ['breakfast-old-fashioned','angostura-aromatic-bitters','Angostura bitters',22,'2 Dashes Angostura Bitters'],
  ['fortunate-son','angostura-aromatic-bitters','Angostura bitters',15,'2 Dashes Angostura Bitters','presentation'],
];

// Menu-only named references require the listed recipe and exact recorded
// ingredient wording. No generic ingredient or inferred original PDF link.
const supplementalMenuRows=[
  ['shakeys-cajun-bloody-mary','charleston-fresh-veggie','Charleston Fresh & Veggie Bloody Mary Mix'],
  ['endless-bloody-mary','irvines-vodka','Irvine Vodka'],
  ['endless-bloody-mary','zing-zang-bloody-mary','Zing Zang Bloody Mary Mix'],
  ['blantons-private-barrel-old-fashioned','angostura-aromatic-bitters','Angostura bitters'],
];
export function getSupplementalIngredientNotes(entry) {
  if(entry?.family!=='Cocktail')return [];
  const sheet=getBuildSheet(entry);
  const original=supplementalIngredientRows.flatMap(([recipeId,id,catalogLine,page,trainingLine,trainingField='ingredients'])=>{
    if(recipeId!==entry.id||sheet?.page!==page||!['ingredients','build','ice','presentation'].includes(trainingField)||!sheet.text?.[trainingField]?.includes(trainingLine))return [];
    return [{recipeId,product:{id,...supplementalProducts[id],checkedAt:supplementalProducts[id].checkedAt||'2026-12-24'},
      catalogLine:catalogLine&&entry.ingredients?.includes(catalogLine)?catalogLine:null,
      page,trainingLine,trainingField,href:sheet.href}];
  });
  const menu=entry.menu?.status==='listed'?supplementalMenuRows.flatMap(([recipeId,id,catalogLine])=>
    recipeId===entry.id&&entry.ingredients?.includes(catalogLine)
      ? [{recipeId,product:{id,...supplementalProducts[id],checkedAt:supplementalProducts[id].checkedAt||'2026-12-24'},catalogLine,page:null,trainingLine:null,trainingField:null,href:null}]
      : []):[];
  return [...original,...menu];
}

export function supplementalTrainingEvidenceLabel(row) {
  const field={build:'Build / batch',ice:'Ice / method',presentation:'Glass and garnish'}[row.trainingField];
  return 'Original training page '+row.page+(field?' · '+field:'');
}

// Reuse only validated recipe rows. A missing or redirected cocktail cannot
// generate an orphaned shortcut. This is a note index, not menu availability.
export function buildSupplementalRecipeReferences(entries) {
  const groups=new Map();
  for(const entry of entries){
    if(entry?.duplicateOf)continue;
    for(const row of getSupplementalIngredientNotes(entry)){
      const refs=groups.get(row.product.id)||[];
      if(refs.some(ref=>ref.recipeId===entry.id))continue;
      refs.push({...row,recipeName:entry.name,menuStatus:entry.menu?.status||null,seasonal:entry.menu?.seasonal===true});
      groups.set(row.product.id,refs);
    }
  }
  for(const refs of groups.values())refs.sort((a,b)=>a.recipeName.localeCompare(b.recipeName));
  return groups;
}

// General ingredient meanings are deliberately separate from named products
// and from any assertion about how the venue makes a particular batch.
const ingredientTermDefinitions=[
  {id:'yuzu',term:'Yuzu',pattern:/\byuzu\b/i,
    definition:'An especially fragrant citrus fruit; its juice lends a tangy citrus character and its peel provides aromatic zest.',
    scope:'The source explains the fruit, not the house juice blend or its quantities.',
    sourceUrl:'https://www.maff.go.jp/j/shokusan/gaisyoku/pamphlet/pdf/washoku_english.pdf#page=47',sourceLabel:'Japan Ministry of Agriculture · culinary guide'},
  {id:'li-hing-mui',term:'Li hing mui',pattern:/\bli hing mu[ia]\b/i,
    definition:'A preserved plum seasoning or snack popular in Hawaiʻi, known for a sweet, salty and tart taste. Powder made from preserved plum is used as a condiment.',
    scope:'The training spelling Li Hing Mua and recorded Li Hing Mui are preserved. The house preparation, powder versus another form, salt level and exact ingredients are not established.',
    sourceUrl:'https://festival.si.edu/blog/taiwanese-middle-eastern-flavors',sourceLabel:'Smithsonian Folklife · plum powder'},
  {id:'orgeat',term:'Orgeat',pattern:/\borgeat\b/i,
    definition:'A syrup commonly made with or flavored like almond, bringing sweetness and nutty character; traditional almond versions may contain orange blossom and almond ingredients.',
    scope:'The exact recorded line may name almond or just orgeat; formulations vary. Confirm actual ingredients and allergy concerns with the venue; the term cannot establish allergen absence.',
    sourceUrl:'https://www.liberandcompany.com/blogs/news/syrup-spotlight-almond-orgeat-syrup',sourceLabel:'Producer · almond orgeat example'},
  {id:'demerara',term:'Demerara',pattern:/\bdemerara\b/i,
    definition:'A golden, coarse-grained cane sugar with some molasses character, used as a sweetener or made into syrup.',
    scope:'This defines the sugar style, not the house syrup concentration, flavoring or quantity.',
    sourceUrl:'https://www.sugar.org/wp-content/uploads/Sugar-types-printable-1.pdf#page=2',sourceLabel:'Sugar Association · sugar types'},
  {id:'oleo',term:'Oleo (oleo-saccharum)',pattern:/\boleo\b/i,
    definition:'Classic oleo-saccharum is a fragrant syrup produced when sugar extracts oils from citrus peel.',
    scope:'The recorded peach or roasted bell pepper Oleo is a named house component, not evidence of that classic formula. Exact sugar, citrus, other ingredients and house preparation are unspecified.',
    sourceUrl:'https://www.diffordsguide.com/encyclopedia/234/cocktails/oleo-saccharum',sourceLabel:'Difford’s Guide · technique reference'},
];

export function getIngredientTermNotes(entry){
  if(!['Cocktail','Mocktail'].includes(entry?.family))return [];
  const sheet=getBuildSheet(entry);
  return ingredientTermDefinitions.flatMap(({pattern,...term})=>{
    const catalogLines=(entry.ingredients||[]).filter(line=>pattern.test(line));
    const trainingLines=(sheet?.text?.ingredients||[]).filter(line=>pattern.test(line));
    if(!catalogLines.length&&!trainingLines.length)return [];
    return [{...term,recipeId:entry.id,catalogLines,trainingLines,page:sheet?.page,href:sheet?.href,checkedAt:'2026-12-24'}];
  });
}

// Exact original-sheet terminology. These definitions explain vocabulary
// only: never replace the recorded house instructions or specify duration,
// quantities, dilution, equipment settings, or a different sequence.
const trainingTechniqueDefinitions=[
  {id:'dry-shake',term:'Dry shake',pattern:/\bdry shake\b/i,
    definition:'Agitate the drink without ice, often to mix foaming ingredients before chilling.',
    sourceUrl:'https://www.diffordsguide.com/g/1150/how-to-make-cocktails/how-to-dry-shake',sourceLabel:'Difford’s Guide · dry shake'},
  {id:'wet-shake',term:'Wet shake',pattern:/\bwet shake\b/i,
    definition:'Shake with ice to chill and dilute. This is distinct from a dry shake; the original sheet determines the order or serving ice.',
    sourceUrl:'https://www.diffordsguide.com/g/1150/how-to-make-cocktails/how-to-dry-shake',sourceLabel:'Difford’s Guide · shaking with ice'},
  {id:'whip-shake',term:'Whip shake',pattern:/\bwhip shake\b/i,
    definition:'A shake using a small amount of ice to aerate and chill the mix. The name does not specify the house timing or exact dilution.',
    sourceUrl:'https://www.liquor.com/shaking-methods-5079516',sourceLabel:'Liquor.com · bartender methods'},
  {id:'dirty-dump',term:'Dirty dump',pattern:/\bdirty dump\b/i,
    definition:'Transfer the shaker’s contents, including its ice, into the serving glass without separating them through a strainer.',
    sourceUrl:'https://www.liquor.com/shaking-methods-5079516',sourceLabel:'Liquor.com · bartender methods'},
  {id:'float',term:'Float / layered top',pattern:/\bfloat\b|\blayered on top\b/i,
    definition:'Place a separate final ingredient on the surface so it forms a layer rather than mixing it throughout. Actual layering depends on the ingredients and method.',
    sourceUrl:'https://www.diffordsguide.com/g/1150/how-to-make-cocktails/how-to-layer',sourceLabel:'Difford’s Guide · layering'},
  {id:'expressed-peel',term:'Expressed citrus peel',pattern:/\bexpressed\b/i,
    definition:'Squeeze or bend the citrus zest so its fragrant surface oils are released over the drink. This does not establish any flamed garnish.',
    sourceUrl:'https://www.diffordsguide.com/g/1269/cocktail-garnishes/citrus-zest-twists',sourceLabel:'Difford’s Guide · citrus zest'},
  {id:'citrus-swathe',term:'Citrus swathe',pattern:/\bswathe\b/i,
    definition:'A broad strip of citrus peel, used here as a garnish term. The word alone does not establish that the peel is expressed, torched or discarded.',
    sourceUrl:'https://www.diffordsguide.com/g/1269/cocktail-garnishes/citrus-zest-twists',sourceLabel:'Difford’s Guide · citrus zest'},
  {id:'strain',term:'Strain',pattern:/\bstrain(?:ed|ing)?\b/i,exclude:/\b(?:not|never|without)\s+(?:being\s+)?strain(?:ed|ing)?\b/i,
    definition:'Separate the mixed liquid from spent ice or solids as it is transferred to a glass. The original sheet determines whether to strain, which ice to use and when.',
    sourceUrl:'https://www.diffordsguide.com/g/1150/how-to-make-cocktails/how-to-strain-a-cocktail',sourceLabel:'Difford’s Guide · straining'},
  {id:'stir',term:'Stir',pattern:/\b(?:stir|stirred|stirring)\b/i,
    definition:'Mix with a bar spoon; stirring with ice can chill and dilute the drink without the agitation of shaking. Follow the recorded method for serving or mixing glass.',
    sourceUrl:'https://www.diffordsguide.com/g/1150/how-to-make-cocktails/how-to-stir-a-cocktail',sourceLabel:'Difford’s Guide · stirring'},
  {id:'muddle',term:'Muddle',pattern:/\bmuddle(?:d|ing)?\b/i,
    definition:'Gently press ingredients with a muddler to release or combine their flavors; use an appropriate sturdy vessel. The source recipe determines the ingredients and sequence.',
    sourceUrl:'https://www.diffordsguide.com/g/1150/how-to-make-cocktails/how-to-muddle',sourceLabel:'Difford’s Guide · muddling'},
  {id:'build-in-glass',term:'Build in glass',pattern:/\bbuild in glass\b/i,
    definition:'Assemble the drink directly in the glass used for serving, rather than combining it in a separate mixing vessel. The original sheet specifies ice and the actual sequence.',
    sourceUrl:'https://www.mastersommeliers.org/wp-content/uploads/2025/05/2025-ADV-MS-HS-Standards-and-Guidlines-FINAL.pdf#page=25',sourceLabel:'Court of Master Sommeliers · service guidelines'},

];

export function getTrainingTechniqueNotes(entry){
  if(entry?.family!=='Cocktail')return [];
  const sheet=getBuildSheet(entry);
  if(!sheet?.text)return [];
  return trainingTechniqueDefinitions.flatMap(({pattern,exclude,...term})=>{
    const lines=['build','ice','presentation'].flatMap(field=>(sheet.text[field]||[]).filter(line=>pattern.test(line)&&!exclude?.test(line)).map(line=>({field,line})));
    return lines.length?[{...term,recipeId:entry.id,lines,page:sheet.page,href:sheet.href,checkedAt:'2026-12-24'}]:[];
  });
}

// Practice one general term once per selected set; exact examples come
// only from those profiles. IDs are separate from drink/catalog IDs.
export function getTermStudyCards(entries){
  const cards=new Map();
  function add(entry,type,row,lines){
    const id=type+':'+row.id;
    const card=cards.get(id)||{id,term:row.term,type,question:'What does '+row.term+' mean?',answer:row.definition,
      scope:row.scope||'General technique. The original training source and current house instructions determine the actual procedure.',
      sourceUrl:row.sourceUrl,sourceLabel:row.sourceLabel,checkedAt:row.checkedAt,examples:[]};
    if(!card.examples.some(example=>example.recipeId===entry.id))card.examples.push({recipeId:entry.id,recipeName:entry.name,lines});
    cards.set(id,card);
  }
  for(const entry of entries){
    if(entry?.duplicateOf)continue;
    for(const row of getIngredientTermNotes(entry))add(entry,'ingredient',row,[
      ...row.catalogLines.map(line=>({field:'Recorded ingredient',line})),
      ...row.trainingLines.map(line=>({field:'Original training page '+row.page,line})),
    ]);
    for(const row of getTrainingTechniqueNotes(entry))add(entry,'technique',row,row.lines.map(ref=>({field:'Original '+ref.field+' · page '+row.page,trainingField:ref.field,line:ref.line})));
  }
  for(const card of cards.values())card.examples.sort((a,b)=>a.recipeName.localeCompare(b.recipeName));
  return [...cards.values()].sort((a,b)=>a.id.localeCompare(b.id));
}

// One named ingredient per selected set, with exact example source scope.
export function getProductStudyCards(entries,{trainingOnly=false,trainingField='',referenceSelection=null}={}) {
  const cards=new Map();
  for(const [id,rows] of buildSupplementalRecipeReferences(entries)){
    const selected=rows.filter(row=>(!trainingOnly||(row.trainingLine&&(!trainingField||row.trainingField===trainingField)))&&(!referenceSelection||referenceSelection.get(row.recipeId)?.has(id)));
    if(!selected.length)continue;
    const product=selected[0].product;
    cards.set(id,{
      id:'product:'+id,term:product.name,type:'product',
      question:product.referenceOnly?'What example is documented for '+product.name+', and what remains unconfirmed?':'What is the documented character of '+product.name+'?',
      answer:product.kind+'. '+product.notes,
      scope:'Separate named product reference, not confirmation of the venue bottle, finished cocktail or allergen status.'+(product.menuContext?' '+product.menuContext:''),
      sourceUrl:product.sourceUrl,sourceLabel:product.sourceLabel,additionalSource:product.additionalSource,
      menuContext:product.menuContext,checkedAt:product.checkedAt,
      examples:selected.map(row=>({recipeId:row.recipeId,recipeName:row.recipeName,lines:[
        ...(!trainingOnly&&row.catalogLine?[{field:row.trainingLine?'Recorded ingredient':'Recorded menu ingredient',line:row.catalogLine}]:[]),
        ...(row.trainingLine?[{field:supplementalTrainingEvidenceLabel(row),line:row.trainingLine}]:[]),
      ]})),
    });
  }
  return [...cards.values()].sort((a,b)=>a.id.localeCompare(b.id));
}

// Extra exact producer evidence belongs to the canonical profile, not
// a second catalog record or a named ingredient-only practice card.
const canonicalProductNotes={
  'branca-menta':{catalogName:'Branca Menta',id:'brancamenta',...supplementalProducts.brancamenta},
  'gray-whale-gin':{
    catalogName:'Gray Whale Gin',id:'gray-whale-gin',name:'Gray Whale Gin',
    notes:'The producer describes lively citrus and cool mint, soft pine, gentle almond creaminess, a savory kombu accent and a dry finish. Its six listed botanicals are California juniper, lime, mint, almond, fir and kombu (sea kelp). This complements the independent tasting reference in this profile.',
    sourceUrl:'https://graywhalespirits.com/pages/gin',sourceLabel:'Producer botanical and tasting reference',
    menuContext:'The retrieved venue menu lists Gray Whale Gin under Gin. This standard producer reference is not confirmation of the venue bottle, preparation or allergen status; confirm the actual label and allergy concerns with the venue.',
  },
};
export function getConsolidatedProductNote(entry){
  const row=entry&&Object.hasOwn(canonicalProductNotes,entry.id)?canonicalProductNotes[entry.id]:null;
  return row&&entry.name===row.catalogName?{...row,checkedAt:'2026-12-24'}:null;
}
