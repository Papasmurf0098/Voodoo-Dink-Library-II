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
