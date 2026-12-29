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
  "1792-small-batch": {
    "family": "Whiskey",
    "name": "1792 Small Batch",
    "sampleYear": "2026",
    "dateLabel": "2026 IWSC judged sample · Small Batch, 46.85%, 750 mL; tasting date and batch unstated",
    "checkedAt": "2026-12-25",
    "sourceName": "International Wine & Spirit Competition",
    "sourceUrl": "https://www.iwsc.net/results/detail/175364/1792-small-batch-kentucky-straight-bourbon-whiskey",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Black pepper, roasted notes, caramelized nuts and baking spice; a smooth, full body."
      },
      {
        "stage": "Aroma",
        "line": "Dark fruit, cocoa, nutmeg and a faint rose-like floral note."
      },
      {
        "stage": "Finish",
        "line": "Short, sweet impression with oak."
      }
    ]
  },
  "colonel-eh-taylor-jr-small-batch": {
    "family": "Whiskey",
    "name": "Colonel E.H. Taylor, Jr. Small Batch",
    "sampleYear": "2023",
    "dateLabel": "2023 IWSC judged sample · E.H. Taylor Small Batch, 50%, 750 mL; tasting date and batch unstated",
    "checkedAt": "2026-12-25",
    "sourceName": "International Wine & Spirit Competition",
    "sourceUrl": "https://iwsc.net/results/detail/135713/colonel-eh-taylor-small-batch-kentucky-straight-bourbon-whiskey",
    "rows": [
      {
        "stage": "Palate",
        "line": "Tropical fruit, caramel, nuts and herbal character, developing pronounced chile-like warmth."
      },
      {
        "stage": "Aroma",
        "line": "Quiet spice, pineapple and grain."
      },
      {
        "stage": "Finish",
        "line": "Long, distinctly spicy finish."
      }
    ]
  },
  "colonel-eh-taylor-jr-single-barrel": {
    "family": "Whiskey",
    "name": "Colonel E.H. Taylor, Jr. Single Barrel",
    "sampleYear": "2023",
    "dateLabel": "2023 IWSC judged sample · E.H. Taylor Single Barrel, 50%, 750 mL; barrel and tasting date unstated; flavor wording not further staged",
    "checkedAt": "2026-12-25",
    "sourceName": "International Wine & Spirit Competition",
    "sourceUrl": "https://iwsc.net/results/detail/135735/colonel-eh-taylor-single-barrel-kentucky-straight-bourbon-whiskey",
    "rows": [
      {
        "stage": "Recorded flavor context",
        "line": "Vanilla, citrus and toasted oak."
      },
      {
        "stage": "Aroma",
        "line": "Restrained spice and earthy notes."
      }
    ]
  },
  "elijah-craig-toasted-barrel": {
    "family": "Whiskey",
    "name": "Elijah Craig Toasted Barrel",
    "sampleYear": "2023",
    "dateLabel": "2023 IWSC judged sample · Toasted Barrel, 47%, 750 mL; tasting date and batch unstated; length wording not a separately specified finish flavor",
    "checkedAt": "2026-12-25",
    "sourceName": "International Wine & Spirit Competition",
    "sourceUrl": "https://www.iwsc.net/results/detail/134164/elijah-craig-toasted-barrel-kentucky-straight-bourbon-whiskey",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Velvety texture with butterscotch, black treacle and darker honey impressions."
      },
      {
        "stage": "Aroma",
        "line": "Date, raisin, caramel, charred oak and vanilla."
      },
      {
        "stage": "Recorded length context",
        "line": "The review describes a very long impression."
      }
    ]
  },
  "wild-turkey-rare-breed": {
    "family": "Whiskey",
    "name": "Wild Turkey Rare Breed",
    "sampleYear": "2023",
    "dateLabel": "2023 IWSC judged sample · Rare Breed bourbon, 58.4%, 750 mL; tasting date and batch unstated; not Rare Breed rye",
    "checkedAt": "2026-12-25",
    "sourceName": "International Wine & Spirit Competition",
    "sourceUrl": "https://www.iwsc.net/results/detail/135720/wild-turkey-rare-breed-kentucky-straight-bourbon-whiskey",
    "rows": [
      {
        "stage": "Palate",
        "line": "Stone fruit, red fruit, caramel, earthiness and dark chocolate with oak in balance."
      },
      {
        "stage": "Aroma",
        "line": "Vanilla, caramel and dried spice."
      }
    ]
  },
  "don-julio-blanco": {
    "family": "Spirit",
    "name": "Don Julio Blanco",
    "sampleYear": null,
    "dateLabel": "August 9, 2026 review · standard blanco, 40% listed; batch/tasting date unstated; subjective sensory impressions",
    "checkedAt": "2026-12-25",
    "sourceName": "The Tequila Report · Jay Baer",
    "sourceUrl": "https://www.tequilareport.com/p/don-julio-blanco-tequila-review",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Light-to-medium mouthfeel, prominent alcohol and a rubber-like impression, with white pepper and earthy tones."
      },
      {
        "stage": "Aroma",
        "line": "A light nose of spirit heat, pepper, tart citrus and butter."
      },
      {
        "stage": "Finish",
        "line": "Long, pronounced tingling heat with a lightly charred rubber-like sensory impression."
      }
    ]
  },
  "don-julio-reposado": {
    "family": "Spirit",
    "name": "Don Julio Reposado",
    "sampleYear": null,
    "dateLabel": "April 13, 2026 review · standard reposado, 40% listed; batch/tasting date unstated; subjective sensory impressions",
    "checkedAt": "2026-12-25",
    "sourceName": "The Tequila Report · Elizabeth",
    "sourceUrl": "https://www.tequilareport.com/p/don-julio-reposado-tequila-review",
    "rows": [
      {
        "stage": "Palate",
        "line": "Cacao, wood, caramel and toasted character, with a bitter edge; less sweet than the nose suggested."
      },
      {
        "stage": "Aroma",
        "line": "Sweet cinnamon, raw agave, damp wood, light butter and vanilla alongside noticeable spirit heat."
      },
      {
        "stage": "Finish",
        "line": "A lingering sweet impression, sweeter than the first sip."
      }
    ]
  },
  "tapatio-reposado": {
    "family": "Spirit",
    "name": "Tapatio Reposado",
    "sampleYear": null,
    "dateLabel": "June 17, 2026 review · standard reposado, 40% listed; batch/tasting date unstated",
    "checkedAt": "2026-12-25",
    "sourceName": "The Tequila Report · Nick Goodnow",
    "sourceUrl": "https://www.tequilareport.com/p/tapatio-reposado-tequila-review",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Soft texture with a gentle oak accent, baking spice, black pepper and cooked-agave sweetness."
      },
      {
        "stage": "Aroma",
        "line": "Cooked agave, cinnamon, flowers, caramel and black pepper."
      },
      {
        "stage": "Finish",
        "line": "Agave sweetness ebbs while warm baking spices remain."
      }
    ]
  },
  "clase-azul-tequila-reposado": {
    "family": "Spirit",
    "name": "Clase Azul Tequila Reposado",
    "sampleYear": null,
    "dateLabel": "January 19, 2026 review · standard reposado, 40% listed; batch/tasting date unstated; subjective sensory impressions",
    "checkedAt": "2026-12-25",
    "sourceName": "The Tequila Report · Brad Niccum",
    "sourceUrl": "https://www.tequilareport.com/p/clase-azul-reposado-tequila-review",
    "rows": [
      {
        "stage": "Palate",
        "line": "Pronounced sweet cake-batter-like impression with caramel and vanilla."
      },
      {
        "stage": "Aroma",
        "line": "Very sweet-smelling caramel and vanilla dominate."
      },
      {
        "stage": "Finish",
        "line": "Brief, faintly medicinal impression with an enduring syrupy texture."
      }
    ]
  },
  "don-julio-70-cristalino": {
    "family": "Spirit",
    "name": "Don Julio 70 Cristalino",
    "sampleYear": "2024",
    "dateLabel": "October 18, 2024 tasting · 35% historical 700 mL añejo cristalino sample; not the 40% primary reference",
    "checkedAt": "2026-12-25",
    "sourceName": "Falstaff",
    "sourceUrl": "https://www.falstaff.com/en/spirits/don-julio-70-tequila-anejo-cristalino-1",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Vanilla at the onset, with a soft-textured and complex body."
      },
      {
        "stage": "Aroma",
        "line": "Early floral accents yield to agave."
      },
      {
        "stage": "Finish",
        "line": "Balanced, with delicate pepper spice."
      }
    ]
  },
  "eagle-rare-10-year": {
    "family": "Whiskey",
    "name": "Eagle Rare 10 Year",
    "sampleYear": "2026",
    "dateLabel": "2026 IWSC judged sample · Eagle Rare 10 Year, 45%, 700 mL; tasting date and batch unstated",
    "checkedAt": "2026-12-25",
    "sourceName": "International Wine & Spirit Competition",
    "sourceUrl": "https://iwsc.net/results/detail/175634/eagle-rare-10-yo-kentucky-straight-bourbon-whiskey",
    "rows": [
      {
        "stage": "Palate",
        "line": "Salted caramel, cherry and powdered-sugar sweetness."
      },
      {
        "stage": "Aroma",
        "line": "Floral character alongside chocolate."
      },
      {
        "stage": "Finish",
        "line": "Dry close, subtly astringent."
      }
    ]
  },
  "wl-weller-antique-107": {
    "family": "Whiskey",
    "name": "W.L. Weller Antique 107",
    "sampleYear": "2025",
    "dateLabel": "2025 IWSC judged sample · Antique 107, 53.5%, 750 mL; tasting date and batch unstated",
    "checkedAt": "2026-12-25",
    "sourceName": "International Wine & Spirit Competition",
    "sourceUrl": "https://www.iwsc.net/results/detail/161363/wl-weller-antique-107-kentucky-straight-bourbon-whiskey",
    "rows": [
      {
        "stage": "Palate",
        "line": "Golden-syrup sweetness, toasted oak, cinnamon and menthol-like freshness."
      },
      {
        "stage": "Aroma",
        "line": "Pine and honey, with a warming impression."
      },
      {
        "stage": "Finish",
        "line": "Clove spice and a cocoa-powder impression persist."
      }
    ]
  },
  "heaven-hill-bottled-in-bond-7-year": {
    "family": "Whiskey",
    "name": "Heaven Hill Bottled-in-Bond 7 Year",
    "sampleYear": "2025",
    "dateLabel": "July 16, 2025 tasting · standard 7-Year Bottled-in-Bond, 50% reference sample",
    "checkedAt": "2026-12-25",
    "sourceName": "Beverage Testing Institute",
    "sourceUrl": "https://www.tastings.com/Spirits-Review/HEAVEN-HILL-7-Year-Bottled-In-Bond-Kentucky-Straight-Bourbon-Whiskey-USA-100-Proof-08-02-2025.aspx",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Dry, full body with a slightly chewy softness; nutty toffee, almond butter and buttered corn."
      },
      {
        "stage": "Aroma",
        "line": "Peanut, butterscotch, caramel, almond butter and buttered corn."
      },
      {
        "stage": "Finish",
        "line": "Peppery warmth, cinnamon oatmeal, maple, pecan and peach-toffee impressions."
      }
    ]
  },
  "larceny-small-batch": {
    "family": "Whiskey",
    "name": "Larceny Small Batch",
    "sampleYear": "2025",
    "dateLabel": "July 24, 2025 tasting · standard Small Batch, 46% reference sample, not Barrel Proof",
    "checkedAt": "2026-12-25",
    "sourceName": "Beverage Testing Institute",
    "sourceUrl": "https://www.tastings.com/Spirits-Review/Larceny-Small-Batch-Kentucky-Straight-Bourbon-Whiskey-USA-92-Proof-08-02-2025.aspx",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Velvety, dry-fruity medium-to-full body, caramelized pear, vanilla wafer, cola and yellow apple peel."
      },
      {
        "stage": "Aroma",
        "line": "Roasted apricot, vanilla, the peel of a blood orange and sweet popcorn."
      },
      {
        "stage": "Finish",
        "line": "Warming, medium-long; caramelized pear, vanilla wafer, cola and yellow apple peel."
      }
    ]
  },
  "makers-mark-46": {
    "family": "Whiskey",
    "name": "Maker's Mark 46",
    "sampleYear": "2026",
    "dateLabel": "July 28, 2026 tasting · standard No. 46 French-oaked, 47% reference sample, not Cask Strength",
    "checkedAt": "2026-12-25",
    "sourceName": "Beverage Testing Institute",
    "sourceUrl": "https://www.tastings.com/Spirits-Review/Makers-Mark-No-46-French-Oaked-Kentucky-Straight-Bourbon-Whiskey-USA-94-Proof-08-02-2026.aspx?Id=WS",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Dry medium-to-full body; orchard fruit, sherry-like banana and raisin pudding, earthy honey and floral character."
      },
      {
        "stage": "Aroma",
        "line": "Fresh-cut apple and pear, sherried banana-raisin pudding, truffle-like honey and wildflowers."
      },
      {
        "stage": "Finish",
        "line": "Warming, with lightly smoked apple, baking spice and an ice wine impression."
      }
    ]
  },
  "whispering-angel": {
    "family": "Wine",
    "name": "Whispering Angel Rose",
    "sampleYear": "2025",
    "dateLabel": "June 12, 2026 tasting · 2025 Côtes de Provence rosé, 13% listed; venue vintage unconfirmed",
    "checkedAt": "2026-12-25",
    "sourceName": "Falstaff · Benjamin Herzog, Dominik Vombach, Peter Moser and panel",
    "sourceUrl": "https://www.falstaff.com/en/wines/chateau-desclans-2025-whispering-angel-1",
    "rows": [
      {
        "stage": "Palate",
        "line": "Dry, savory and saline on entry, with generous fruit and fine herbal spice."
      },
      {
        "stage": "Aroma",
        "line": "Melon, wild strawberry and peach, citrus peel, smoky spice, flint, pepper and Mediterranean herbs."
      },
      {
        "stage": "Finish",
        "line": "Long, fresh citrus and a sea-salt-like accent."
      }
    ]
  },
  "3-finger-jack": {
    "family": "Wine",
    "name": "Three Finger Jack East Side Ridge Cabernet Sauvignon",
    "sampleYear": "2023",
    "dateLabel": "April 1, 2026 issue · 2023 East Side Ridge Lodi Cabernet Sauvignon, 15% listed; tasting day and venue vintage unconfirmed",
    "checkedAt": "2026-12-25",
    "sourceName": "Wine Enthusiast · Tonya Pitts",
    "sourceUrl": "https://www.wineenthusiast.com/buying-guide/three-finger-jack-2023-east-side-ridge-cabernet-sauvignon-lodi/",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Rounded, juicy and spicy; mulberry, red plum, a bourbon-like dark cherry impression, coriander and tobacco."
      },
      {
        "stage": "Aroma",
        "line": "Boysenberry, raspberry preserves, maple, vanilla cream, cardamom and sarsaparilla."
      },
      {
        "stage": "Finish",
        "line": "Long, supple, dry close."
      }
    ]
  },
  "mise-en-place": {
    "family": "Wine",
    "name": "Textbook 'Mise en Place' Oakville Cabernet Sauvignon",
    "sampleYear": "2022",
    "dateLabel": "April 1, 2026 issue · 2022 Oakville Mise en Place Cabernet Sauvignon, 13.9% listed; tasting day and venue vintage unconfirmed",
    "checkedAt": "2026-12-25",
    "sourceName": "Wine Enthusiast · Elaine Chukan Brown",
    "sourceUrl": "https://www.wineenthusiast.com/buying-guide/textbook-2022-mise-en-place-cabernet-sauvignon-oakville/",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Silky feel and softening tannins; brambly blackberry, plum and mocha with spice."
      }
    ]
  },
  "cave-de-lugny-les-charmes": {
    "family": "Wine",
    "name": "Cave de Lugny Macon-Lugny 'Les Charmes' Chardonnay",
    "sampleYear": "2024",
    "dateLabel": "December 1, 2026 issue · 2024 Mâcon-Lugny Les Charmes Chardonnay, 12.5% listed; tasting day and venue vintage unconfirmed",
    "checkedAt": "2026-12-25",
    "sourceName": "Wine Enthusiast · Anna-Christina Cabrales",
    "sourceUrl": "https://www.wineenthusiast.com/buying-guide/cave-de-lugny-2024-les-charmes-chardonnay-chardonnay-macon-lugny/",
    "rows": [
      {
        "stage": "Palate",
        "line": "Firm; briefly tart green fruit, then a wet-stone mineral impression."
      },
      {
        "stage": "Aroma",
        "line": "Field grass, sliced yellow apple, blossom from peach trees and wildflowers."
      },
      {
        "stage": "Finish",
        "line": "Wet river stone character continues through the finish."
      }
    ]
  },
  "fleurs-de-prairie": {
    "family": "Wine",
    "name": "Fleurs de Prairie Rose",
    "sampleYear": "2025",
    "dateLabel": "May 1, 2026 issue · 2025 Languedoc rosé, 12.5% listed; tasting day and venue vintage unconfirmed",
    "checkedAt": "2026-12-25",
    "sourceName": "Wine Enthusiast · Matt Kettmann",
    "sourceUrl": "https://www.wineenthusiast.com/buying-guide/fleurs-de-prairie-2025-rose-languedoc/",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Soft-feeling palate with a pronounced bubblegum impression."
      },
      {
        "stage": "Aroma",
        "line": "Pronounced strawberry guava and tuberose."
      }
    ]
  },
  "fortaleza-blanco": {
    "family": "Spirit",
    "name": "Fortaleza Blanco",
    "sampleYear": null,
    "dateLabel": "December 13, 2025 review · standard blanco, 40% listed; not Still Strength; batch/tasting date unstated",
    "checkedAt": "2026-12-25",
    "sourceName": "The Tequila Report · Brad Buskirk",
    "sourceUrl": "https://www.tequilareport.com/p/fortaleza-blanco-tequila-review",
    "rows": [
      {
        "stage": "Palate",
        "line": "Agave-led, then citrus and mineral notes, green vegetal accents, pepper and a gentle cinnamon note."
      },
      {
        "stage": "Aroma",
        "line": "Agave, lime, mineral character, pepper and earthy greenery."
      },
      {
        "stage": "Finish",
        "line": "Cinnamon candy warmth with a peppery edge."
      }
    ]
  },
  "fortaleza-reposado": {
    "family": "Spirit",
    "name": "Fortaleza Reposado",
    "sampleYear": null,
    "dateLabel": "September 14, 2026 review · core reposado, 40% listed; batch unstated, not Winter Blend; reviewer interviewed producer",
    "checkedAt": "2026-12-25",
    "sourceName": "The Tequila Report · Christine Hansen",
    "sourceUrl": "https://www.tequilareport.com/p/fortaleza-reposado-tequila-review",
    "rows": [
      {
        "stage": "Palate",
        "line": "Agave sweetness, caramel, vanilla, citrus, cinnamon and a whiskey-like accent; anise and berry notes developed with air."
      },
      {
        "stage": "Aroma",
        "line": "Cooked agave and gentle oak spice, then caramel, vanilla, cinnamon, pepper, fruit, citrus and vegetal mineral tones."
      },
      {
        "stage": "Finish",
        "line": "Gentle heat, oak spice, fruit and brown sugar."
      }
    ]
  },
  "fortaleza-anejo": {
    "family": "Spirit",
    "name": "Fortaleza Añejo",
    "sampleYear": null,
    "dateLabel": "November 11, 2026 review · Lote 59-A añejo, 40% listed; reviewer disclosed producer visit by invitation in 2021",
    "checkedAt": "2026-12-25",
    "sourceName": "The Tequila Report · Lauren Castano",
    "sourceUrl": "https://www.tequilareport.com/p/fortaleza-anejo-tequila-review",
    "rows": [
      {
        "stage": "Palate",
        "line": "Warm spice, oak, mellow caramel and a light char note."
      },
      {
        "stage": "Aroma",
        "line": "Fresh wood, leather, baking spice and faint stone fruit."
      },
      {
        "stage": "Finish",
        "line": "A tingling warmth as cinnamon and allspice persist."
      }
    ]
  },
  "siete-leguas-blanco": {
    "family": "Spirit",
    "name": "Siete Leguas Blanco",
    "sampleYear": null,
    "dateLabel": "December 23, 2025 review · standard blanco, 40% listed, not Blanco 47; batch/tasting date unstated",
    "checkedAt": "2026-12-25",
    "sourceName": "The Tequila Report · Jay Baer",
    "sourceUrl": "https://www.tequilareport.com/p/siete-leguas-blanco-tequila-review",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Relatively low viscosity; initial agave sweetness followed by black and white pepper, grass and mineral notes."
      },
      {
        "stage": "Aroma",
        "line": "Sweet cooked agave, black pepper, lemongrass and earthiness."
      }
    ]
  },
  "siete-leguas-anejo": {
    "family": "Spirit",
    "name": "Siete Leguas Añejo",
    "sampleYear": null,
    "dateLabel": "June 17, 2026 review · standard añejo, 40% listed; batch unstated; reviewer describes distillery visit",
    "checkedAt": "2026-12-25",
    "sourceName": "The Tequila Report · Mike Barad",
    "sourceUrl": "https://www.tequilareport.com/p/siete-leguas-anejo-tequila-review",
    "rows": [
      {
        "stage": "Palate",
        "line": "Agave, vanilla, soft oak and grapefruit with black pepper, earth and a mineral impression."
      },
      {
        "stage": "Aroma",
        "line": "Cooked agave, vanilla, gentle wood and grapefruit."
      },
      {
        "stage": "Finish",
        "line": "Vanilla and pepper with slight bitterness attributed to oak or grapefruit; light finish fades quickly."
      }
    ]
  },
  "chivas-regal-12-year": {
    "family": "Whiskey",
    "name": "Chivas Regal 12 Year",
    "sampleYear": "2026",
    "dateLabel": "June 18, 2026 tasting · standard 12-Year blend, 40% reference sample",
    "checkedAt": "2026-12-25",
    "sourceName": "Beverage Testing Institute",
    "sourceUrl": "https://www.tastings.com/Spirits-Review/Chivas-Regal-Blended-Scotch-Whisky-Aged-12-Years-Scotland-07-03-2026.aspx?Id=WS",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Fairly dry, medium body; honeyed cereal, nut shells, yeasty soda bread and chalky notes."
      },
      {
        "stage": "Aroma",
        "line": "Soda bread with a yeast note, nuts, chalk and grain sweetness."
      },
      {
        "stage": "Finish",
        "line": "Warming, medium-long; nut-topped iced pound cake and cappuccino-style ice cream."
      }
    ]
  },
  "redbreast-15-year": {
    "family": "Whiskey",
    "name": "Redbreast 15 Year",
    "sampleYear": "2026",
    "dateLabel": "June 23, 2026 tasting · standard 15-Year single pot still, 46% reference sample",
    "checkedAt": "2026-12-25",
    "sourceName": "Beverage Testing Institute",
    "sourceUrl": "https://www.tastings.com/Spirits-Review/Redbreast-15-Year-Old-Single-Pot-Still-Irish-Whiskey-Ireland-92-Proof-700-ml-07-02-2026.aspx",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Moderately sweet, medium body; maple pancakes, caramel cake, banana loaf with honey butter and a dried-meat note."
      },
      {
        "stage": "Aroma",
        "line": "Maple over buckwheat pancakes, caramel cake, honey-buttered banana bread and savory dried meat."
      },
      {
        "stage": "Finish",
        "line": "Warming, with custard, cereal muffin, cocoa with mint and apple blossom."
      }
    ]
  },
  "jameson-caskmates-ipa-edition": {
    "family": "Whiskey",
    "name": "Jameson Caskmates IPA Edition",
    "sampleYear": "2026",
    "dateLabel": "May 29, 2026 tasting · IPA Edition, 40% reference sample, not Stout Edition",
    "checkedAt": "2026-12-25",
    "sourceName": "Beverage Testing Institute",
    "sourceUrl": "https://www.tastings.com/Spirits-Review/Jameson-Caskmates-IPA-Edition-Irish-Blended-Whiskey-Ireland-700-ml-07-02-2026.aspx",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Medium-to-full body; cedar, walnut, buttery warmth and mango."
      },
      {
        "stage": "Aroma",
        "line": "Spicy wood, apple peel, purple flowers and ginger."
      },
      {
        "stage": "Finish",
        "line": "Medium-long; cedarwood, walnuts, warm butter and mango."
      }
    ]
  },
  "monkey-shoulder": {
    "family": "Whiskey",
    "name": "Monkey Shoulder",
    "sampleYear": "2025",
    "dateLabel": "2025 IWSC judged sample · standard blended malt, 40%, 700 mL; tasting date and batch unstated",
    "checkedAt": "2026-12-25",
    "sourceName": "International Wine & Spirit Competition",
    "sourceUrl": "https://iwsc.net/results/detail/164291/monkey-shoulder-blended-malt-scotch-whisky",
    "rows": [
      {
        "stage": "Palate",
        "line": "Bright fruit with a gentle warming quality."
      },
      {
        "stage": "Aroma",
        "line": "Fresh pineapple, tropical fruit character and a little spice."
      },
      {
        "stage": "Finish",
        "line": "Moderate length, creamy character with a little malt."
      }
    ]
  },
  "lagavulin-16-year": {
    "family": "Whiskey",
    "name": "Lagavulin 16 Year",
    "sampleYear": "2026",
    "dateLabel": "2026 IWSC judged sample · 16-Year Islay single malt, 43%, 700 mL; tasting date and batch unstated",
    "checkedAt": "2026-12-25",
    "sourceName": "International Wine & Spirit Competition",
    "sourceUrl": "https://iwsc.net/results/detail/172060/lagavulin-16-yo-single-malt-scotch-whisky",
    "rows": [
      {
        "stage": "Palate",
        "line": "Orange sweetness, bacon-like smoke, nut tones and spice."
      },
      {
        "stage": "Aroma",
        "line": "Black tea and toasted oats."
      },
      {
        "stage": "Finish",
        "line": "Lingering brown sugar sweetness alongside softer peat."
      }
    ]
  },
  "suntory-toki": {
    "family": "Whiskey",
    "name": "Suntory Toki",
    "sampleYear": null,
    "dateLabel": "November 15, 2026 review · standard Toki, 43%; tasting date not stated",
    "checkedAt": "2026-12-25",
    "sourceName": "The Whiskey Wash · Genevieve Jacot-Guillarmod",
    "sourceUrl": "https://thewhiskeywash.com/whiskey-reviews/review-suntory-toki-review-2026/",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Light texture; gentle vanilla, faint marzipan-like nuttiness, citrus and white pepper."
      },
      {
        "stage": "Aroma",
        "line": "Green banana, pineapple, meringue, cut grass, honey and a little lemon peel."
      },
      {
        "stage": "Finish",
        "line": "Slightly drying with lingering bitterness and a peppery accent."
      }
    ]
  },
  "green-spot": {
    "family": "Whiskey",
    "name": "Green Spot",
    "sampleYear": null,
    "dateLabel": "August 25, 2026 review · standard no-age-statement Green Spot; sample proof and tasting date not stated",
    "checkedAt": "2026-12-25",
    "sourceName": "The Whiskey Wash · Genevieve Jacot-Guillarmod",
    "sourceUrl": "https://thewhiskeywash.com/whiskey-reviews/review-green-spot-single-pot-still-irish-whiskey-review-2026/",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Creamy feel; ripe orchard fruit and vanilla, then wine-like freshness, toasted almond, mild pepper and coffee-ground bitterness."
      },
      {
        "stage": "Aroma",
        "line": "Green apple, pineapple, lemon biscuits, honey, vanilla, flowers, grass and faint coffee candy."
      },
      {
        "stage": "Finish",
        "line": "Moderate length; subtle fruit gives way to drying wood."
      }
    ]
  },
  "redbreast-12-year": {
    "family": "Whiskey",
    "name": "Redbreast 12 Year",
    "sampleYear": "2026",
    "dateLabel": "June 16, 2026 tasting · standard 12-Year single pot still, 40% reference sample, not cask strength",
    "checkedAt": "2026-12-25",
    "sourceName": "Beverage Testing Institute",
    "sourceUrl": "https://www.tastings.com/Spirits-Review/Redbreast-12-Year-Old-Single-Pot-Still-Irish-Whiskey-Ireland-700-ml-07-02-2026.aspx?Id=WS",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Dry-fruity medium-to-full body with caramelized banana, walnut bread, smoky maple and cinnamon raisins."
      },
      {
        "stage": "Aroma",
        "line": "Caramelized banana, walnut loaf, smoked maple and raisin with cinnamon."
      },
      {
        "stage": "Finish",
        "line": "Warm, lasting sherry, toasted caramelized almonds and banana pudding."
      }
    ]
  },
  "jameson-caskmates-stout-edition": {
    "family": "Whiskey",
    "name": "Jameson Caskmates Stout Edition",
    "sampleYear": "2026",
    "dateLabel": "May 29, 2026 tasting · Stout Edition, 40% reference sample, not IPA Edition",
    "checkedAt": "2026-12-25",
    "sourceName": "Beverage Testing Institute",
    "sourceUrl": "https://www.tastings.com/Spirits-Review/Jameson-Caskmates-Stout-Edition-Irish-Blended-Whiskey-Ireland-700-ml-07-02-2026.aspx",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Full body with rye-like spice, charred wood, maple and toffee."
      },
      {
        "stage": "Aroma",
        "line": "Vanilla bean, rye, browned butter and walnut."
      },
      {
        "stage": "Finish",
        "line": "Rye-like spice and char persist with maple and toffee."
      }
    ]
  },
  "compass-box-peat-monster": {
    "family": "Whiskey",
    "name": "Compass Box Peat Monster",
    "sampleYear": null,
    "dateLabel": "August 16, 2025 review · standard The Peat Monster blended malt, 46%; batch and tasting date not stated",
    "checkedAt": "2026-12-25",
    "sourceName": "The Whiskey Wash · Pete Jeffery",
    "sourceUrl": "https://thewhiskeywash.com/whiskey-reviews/review-compass-box-the-peat-monster-2025/",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Creamy texture, integrated peat, ripe mango and pineapple, with a delicate floral accent."
      },
      {
        "stage": "Aroma",
        "line": "Peach, gentle coastal smoke, salted butter and meringue."
      },
      {
        "stage": "Finish",
        "line": "Long, sweet smoke builds alongside fruit sweets and a savory smoked-meat accent."
      }
    ]
  },
  "laurent-perrier-brut-champagne": {
    "family": "Wine",
    "name": "Laurent-Perrier La Cuvee Brut Champagne NV",
    "sampleYear": null,
    "dateLabel": "October 4, 2024 tasting · La Cuvée Brut NV Champagne, 12%; disgorgement not stated",
    "checkedAt": "2026-12-25",
    "sourceName": "Falstaff · Peter Moser and panel",
    "sourceUrl": "https://www.falstaff.com/en/wines/champagne-laurent-perrier-champagne-laurent-perrier-la-cuvee-brut-nv-1",
    "rows": [
      {
        "stage": "Palate",
        "line": "Slender impression with subtle acidity and gentle fruit sweetness."
      },
      {
        "stage": "Aroma",
        "line": "A faint tobacco edge, roasted touches, meadow herbs, nutty depth and mandarin peel."
      },
      {
        "stage": "Finish",
        "line": "Developed floral-honey aftertaste."
      }
    ]
  },
  "laurent-perrier-rose-brut": {
    "family": "Wine",
    "name": "Laurent-Perrier Cuvee Rose Brut Champagne NV",
    "sampleYear": null,
    "dateLabel": "June 12, 2026 tasting · Cuvée Rosé Brut NV Champagne, 12% listed; disgorgement not stated",
    "checkedAt": "2026-12-25",
    "sourceName": "Falstaff · Benjamin Herzog, Dominik Vombach, Peter Moser and panel",
    "sourceUrl": "https://www.falstaff.com/en/wines/laurent-perrier-cuvee-rose",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Silky, juicy red-berry impression with delicate mineral character and fine structure."
      },
      {
        "stage": "Aroma",
        "line": "Preserved cherries, wild berries, sponge cake and candied mandarin peel."
      },
      {
        "stage": "Finish",
        "line": "Persistent, delicate extract sweetness."
      }
    ]
  },
  "taittinger": {
    "family": "Wine",
    "name": "Taittinger Brut Reserve Champagne NV",
    "sampleYear": null,
    "dateLabel": "September 30, 2022 tasting · Brut Réserve NV Champagne, 12.5%; disgorgement not stated",
    "checkedAt": "2026-12-25",
    "sourceName": "Falstaff · Gerhild Burkhard, Anne Krebiehl MW, Peter Moser",
    "sourceUrl": "https://www.falstaff.com/en/wines/champagne-taittinger-champagne-taittinger-reserve-brut-nv",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Medium body; balanced acidity with a mildly sweet impression."
      },
      {
        "stage": "Aroma",
        "line": "Floral lime blossom, meadow herbs, citrus and pineapple."
      },
      {
        "stage": "Finish",
        "line": "Moderately long, with sweet apple lingering."
      }
    ]
  },
  "santa-margherita": {
    "family": "Wine",
    "name": "Santa Margherita Pinot Grigio",
    "sampleYear": "2024",
    "dateLabel": "June 2026 tasting · 2024 Valdadige Pinot Grigio, Canadian 1.5 L listing, 12.5%; sample format and venue vintage unconfirmed",
    "checkedAt": "2026-12-25",
    "sourceName": "Natalie MacLean community review · Deborah Podurgiel, certified sommelier",
    "sourceUrl": "https://www.nataliemaclean.com/wine-reviews/santa-margherita-pinot-grigio-2024/357086",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Dry, medium body with a smooth texture; crisp lime peel, white floral notes, mineral accents and white pepper."
      }
    ]
  },
  "martin-ray": {
    "family": "Wine",
    "name": "Martin Ray Cabernet Sauvignon",
    "sampleYear": "2023",
    "dateLabel": "September 1, 2026 issue · 2023 Napa Valley Cabernet Sauvignon, 14.5%; actual tasting date and venue vintage unconfirmed",
    "checkedAt": "2026-12-25",
    "sourceName": "Wine Enthusiast · Elaine Chukan Brown",
    "sourceUrl": "https://www.wineenthusiast.com/buying-guide/martin-ray-2023-cabernet-sauvignon-napa-valley/",
    "rows": [
      {
        "stage": "Palate",
        "line": "Ample flavor and lively tannins, balanced fruit, savor and earth, with cassis and dark cocoa."
      },
      {
        "stage": "Aroma",
        "line": "Fennel flower, blackcurrant and cassis, dark chocolate and gunmetal."
      },
      {
        "stage": "Finish",
        "line": "Long and persistent; the dark fruit, herbal, cocoa and mineral impressions carry through."
      }
    ]
  },
  "old-forester-house-bourbon": {
    "family": "Whiskey",
    "name": "Old Forester House Bourbon",
    "sampleYear": null,
    "dateLabel": "September 10, 2025 review · Old Forester Classic 86 proof example (43%); producer-provided sample; venue variant and proof unconfirmed",
    "checkedAt": "2026-12-25",
    "sourceName": "Breaking Bourbon · Jordan Moskal",
    "sourceUrl": "https://www.breakingbourbon.com/review/old-forester-classic-86-proof-bourbon",
    "rows": [
      {
        "stage": "Palate",
        "line": "Brown sugar and dilute vanilla give way to young oak, rye spice, green peppercorn and a little caramel."
      },
      {
        "stage": "Aroma",
        "line": "Light oak and vanilla, with caramel, nutmeg, browned butter, walnut and leather."
      },
      {
        "stage": "Finish",
        "line": "Brief rye-spice warmth, fading vanilla and lightly toasted oak."
      }
    ]
  },
  "old-forester-1910-old-fine-whisky": {
    "family": "Whiskey",
    "name": "Old Forester 1910 Old Fine Whisky",
    "sampleYear": null,
    "dateLabel": "March 11, 2022 review · Old Fine Whisky, 93 proof (46.5%); tasting date not stated",
    "checkedAt": "2026-12-25",
    "sourceName": "Liquor.com · Tony Sachs",
    "sourceUrl": "https://www.liquor.com/old-forester-1910-old-fine-whisky-review-5219206",
    "rows": [
      {
        "stage": "Palate",
        "line": "Charred wood, pepper, honey, berries and caramel, with a banana accent."
      },
      {
        "stage": "Aroma",
        "line": "Dry oak, vanilla, baking spice and toasted bread."
      },
      {
        "stage": "Finish",
        "line": "Lingering dry spice with a smoky edge."
      }
    ]
  },
  "old-forester-1920-prohibition-style": {
    "family": "Whiskey",
    "name": "Old Forester 1920 Prohibition Style",
    "sampleYear": null,
    "dateLabel": "March 11, 2022 review · Prohibition Style, 115 proof (57.5%); tasting date not stated",
    "checkedAt": "2026-12-25",
    "sourceName": "Liquor.com · Tony Sachs",
    "sourceUrl": "https://www.liquor.com/old-forester-1920-prohibition-style-bourbon-review-5219193",
    "rows": [
      {
        "stage": "Palate",
        "line": "Vanilla custard and caramelized sugar contrast with oak and cherry candy."
      },
      {
        "stage": "Aroma",
        "line": "Caramel, vanilla, pear and dark cherry with gentle wood."
      },
      {
        "stage": "Finish",
        "line": "Prolonged dry char and tobacco."
      }
    ]
  },
  "corazon-tequila-blanco": {
    "family": "Spirit",
    "name": "Corazón Tequila Blanco",
    "sampleYear": null,
    "dateLabel": "April 3, 2024 review · Single Estate Blanco, NOM 1103, 40%; tasting date not stated",
    "checkedAt": "2026-12-25",
    "sourceName": "Best Tasting Spirits · Jeff Ellingson",
    "sourceUrl": "https://www.besttastingspirits.com/review-corazon-blanco-single-estate-tequila/",
    "rows": [
      {
        "stage": "Palate",
        "line": "Sweet cooked-agave impression, lime and orange, rising to ripe pineapple."
      },
      {
        "stage": "Aroma",
        "line": "Cooked agave, zucchini, grilled pineapple, chile and pepper; later tangerine."
      },
      {
        "stage": "Finish",
        "line": "Pepper, earthier agave, lime and orange zest."
      }
    ]
  },
  "titos-handmade-vodka": {
    "family": "Spirit",
    "name": "Tito's Handmade Vodka",
    "sampleYear": null,
    "dateLabel": "August 16, 2023 tasting-panel review · Tito's Handmade Vodka, 40%; tasting date not stated",
    "checkedAt": "2026-12-25",
    "sourceName": "Liquor.com · Tony Abou-Ganim, LP O’Brien, Julie Reiner",
    "sourceUrl": "https://www.liquor.com/titos-handmade-vodka-review-7644401",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Full body, creamy texture; corn sweetness, vanilla, pepper and pineapple."
      },
      {
        "stage": "Aroma",
        "line": "Cornbread, cereal, vanilla, fennel and lemon."
      },
      {
        "stage": "Finish",
        "line": "Warm, with lingering pepper, toffee and toasted hazelnut."
      }
    ]
  },
  'bulleit-95-rye': {
    family:'Whiskey', name:'Bulleit 95 Rye', sampleYear:null, dateLabel:'September 26, 2026 review · standard 95% rye; sample proof and tasting date not stated', checkedAt:'2026-12-25',
    sourceName:'The Whiskey Wash · Phil Dwyer',
    sourceUrl:'https://thewhiskeywash.com/whiskey-reviews/review-bulleit-small-batch-rye-whiskey-review-2026/',
    rows:[
      {stage:'Palate',line:'Initial spice recedes into mint, dill, vanilla and toffee, with a briny, salty impression.'},
      {stage:'Aroma',line:'Fresh mint and herbs, pickled peppercorn and mint toffee.'},
      {stage:'Finish',line:'Savory dill and peppercorn brine with sweet mint and a faint jalapeño-like accent.'},
    ],
  },
  'elijah-craig-straight-rye': {
    family:'Whiskey', name:'Elijah Craig Straight Rye', sampleYear:'2025', dateLabel:'July 22, 2025 · 47% standard Kentucky Straight Rye sample', checkedAt:'2026-12-25',
    sourceName:'Beverage Testing Institute',
    sourceUrl:'https://www.tastings.com/Spirits-Review/Elijah-Craig-Kentucky-Straight-Rye-Whiskey-USA-94-Proof-08-04-2025.aspx',
    rows:[
      {stage:'Texture / palate',line:'Full body; cola, walnut-butter and orchard-fruit impressions.'},
      {stage:'Aroma',line:'Spiced oatmeal, biscotti, caramelized banana and seasoned nuts.'},
      {stage:'Finish',line:'Cola, walnut-butter and orchard fruit carry through a lasting finish.'},
    ],
  },
  'michters-us1-single-barrel-straight-rye': {
    family:'Whiskey', name:"Michter's US*1 Single Barrel Straight Rye", sampleYear:'2025', dateLabel:'November 29, 2025 · 42.4% 0.7 L single-barrel sample; barrel not stated', checkedAt:'2026-12-25',
    sourceName:'Falstaff · Alexander Thürer, Roland Graf, Erhard Ruthner',
    sourceUrl:'https://www.falstaff.com/en/spirits/michters-distillery-llc',
    rows:[
      {stage:'Texture / palate',line:'Full body; mellow sweetness balances rye spice, fresh oak, vanilla, a touch of pepper and toffee.'},
      {stage:'Aroma',line:'Gentle rye spice, a nutty accent, caramel, vanilla and honey with a fresh impression.'},
      {stage:'Finish',line:'Long, cohesive ending.'},
    ],
  },
  'sazerac-18-year-rye': {
    family:'Whiskey', name:'Sazerac 18 Year Rye', sampleYear:'2025', dateLabel:'November 28, 2025 review · October 2025 annual release, 90 proof · producer-provided sample', checkedAt:'2026-12-25',
    sourceName:'Breaking Bourbon · Nick Beiter',
    sourceUrl:'https://www.breakingbourbon.com/review/sazerac-18-year-2025',
    rows:[
      {stage:'Palate',line:'Oak maturity and baking spice balanced by ripe plum, raisin, apricot and pale grape.'},
      {stage:'Aroma',line:'Seasoned oak, rye spice, leather, plum, dried grapes and vanilla cake.'},
      {stage:'Finish',line:'Easing spice, nutmeg and cinnamon sugar with mature wood and leather.'},
    ],
  },
  'thomas-h-handy-sazerac-rye': {
    family:'Whiskey', name:'Thomas H. Handy Sazerac Rye', sampleYear:'2025', dateLabel:'November 28, 2025 review · October 2025 annual release, 129.8 proof · producer-provided sample; venue release unconfirmed', checkedAt:'2026-12-25',
    sourceName:'Breaking Bourbon · Nick Beiter',
    sourceUrl:'https://www.breakingbourbon.com/review/thomas-h-handy-2025',
    rows:[
      {stage:'Palate',line:'Pronounced rye spice, peppery oak, raisin and cane-sugar sweetness, with a rich impression.'},
      {stage:'Aroma',line:'Strong baking spices and cinnamon, golden raisin and burnt-sugar custard, with warmth.'},
      {stage:'Finish',line:'Fading baking spice, charred wood, vanilla custard, toasted mint and persistent warmth.'},
    ],
  },
  'bacardi-superior-rum': {
    family:'Spirit', name:'BACARDÍ Superior Rum', sampleYear:'2026', dateLabel:'October 29, 2026 · 40% Puerto Rico Superior sample; venue label required', checkedAt:'2026-12-25',
    sourceName:'Beverage Testing Institute',
    sourceUrl:'https://www.tastings.com/Spirits-Review/Bacardi-Superior-White-Rum-Puerto-Rico-11-01-2026.aspx',
    rows:[
      {stage:'Texture / palate',line:'Dry, light-to-medium body with toasted coconut, vanilla and a peppery, pungent edge.'},
      {stage:'Aroma',line:'Toasted coconut, vanilla fondant and peppered poached-fruit impressions.'},
      {stage:'Finish',line:'Brisk, hot ending with creamy vanilla candy, chalk, a fuel-like note, chile and grassy cane.'},
    ],
  },
  'planteray-3-stars': {
    family:'Spirit', name:'Planteray 3 Stars', sampleYear:'2026', dateLabel:'November 23, 2026 · 41.2% 3 Stars sample', checkedAt:'2026-12-25',
    sourceName:'Difford’s Guide · Simon Difford',
    sourceUrl:'https://www.diffordsguide.com/beer-wine-spirits/2552/planteray-3-stars-rum',
    rows:[
      {stage:'Texture / palate',line:'Light-to-medium body, milk-chocolate fudge and vanilla custard, with traces of toffee, white pepper and cardamom.'},
      {stage:'Aroma',line:'Toffee, cocoa and tropical fruit, including very ripe banana, with vanilla soda and spun-sugar impressions.'},
      {stage:'Finish',line:'Vanilla fudge and Brazil nut-like notes with gentle spice.'},
    ],
  },
  'ron-zacapa-no-23': {
    family:'Spirit', name:'Ron Zacapa No. 23', sampleYear:'2025', dateLabel:'April 22, 2025 · 40% Solera Gran Reserva No. 23 sample; venue label required', checkedAt:'2026-12-25',
    sourceName:'Beverage Testing Institute',
    sourceUrl:'https://www.tastings.com/Spirits-Review/Ron-Zacapa-Solera-Gran-Reserva-No-23-Rum-Guatemala-05-01-2025.aspx',
    rows:[
      {stage:'Texture / palate',line:'Fruity-sweet, lightly tannic medium body; maple, black tea, dark cocoa and orange impressions.'},
      {stage:'Aroma',line:'Maple, violets, dark chocolate cake and spiced tree fruit, with leather and tobacco.'},
      {stage:'Finish',line:'Very prolonged, with black-tea grip, bitter chocolate, oatmeal biscuit, raisin toast, green apple and tobacco.'},
    ],
  },
  'planteray-stiggins-fancy-pineapple': {
    family:'Spirit', name:'Planteray Stiggins’ Fancy Pineapple', sampleYear:null, dateLabel:'2025 World Rum Awards · 40% judged sample; exact tasting date not stated', checkedAt:'2026-12-25',
    sourceName:'World Rum Awards · 2025 tasting panel',
    sourceUrl:'https://www.worldrumawards.com/winner-rum/style-winner-56926-world-rum-awards-2025',
    rows:[
      {stage:'Palate',line:'Coconut-like and juicy pineapple impressions, gently tart with a dry wood accent.'},
      {stage:'Aroma',line:'Soft fruit notes of pineapple, banana and pear.'},
    ],
  },
  'diplomatico-reserva-exclusiva': {
    family:'Spirit', name:'Diplomático Reserva Exclusiva', sampleYear:null, dateLabel:'December 15, 2025 review · 40% US reference; exact sample date not stated', checkedAt:'2026-12-25',
    sourceName:'Got Rum? Magazine · Paul Senft',
    sourceUrl:'https://www.gotrum.com/rumreviews/angels-share-rum-reviews/ron-diplomatico-reserva-exclusiva/',
    rows:[
      {stage:'Palate',line:'Brown sugar, prunes and toffee, with anise, candied orange, mocha, curry-like spice, charred oak and tobacco.'},
      {stage:'Aroma',line:'Caramelized vanilla, sweet dried plum, milk chocolate, scorched wood and dark cherry.'},
      {stage:'Finish',line:'Lingering sweet-spicy character with a mineral impression.'},
    ],
  },
  'sailor-jerry-spiced-rum': {
    family:'Spirit', name:'Sailor Jerry Spiced Rum', sampleYear:null, dateLabel:'2025 IWSC · 40% 700 mL judged market sample (not the catalog’s 46% product reference); exact tasting date not stated', checkedAt:'2026-12-25',
    sourceName:'International Wine & Spirit Competition · 2025 tasting panel',
    sourceUrl:'https://www.iwsc.net/results/detail/162058/sailor-jerry-spiced-rum',
    rows:[
      {stage:'Texture / palate',line:'Creamy texture with honey-like sweetness.'},
      {stage:'Aroma',line:'Cocoa and bitter orange impressions.'},
    ],
  },
  'basil-hayden': {
    family:'Whiskey', name:'Basil Hayden', sampleYear:null, dateLabel:'January 3, 2025 review · 40% standard bourbon · producer-provided sample; sample date not stated', checkedAt:'2026-12-25',
    sourceName:'Breaking Bourbon · Eric Hasman',
    sourceUrl:'https://www.breakingbourbon.com/review/basil-hayden-bourbon',
    rows:[
      {stage:'Texture / palate',line:'Thin body; oak sweetness and vanilla, with honeyed raisin and a touch of peach.'},
      {stage:'Aroma',line:'Caramel, candy-corn sweetness, fresh squash and red fruit; faint tea and raisin.'},
      {stage:'Finish',line:'Dry oak bitterness and spice, with fleeting fruit and a copper-like edge.'},
    ],
  },
  'woodford-reserve-kentucky-straight-bourbon-whiskey': {
    family:'Whiskey', name:'Woodford Reserve Kentucky Straight Bourbon Whiskey', sampleYear:null, dateLabel:'March 21, 2025 review · 45.2% Distiller’s Select, bottle 6469, label batch 0208 · producer-provided sample; sample date not stated', checkedAt:'2026-12-25',
    sourceName:'Breaking Bourbon · Jordan Moskal',
    sourceUrl:'https://www.breakingbourbon.com/review/woodford-reserve-distillers-select-bourbon-2025',
    rows:[
      {stage:'Texture / palate',line:'Light, watery texture with crushed orange, oak, rye spice and a little vanilla.'},
      {stage:'Aroma',line:'Toasty wood, caramel and vanilla; hazelnut, baking cocoa, honey and orange peel.'},
      {stage:'Finish',line:'Green peppercorn, dry wood, leather and faint tobacco; rye spice persists.'},
    ],
  },
  'makers-mark': {
    family:'Whiskey', name:"Maker's Mark", sampleYear:null, dateLabel:'September 18, 2024 review · 45% standard Maker’s Mark · producer-provided sample; sample date not stated', checkedAt:'2026-12-25',
    sourceName:'Breaking Bourbon · Nick Beiter',
    sourceUrl:'https://www.breakingbourbon.com/review/makers-mark-bourbon',
    rows:[
      {stage:'Texture / palate',line:'Sweet caramel and vanilla, cinnamon, dark cherry and toasted oak, with slight astringency toward the end.'},
      {stage:'Aroma',line:'Caramelized sugar, brown sugar and vanilla with a restrained floral note.'},
      {stage:'Finish',line:'Cinnamon overtakes the sweeter core, bringing citrus, barrel char and mature oak.'},
    ],
  },
  'buffalo-trace-bourbon': {
    family:'Whiskey', name:'Buffalo Trace Bourbon', sampleYear:null, dateLabel:'July 24, 2024 review · 45% standard bourbon · producer-provided sample; sample date not stated', checkedAt:'2026-12-25',
    sourceName:'Breaking Bourbon · Nick Beiter',
    sourceUrl:'https://www.breakingbourbon.com/review/buffalo-trace-bourbon',
    rows:[
      {stage:'Texture / palate',line:'Brown-sugar and honey sweetness, vanilla, caramel and summer fruit, with leather and oak; gentle warming spice develops.'},
      {stage:'Aroma',line:'Light honey, vanilla and caramel scents with orange rind, apricot and leather.'},
      {stage:'Finish',line:'Short-to-medium finish; fading fruit, caramel and honey, with restrained spice and more noticeable oak.'},
    ],
  },
  'four-roses-small-batch': {
    family:'Whiskey', name:'Four Roses Small Batch', sampleYear:null, dateLabel:'April 20, 2025 review · 45% Small Batch; sample date and acquisition not specified', checkedAt:'2026-12-25',
    sourceName:'The Whiskey Wash · Phil Dwyer',
    sourceUrl:'https://thewhiskeywash.com/bourbon/bourbon-review-four-roses-small-batch-bourbon/',
    rows:[
      {stage:'Texture / palate',line:'Soft, silk-like texture; butter and caramel precede rye spice, mint, cherry and baked vanilla.'},
      {stage:'Aroma',line:'Browned-butter biscuits, molasses, mint and cherry, with nutmeg, creamy cocoa and coffee.'},
      {stage:'Finish',line:'A sweet impression with cinnamon and nutmeg, dried raisin, dark chocolate and a sherry-like nuance.'},
    ],
  },
  'elijah-craig-small-batch': {
    family:'Whiskey', name:'Elijah Craig Small Batch', sampleYear:'2025', dateLabel:'July 21, 2025 · 47% panel sample; prose and table differ on finish duration', checkedAt:'2026-12-25',
    sourceName:'Beverage Testing Institute',
    sourceUrl:'https://www.tastings.com/Spirits-Review/Elijah-Craig-Small-Batch-Kentucky-Straight-Bourbon-Whiskey-USA-94-Proof-08-02-2025.aspx',
    rows:[
      {stage:'Texture / palate',line:'Full body and buttery texture with pecan-pie and red-fruit impressions, white chocolate, lychee, orange and ginger-turmeric spice.'},
      {stage:'Aroma',line:'Caramelized apple, buttery oats, stone fruit and raspberry, with a savory fat-like accent.'},
      {stage:'Finish',line:'Pecan, fruit and ginger-like spice carry through the ending.'},
    ],
  },
  'abita-purple-haze': {
    family:'Beer', name:'Abita Purple Haze', sampleYear:null, dateLabel:'Revised Purple Haze · May 23, 2025 review, updated May 14, 2026 · 4.2% reference; sample date not stated', checkedAt:'2026-12-25',
    sourceName:'The Beer Connoisseur · John C. Tull, BJCP judge',
    sourceUrl:'https://beerconnoisseur.com/beer/purple-haze-2025/',
    rows:[
      {stage:'Texture / palate',line:'Pronounced raspberry flavor over reserved malt; lightly astringent mouthfeel.'},
      {stage:'Aroma',line:'Intense raspberry with a faint woody, fruit-pith character.'},
      {stage:'Finish',line:'A slight tannic pucker gives a dry impression.'},
    ],
  },
  'voodoo-ranger': {
    family:'Beer', name:'Voodoo Ranger Juicy Haze IPA', sampleYear:null, dateLabel:'October 23, 2024 packaged-beer review · 7.5% reference; sample date not stated', checkedAt:'2026-12-25',
    sourceName:'VinePair · Pete O’Connell',
    sourceUrl:'https://vinepair.com/articles/new-belgium-voodoo-ranger-ipas-tasted-and-ranked/',
    rows:[
      {stage:'Palate',line:'The reviewer found it somewhat sweeter than the flagship IPA sample.'},
      {stage:'Aroma',line:'Dank, mothball-like note with bubblegum and banana impressions.'},
    ],
  },
  'bud-light': {
    family:'Beer', name:'Bud Light', sampleYear:null, dateLabel:'May 12, 2026 packaged-beer review · sample date and ABV not stated', checkedAt:'2026-12-25',
    sourceName:'The Takeout · Sam Skopp',
    sourceUrl:'https://www.thetakeout.com/2168243/most-popular-light-beers-america-ranked/',
    rows:[
      {stage:'Texture / palate',line:'Subtle hops, biscuit-like malt, pronounced fizz.'},
      {stage:'Finish',line:'Lingering biscuit-like malt.'},
    ],
  },
  'corona-light': {
    family:'Beer', name:'Corona Light', sampleYear:null, dateLabel:'May 12, 2026 packaged-beer review · sample date and ABV not stated', checkedAt:'2026-12-25',
    sourceName:'The Takeout · Sam Skopp',
    sourceUrl:'https://www.thetakeout.com/2168243/most-popular-light-beers-america-ranked/',
    rows:[
      {stage:'Texture / palate',line:'Grainy malt, mild hops, abundant carbonation; lime-like impression.'},
    ],
  },
  'michelob-ultra': {
    family:'Beer', name:'Michelob ULTRA', sampleYear:null, dateLabel:'May 12, 2026 packaged-beer review · sample date and ABV not stated', checkedAt:'2026-12-25',
    sourceName:'The Takeout · Sam Skopp',
    sourceUrl:'https://www.thetakeout.com/2168243/most-popular-light-beers-america-ranked/',
    rows:[
      {stage:'Texture / palate',line:'Faint hop bitterness, forceful carbonation.'},
    ],
  },

  'far-niente': {
    family:'Wine', name:'Far Niente Chardonnay', sampleYear:null, dateLabel:'2024 Napa Valley vintage · September 1, 2026 issue · 14.3% reference; sample date not stated', checkedAt:'2026-12-25',
    sourceName:'Wine Enthusiast · Tom R. Capo',
    sourceUrl:'https://www.wineenthusiast.com/buying-guide/far-niente-2024-chardonnay-napa-valley/',
    rows:[
      {stage:'Palate',line:'Pineapple and apricot, toasted almond, lemon balm and ginger; lively citrus acidity.'},
      {stage:'Aroma',line:'Fresh apple and Meyer lemon, with thyme and white blossom impressions.'},
      {stage:'Finish',line:'Generous close sustained by bright acidity.'},
    ],
  },
  'chalk-hill': {
    family:'Wine', name:'Chalk Hill Chardonnay', sampleYear:null, dateLabel:'2023 Sonoma Coast vintage only · September 1, 2025 issue · 14.2% reference; venue bottling unconfirmed; sample date not stated', checkedAt:'2026-12-25',
    sourceName:'Wine Enthusiast · Tom R. Capo',
    sourceUrl:'https://www.wineenthusiast.com/buying-guide/chalk-hill-2023-chardonnay-sonoma-coast/',
    rows:[
      {stage:'Palate',line:'Green apple, baking spice and white floral impressions.'},
      {stage:'Aroma',line:'Roasted pear and pineapple with cinnamon and flaky pastry impressions.'},
      {stage:'Finish',line:'Toasted spice and lemon pith linger.'},
    ],
  },
  'wither-hills': {
    family:'Wine', name:'Wither Hills Sauvignon Blanc', sampleYear:null, dateLabel:'2025 Marlborough vintage · May 23 review (review year not stated) · 13% reference; sample date not stated',checkedAt:'2026-12-25',
    sourceName:'Wine Writer · Sammy Wilkinson',
    sourceUrl:'https://www.thewinewriter.com/reviews/wither-hills-sauvignon-blanc-2025',
    rows:[
      {stage:'Texture / palate',line:'Broad, mouth-filling palate with ripe citrus and pineapple, a chalk-like texture and lively tension.'},
      {stage:'Aroma',line:'White flowers, creamy nuance, lemon peel, yellow grapefruit, green pepper, basil and sea-air character.'},
      {stage:'Finish',line:'Freshness carries through with a fine mineral impression.'},
    ],
  },
  'josh-cellars': {
    family:'Wine', name:'Josh Cellars Cabernet Sauvignon', sampleYear:null, dateLabel:'2022 Lodi vintage · April 1, 2026 issue · 14% reference; sample date not stated',checkedAt:'2026-12-25',
    sourceName:'Wine Enthusiast · Tonya Pitts',
    sourceUrl:'https://www.wineenthusiast.com/buying-guide/josh-cellars-2022-cabernet-sauvignon-lodi/',
    rows:[
      {stage:'Palate',line:'Blackberry and boysenberry with vanilla cream, nutmeg and mocha accents.'},
      {stage:'Aroma',line:'Ripe dark berries, sage and coriander with a floral edge and toasted oak.'},
      {stage:'Finish',line:'Silky tannins at the close.'},
    ],
  },
  'caymus': {
    family:'Wine', name:'Caymus Napa Valley Cabernet Sauvignon', sampleYear:null, dateLabel:'2023 Napa Valley vintage · November 9, 2025 review · ABV not stated; sample date not stated',checkedAt:'2026-12-25',
    sourceName:'Ken’s Wine Guide · tasting panel',
    sourceUrl:'https://www.kenswineguide.com/wine_review/Caymus-2023-Napa-Valley-Cabernet-Sauvignon',
    rows:[
      {stage:'Texture / palate',line:'Full body, rounded smooth mouthfeel and integrated, moderately high acidity; concentrated black cherry and cedar, cola, licorice, toffee, clove and menthol accents.'},
      {stage:'Aroma',line:'Restrained black licorice and cherry cola with hints of violet, tobacco and chocolate.'},
      {stage:'Finish',line:'Fine tannins persist pleasantly.'},
    ],
  },

  'veuve-clicquot-rose': {
    family:'Wine', name:'Veuve Clicquot Rose Brut Champagne NV', sampleYear:null, dateLabel:'NV · February 1, 2026 issue · 12.5% reference; sample date not stated', checkedAt:'2026-12-25',
    sourceName:'Wine Enthusiast · Anna-Christina Cabrales',
    sourceUrl:'https://www.wineenthusiast.com/buying-guide/veuve-clicquot-ponsardin-nv-brut-rose-champagne-blend-champagne/',
    rows:[
      {stage:'Palate',line:'Brisk, fresh opening.'},
      {stage:'Aroma',line:'Pink Lady apple, citrus peel and crushed-stone impression; hibiscus develops with air.'},
      {stage:'Finish',line:'Mineral close with a white tea nuance.'},
    ],
  },
  'moet-chandon': {
    family:'Wine', name:'Moet & Chandon Imperial Brut Champagne NV', sampleYear:null, dateLabel:'NV · December 1, 2024 issue · 12% reference; sample date not stated', checkedAt:'2026-12-25',
    sourceName:'Wine Enthusiast · Roger Voss',
    sourceUrl:'https://www.wineenthusiast.com/buying-guide/moet-chandon-brut-imperial-champagne/',
    rows:[
      {stage:'Texture / palate',line:'Soft, dry impression with lively white fruit and a slight mature, toasty note.'},
      {stage:'Aroma',line:'Light toast character.'},
    ],
  },
  'belle-glos-clark-telephone': {
    family:'Wine', name:'Belle Glos Clark & Telephone Pinot Noir', sampleYear:null, dateLabel:'Santa Maria Valley 2023 vintage · December 31, 2024 issue · 14.9% reference; sample date not stated', checkedAt:'2026-12-25',
    sourceName:'Wine Enthusiast · Matt Kettmann',
    sourceUrl:'https://www.wineenthusiast.com/buying-guide/belle-glos-2023-clark-telephone-pinot-noir-santa-maria-valley/',
    rows:[
      {stage:'Texture / palate',line:'Dense, bold mouthfeel; cooked blackberry, coffee cake and cinnamon pastry impressions.'},
      {stage:'Aroma',line:'Ripe boysenberry, elderberry, cola and root beer.'},
    ],
  },
  'abstract': {
    family:'Wine', name:'Orin Swift Abstract', sampleYear:null, dateLabel:'California 2024 vintage · July 1, 2026 issue · 15.3% reference; sample date not stated', checkedAt:'2026-12-25',
    sourceName:'Wine Enthusiast · Tonya Pitts',
    sourceUrl:'https://www.wineenthusiast.com/buying-guide/orin-swift-2024-abstract-red-blend-california/',
    rows:[
      {stage:'Texture / palate',line:'Full body with bramble-like blackberry, sarsaparilla and cola.'},
      {stage:'Aroma',line:'Boysenberry, blueberry, bayberry and dried flowers.'},
      {stage:'Finish',line:'Orange peel nuance.'},
    ],
  },
  '8-years-in-the-desert': {
    family:'Wine', name:'Orin Swift 8 Years in the Desert', sampleYear:null, dateLabel:'California 2023 vintage · December 31, 2025 issue · 15.6% reference; sample date not stated', checkedAt:'2026-12-25',
    sourceName:'Wine Enthusiast Buying Guide · Tonya Pitts (p. 14)',
    sourceUrl:'https://www.wineenthusiast.com/wp-content/uploads/2025/11/BOY2025_ABG_R2-1.pdf#page=14',
    rows:[
      {stage:'Texture / palate',line:'Boysenberry, cola and clove flavors with silky tannins and mineral impressions.'},
      {stage:'Aroma',line:'Blackberry, cassis, vanilla spice, cocoa and dried floral potpourri.'},
    ],
  },

  'kim-crawford': {
    family:'Wine', name:'Kim Crawford Sauvignon Blanc', sampleYear:'2025', dateLabel:'2024 vintage · tasted September 11, 2025 · 13.5% reference sample', checkedAt:'2026-12-25',
    sourceName:'Beverage Testing Institute',
    sourceUrl:'https://www.tastings.com/Wine-Review/Kim-Crawford-2024-Sauvignon-Blanc-Marlborough-New-Zealand-11-18-2025.aspx',
    rows:[
      {stage:'Texture / palate',line:'Supple, bright medium-to-full body; passionfruit, grapefruit, Meyer lemon and yellow pepper.'},
      {stage:'Aroma',line:'Passionfruit, grapefruit, Meyer lemon and yellow pepper, also noted on the palate.'},
      {stage:'Finish',line:'Smooth, medium-long close suggesting grapefruit sorbet and peach.'},
    ],
  },
  'meiomi': {
    family:'Wine', name:'Meiomi Pinot Noir', sampleYear:null, dateLabel:'2023 vintage · December 31, 2025 issue · 14.5% reference; sample date not stated', checkedAt:'2026-12-25',
    sourceName:'Wine Enthusiast · Tonya Pitts',
    sourceUrl:'https://www.wineenthusiast.com/buying-guide/meiomi-2023-meiomi-2023-pinot-noir-pinot-noir-california/',
    rows:[
      {stage:'Palate',line:'Dark cherry, loganberry, vanilla and mocha.'},
      {stage:'Aroma',line:'Fresh raspberry and red plum with coriander and mushroom nuances.'},
      {stage:'Finish',line:'Juicy fruit and a dry tannin impression.'},
    ],
  },
  'perrier-jouet': {
    family:'Wine', name:'Perrier-Jouet Grand Brut Champagne NV', sampleYear:null, dateLabel:'NV · October 1, 2024 issue · 12.5% reference; sample date not stated', checkedAt:'2026-12-25',
    sourceName:'Wine Enthusiast · Roger Voss',
    sourceUrl:'https://www.wineenthusiast.com/buying-guide/perrier-jouet-nv-grand-brut-champagne-454075/',
    rows:[
      {stage:'Texture / palate',line:'Lively mouthfeel and crisp acidity, with gentle white fruit and citrus flavors.'},
    ],
  },
  'veuve-clicquot-yellow-label': {
    family:'Wine', name:'Veuve Clicquot Yellow Label Brut Champagne NV', sampleYear:null, dateLabel:'NV · December 1, 2024 issue · 12.5% reference; sample date not stated', checkedAt:'2026-12-25',
    sourceName:'Wine Enthusiast · Roger Voss',
    sourceUrl:'https://www.wineenthusiast.com/buying-guide/veuve-clicquot-ponsardin-brut-yellow-label-champagne/',
    rows:[
      {stage:'Texture / palate',line:'Soft, fruit-forward palate.'},
      {stage:'Aroma',line:'White fruit and floral notes.'},
    ],
  },
  'darioush': {
    family:'Wine', name:'Darioush Signature Cabernet Sauvignon', sampleYear:null, dateLabel:'2021 vintage · April 1, 2025 issue · 15.4% reference; sample date not stated', checkedAt:'2026-12-25',
    sourceName:'Wine Enthusiast · Elaine Chukan Brown',
    sourceUrl:'https://www.wineenthusiast.com/buying-guide/darioush-2021-signature-cabernet-sauvignon-cabernet-sauvignon-napa-valley/',
    rows:[
      {stage:'Texture / palate',line:'Robust, succulent full body; the review notes dark fruit and abundant spice across aroma and flavor.'},
      {stage:'Finish',line:'Extended finish with a mineral impression.'},
    ],
  },

  'don-julio-1942': {
    family:'Spirit', name:'Don Julio 1942', sampleYear:null, dateLabel:'Fall 2025 competition report · sample date and proof not stated', checkedAt:'2026-12-25',
    sourceName:'NY International Spirits Competition trade panel',
    sourceUrl:'https://read.epgmediallc.com/beverage-dynamics-fall-2025/0844531001757448488/article/tequila-review',
    rows:[
      {stage:'Texture / palate',line:'Velvety coating sensation, with tropical fruit and dark cocoa nuances.'},
      {stage:'Aroma',line:'Caramelized agave, with cinnamon and vanilla accents.'},
      {stage:'Finish',line:'Soft, smooth vanilla and oak close.'},
    ],
  },
  'del-maguey-tobala': {
    family:'Spirit', name:'Del Maguey Tobalá', sampleYear:null, dateLabel:'Fall 2025 competition report · sample date and proof not stated', checkedAt:'2026-12-25',
    sourceName:'NY International Spirits Competition trade panel',
    sourceUrl:'https://read.epgmediallc.com/beverage-dynamics-fall-2025/0844531001757448488/article/tequila-review',
    rows:[
      {stage:'Texture / palate',line:'Silky texture, tropical fruit and a peppery accent.'},
      {stage:'Aroma',line:'Earthy smoke intertwined with fruit.'},
      {stage:'Finish',line:'Long, smoky close with gentle sweet-fruit impressions.'},
    ],
  },
  'plymouth-gin': {
    family:'Spirit', name:'Plymouth Gin', sampleYear:null, dateLabel:'May 12, 2026 blind panel report · neat sample; proof not stated', checkedAt:'2026-12-25',
    sourceName:'Bon Appétit tasting panel',
    sourceUrl:'https://www.bonappetit.com/story/best-gin',
    rows:[
      {stage:'Palate',line:'Herbal and savory balance with citrus peel, light pepper and an earthy mineral impression.'},
    ],
  },
  'hendricks-gin': {
    family:'Spirit', name:"Hendrick's Gin", sampleYear:null, dateLabel:'May 12, 2026 blind panel report · neat sample; proof not stated', checkedAt:'2026-12-25',
    sourceName:'Bon Appétit tasting panel',
    sourceUrl:'https://www.bonappetit.com/story/best-gin',
    rows:[
      {stage:'Palate',line:'The panel noted sweetness reminiscent of orange candy.'},
    ],
  },
  'the-botanist-islay-dry-gin': {
    family:'Spirit', name:'The Botanist Islay Dry Gin', sampleYear:null, dateLabel:'May 12, 2026 blind panel report · neat sample; proof not stated', checkedAt:'2026-12-25',
    sourceName:'Bon Appétit tasting panel',
    sourceUrl:'https://www.bonappetit.com/story/best-gin',
    rows:[
      {stage:'Palate',line:'Distinct lemon flavor; some panellists perceived astringency.'},
    ],
  },
  'few-straight-bourbon': {
    family:'Whiskey', name:'FEW Straight Bourbon', sampleYear:'2025', dateLabel:'July 16, 2025 · 46.5% standard bourbon sample', checkedAt:'2026-12-25',
    sourceName:'Beverage Testing Institute',
    sourceUrl:'https://www.tastings.com/Spirits-Review/FEW-Straight-Bourbon-Whiskey-USA-93-Proof-08-02-2025.aspx',
    rows:[
      {stage:'Texture / palate',line:'Velvety, dry medium-to-full body.'},
      {stage:'Finish',line:'Silky medium-long close; caramel, tea, toasted hazelnuts and dried plum.'},
      {stage:'Aroma',line:'Raisins, sweet almond, coriander and praline impressions.'},
    ],
  },
  'patron-silver': {
    family:'Spirit', name:'PATRÓN Silver', sampleYear:null, dateLabel:'May 16, 2025 panel report · room-temperature sample; proof not stated', checkedAt:'2026-12-25',
    sourceName:'Bon Appétit tasting panel',
    sourceUrl:'https://www.bonappetit.com/story/best-tequila-taste-test',
    rows:[
      {stage:'Texture / palate',line:'Gentle, velvety palate; mint, mellow citrus and pepper-like warmth.'},
      {stage:'Finish',line:'Brief, clean close.'},
    ],
  },
  'grey-goose-vodka': {
    family:'Spirit', name:'Grey Goose Vodka', sampleYear:null, updatedAt:'2026-12-08', dateLabel:'Report first published May 2024; updated December 8, 2026 · chilled sample; proof not stated', checkedAt:'2026-12-25',
    sourceName:'Bon Appétit tasting panel',
    sourceUrl:'https://www.bonappetit.com/story/best-vodka-taste-test',
    rows:[
      {stage:'Texture / palate',line:'Soft, velvety texture and a melon-like sake impression when tasted plain and chilled.'},
      {stage:'Aroma',line:'The plain chilled sample had a solvent-like aroma to the panel.'},
    ],
  },
  'svedka-vodka': {
    family:'Spirit', name:'SVEDKA Vodka', sampleYear:null, updatedAt:'2026-12-08', dateLabel:'Report first published May 2024; updated December 8, 2026 · chilled sample, formulation unconfirmed; proof not stated', checkedAt:'2026-12-25',
    sourceName:'Bon Appétit tasting panel',
    sourceUrl:'https://www.bonappetit.com/story/best-vodka-taste-test',
    rows:[
      {stage:'Texture / palate',line:'Full body with buttery, mild texture and little perceived alcohol burn.'},
      {stage:'Aroma',line:'Creamy butter-like impression.'},
    ],
  },
  'ketel-one-vodka': {
    family:'Spirit', name:'Ketel One Vodka', sampleYear:null, updatedAt:'2026-12-08', dateLabel:'Report first published May 2024; updated December 8, 2026 · chilled sample; proof not stated', checkedAt:'2026-12-25',
    sourceName:'Bon Appétit tasting panel',
    sourceUrl:'https://www.bonappetit.com/story/best-vodka-taste-test',
    rows:[
      {stage:'Palate',line:'Dominant pepper impression in the panel tasting.'},
      {stage:'Finish',line:'Long, somewhat harsh close.'},
    ],
  },
  'del-maguey-chichicapa': {
    family:'Spirit', name:'Del Maguey Chichicapa', sampleYear:'2026', dateLabel:'May 29, 2026 · 48% reference sample', checkedAt:'2026-12-25',
    sourceName:'Beverage Testing Institute',
    sourceUrl:'https://www.tastings.com/Spirits-Review/Del-Maguey-Chichicapa-Single-Village-Blanco-Mezcal-Mexico-96-Proof-06-20-2026.aspx',
    rows:[
      {stage:'Texture / palate',line:'Weighty body, described by the reviewer as fat.'},
      {stage:'Finish',line:'Very long; agave sweetness, white pepper, lemon curd and butterscotch.'},
      {stage:'Aroma',line:'Eucalyptus, rain-soaked clay and toasted almond impressions.'},
    ],
  },
  'del-maguey-vida': {
    family:'Spirit', name:'Del Maguey Vida', sampleYear:'2026', dateLabel:'May 20, 2026 · 42% Clásico sample, venue variant unconfirmed', checkedAt:'2026-12-25',
    sourceName:'Beverage Testing Institute',
    sourceUrl:'https://www.tastings.com/Spirits-Review/Del-Maguey-Vida-Clasico-Blanco-Mezcal-Mexico-84-Proof-06-20-2026.aspx',
    rows:[
      {stage:'Texture / palate',line:'Full body, in this Clásico sample specifically.'},
      {stage:'Finish',line:'Agave-led close with ginger, white pepper and melon rind.'},
      {stage:'Aroma',line:'Purple floral notes, stone fruit, coriander and Fuji apple.'},
    ],
  },
  'casamigos-reposado': {
    family:'Spirit', name:'Casamigos Reposado', sampleYear:'2025', dateLabel:'April 29, 2025 · 40% reference sample', checkedAt:'2026-12-25',
    sourceName:'Beverage Testing Institute',
    sourceUrl:'https://www.tastings.com/Spirits-Review/Casamigos-Reposado-Tequila-Mexico-06-17-2025.aspx',
    rows:[
      {stage:'Texture / palate',line:'Rounded medium body with a candied sweetness impression.'},
      {stage:'Finish',line:'Brief and tingling; cocoa drink powder, chocolate cereal and cinnamon.'},
      {stage:'Aroma',line:'White chocolate, cake frosting and mole-like spice.'},
    ],
  },
  'casamigos-anejo': {
    family:'Spirit', name:'Casamigos Añejo', sampleYear:'2025', dateLabel:'May 22, 2025 · 40% reference sample', checkedAt:'2026-12-25',
    sourceName:'Beverage Testing Institute',
    sourceUrl:'https://www.tastings.com/Spirits-Review/Casamigos-Anejo-Tequila-Mexico-06-17-2025.aspx',
    rows:[
      {stage:'Texture / palate',line:'Chewy, dry yet fruity medium body.'},
      {stage:'Finish',line:'Long, tingling and buttery; chocolate-banana pancakes, green banana, caramel and popcorn.'},
      {stage:'Aroma',line:'Vanilla pastry, dark chocolate, red-fruit jam and coconut.'},
    ],
  },
  'fernet-branca': {
    family:'Spirit', name:'Fernet-Branca', sampleYear:'2025', dateLabel:'July 24, 2025 · 39% reference sample', checkedAt:'2026-12-25',
    sourceName:'Beverage Testing Institute',
    sourceUrl:'https://www.tastings.com/Spirits-Review/Fernet-Branca-Amaro-Italy-08-15-2025.aspx',
    rows:[
      {stage:'Texture / palate',line:'Velvety, lively medium-to-full body with fruity sweetness.'},
      {stage:'Finish',line:'Smooth and fairly long; menthol, buckwheat honey, clove and pipe tobacco impressions.'},
      {stage:'Aroma',line:'Mint, dry herbal notes, roasted bitter-orange peel and clove.'},
    ],
  },
  'jim-beam-black': {
    family:'Whiskey', name:'Jim Beam Black', sampleYear:'2025', dateLabel:'July 21, 2025 · 45% seven-year sample', checkedAt:'2026-12-25',
    sourceName:'Beverage Testing Institute',
    sourceUrl:'https://www.tastings.com/Spirits-Review/Jim-Beam-Black-Aged-7-Years-Kentucky-Straight-Bourbon-Whiskey-USA-90-Proof-08-02-2025.aspx',
    rows:[
      {stage:'Texture / palate',line:'Medium-to-full body in this seven-year sample.'},
      {stage:'Finish',line:'Fairly long, recalling corn cereal in milk, cinnamon sweets and ginger.'},
      {stage:'Aroma',line:'Vanilla, damp clay and flour, and bakery pastry.'},
    ],
  },
  'jameson-black-barrel': {
    family:'Whiskey', name:'Jameson Black Barrel', sampleYear:'2026', dateLabel:'May 29, 2026 · 40% reference sample', checkedAt:'2026-12-25',
    sourceName:'Beverage Testing Institute',
    sourceUrl:'https://www.tastings.com/Spirits-Review/Jameson-Black-Barrel-Irish-Blended-Whiskey-Ireland-700-ml-07-02-2026.aspx',
    rows:[
      {stage:'Texture / palate',line:'Full-bodied, with a smooth caramel-led impression.'},
      {stage:'Finish',line:'Long; banana pudding, honey and caramel with sherry-like notes.'},
      {stage:'Aroma',line:'Red berries, nougat, banana loaf and walnut.'},
    ],
  },
  'yellow-spot-12-year': {
    family:'Whiskey', name:'Yellow Spot 12 Year', sampleYear:'2026', dateLabel:'June 17, 2026 · 46% reference sample', checkedAt:'2026-12-25',
    sourceName:'Beverage Testing Institute',
    sourceUrl:'https://www.tastings.com/Spirits-Review/Yellow-Spot-12-Year-Old-Single-Pot-Still-Irish-Whiskey-Ireland-92-Proof-700-ml-07-02-2026.aspx',
    rows:[
      {stage:'Texture / palate',line:'Dry yet fruity medium-to-full body.'},
      {stage:'Finish',line:'Warming and fairly long, with spiced pear, walnut and a trace of saffron.'},
      {stage:'Aroma',line:'Sugar-cookie dough, cider doughnut, butterscotch and an orange-liqueur impression.'},
    ],
  },
  'the-glenlivet-12-year': {
    family:'Whiskey', name:'The Glenlivet 12 Year', sampleYear:'2025', dateLabel:'May 29, 2025 · 40% Distillers’ sample', checkedAt:'2026-12-25',
    sourceName:'Beverage Testing Institute',
    sourceUrl:'https://www.tastings.com/Spirits-Review/The-Glenlivet-12-Year-Distillers-Speyside-Single-Malt-Scotch-Whisky-Scotland-07-03-2025.aspx',
    rows:[
      {stage:'Texture / palate',line:'Supple and lively with a fruity medium-to-full body.'},
      {stage:'Finish',line:'Fairly long and tingling, with apricot, flavored butter, rooibos and dried fig.'},
      {stage:'Aroma',line:'Oats, heather honey, banana-nut loaf and walnut oil.'},
    ],
  },
  'the-glenlivet-18-year': {
    family:'Whiskey', name:'The Glenlivet 18 Year', sampleYear:'2025', dateLabel:'May 29, 2025 · 43% Distillers’ sample', checkedAt:'2026-12-25',
    sourceName:'Beverage Testing Institute',
    sourceUrl:'https://www.tastings.com/Spirits-Review/The-Glenlivet-18-Year-Distillers-Speyside-Single-Malt-Scotch-Whisky-Scotland-86-Proof-07-03-2025.aspx',
    rows:[
      {stage:'Texture / palate',line:'Rounded, lively medium-to-full body with a little tannic grip.'},
      {stage:'Finish',line:'Long; brown sugar, black tea, cinnamon, poached pear and cantaloupe.'},
      {stage:'Aroma',line:'Orchard fruit, clementine, peach stone and marzipan.'},
    ],
  },
  'sagamore-spirit-rye-whiskey': {
    family:'Whiskey', name:'Sagamore Spirit Rye Whiskey', sampleYear:'2025', dateLabel:'June 24, 2025 · 46.5% Small Batch 2G sample', checkedAt:'2026-12-25',
    sourceName:'Beverage Testing Institute',
    sourceUrl:'https://www.tastings.com/Spirits-Review/Sagamore-Spirit-Small-Batch-Straight-Rye-Whiskey-Batch-2G-USA-93-Proof-08-04-2025.aspx',
    rows:[
      {stage:'Texture / palate',line:'Bright, dry impression with medium-to-full body.'},
      {stage:'Finish',line:'Warming and fairly long, with coffee-cake, granola, smoked peach tea and cedar nuances.'},
      {stage:'Aroma',line:'Spiced almond pastry, caraway and black licorice, baked apple custard.'},
    ],
  },
  'sagamore-spirit-double-oak-rye': {
    family:'Whiskey', name:'Sagamore Spirit Double Oak Rye', sampleYear:'2024', dateLabel:'May 24, 2024 · 48.3% Double Oak batch 8AI sample', checkedAt:'2026-12-25',
    sourceName:'Beverage Testing Institute',
    sourceUrl:'https://www.tastings.com/Spirits-Review/Sagamore-Spirit-Double-Oak-Straight-Rye-Whiskey-Batch-8AI-USA-96-6-Proof-08-01-2024.aspx',
    rows:[
      {stage:'Texture / palate',line:'Rounded and lively, with a dry medium-to-full body.'},
      {stage:'Finish',line:'Tingling, medium-long; coconut with chocolate, candied walnut and roasted toffee.'},
      {stage:'Aroma',line:'Milk chocolate and hazelnut spread, kola, baking spice and brown sugar.'},
    ],
  },
  'rabbit-hole-cavehill-bourbon': {
    family:'Whiskey', name:'Rabbit Hole Cavehill Bourbon', sampleYear:'2025', dateLabel:'March 20, 2025 · 47.5% four-grain sample', checkedAt:'2026-12-25',
    sourceName:'Beverage Testing Institute',
    sourceUrl:'https://www.tastings.com/Spirits-Review/Rabbit-Hole-Cavehill-Kentucky-Four-Grain-Straight-Bourbon-Whiskey-USA-95-Proof-08-02-2025.aspx',
    rows:[
      {stage:'Texture / palate',line:'Dry and lively medium-to-full body with a little tannic grip.'},
      {stage:'Finish',line:'Warming, fairly long; cocoa, coffee and challah toasted with honey.'},
      {stage:'Aroma',line:'Buttery boiled-peanut, maple, caramel and pale raisin impressions.'},
    ],
  },
  'widow-jane-decadence': {
    family:'Whiskey', name:'Widow Jane Decadence', sampleYear:'2025', dateLabel:'July 23, 2025 · 45.5% maple-cask batch 2 sample', checkedAt:'2026-12-25',
    sourceName:'Beverage Testing Institute',
    sourceUrl:'https://www.tastings.com/Spirits-Review/Widow-Jane-Decadence-Maple-Cask-Finished-Blended-Straight-Bourbon-Whiskey-Batch-No2-USA-91-Proof-08-02-2025.aspx',
    rows:[
      {stage:'Texture / palate',line:'Full-bodied sample with creamy and bakery-like impressions.'},
      {stage:'Finish',line:'Long; hickory, roasted peach and maple cream.'},
      {stage:'Aroma',line:'Creamy vanilla, cinnamon icing, muffins, maple and biscuit-like dough.'},
    ],
  },
  'widow-jane-lucky-thirteen': {
    family:'Whiskey', name:'Widow Jane Lucky Thirteen', sampleYear:'2025', dateLabel:'July 21, 2025 · 46.5% blended sample, batch not stated', checkedAt:'2026-12-25',
    sourceName:'Beverage Testing Institute',
    sourceUrl:'https://www.tastings.com/Spirits-Review/Widow-Jane-Lucky-Thirteen-Blended-Straight-Bourbon-Whiskey-USA-93-Proof-08-02-2025.aspx',
    rows:[
      {stage:'Texture / palate',line:'Medium-to-full body with fruity and nutty character.'},
      {stage:'Finish',line:'Fairly long; caramel apple, marzipan, puffed rice and cooked banana dessert.'},
      {stage:'Aroma',line:'Walnut oil, banana loaf, spiced oak and almond pastry.'},
    ],
  },
  'belle-meade-sour-mash-straight-bourbon-whiskey': {
    family:'Whiskey', name:'Belle Meade Sour Mash Straight Bourbon Whiskey', sampleYear:'2026', dateLabel:'July 22, 2026 · 45.2% reference sample', checkedAt:'2026-12-25',
    sourceName:'Beverage Testing Institute',
    sourceUrl:'https://www.tastings.com/Spirits-Review/Belle-Meade-Sour-Mash-Straight-Bourbon-Whiskey-USA-90-4-Proof-08-02-2026.aspx',
    rows:[
      {stage:'Texture / palate',line:'Dry and fruit-toned medium-to-full body.'},
      {stage:'Finish',line:'Moderately long, warming; chili-spiced cornbread and honey-butter impressions.'},
      {stage:'Aroma',line:'Caramelized milk, cinnamon-raisin, orange and leather.'},
    ],
  },
  'rittenhouse-rye-bottled-in-bond': {
    family:'Whiskey', name:'Rittenhouse Rye Bottled-in-Bond', sampleYear:'2025', dateLabel:'July 22, 2025 · 50% reference sample', checkedAt:'2026-12-25',
    sourceName:'Beverage Testing Institute',
    sourceUrl:'https://www.tastings.com/Spirits-Review/Rittenhouse-Bottled-In-Bond-Straight-Rye-Whiskey-USA-100-Proof-08-04-2025.aspx',
    rows:[
      {stage:'Texture / palate',line:'Full-bodied impression in the reviewed sample.'},
      {stage:'Finish',line:'Long coffee-mocha, sweetened walnut, wheat pastry and cinnamon close.'},
      {stage:'Aroma',line:'Dried-apple hotcakes, chocolate dessert and caramel.'},
    ],
  },
  'whistlepig-piggyback-6-year-rye': {
    family:'Whiskey', name:'WhistlePig PiggyBack 6 Year Rye', sampleYear:'2026', dateLabel:'July 29, 2026 · 48.28% reference sample', checkedAt:'2026-12-25',
    sourceName:'Beverage Testing Institute',
    sourceUrl:'https://www.tastings.com/Spirits-Review/WhistlePig-PiggyBack-6-Year-Old-Rye-Whiskey-USA-96-56-Proof-08-04-2026.aspx',
    rows:[
      {stage:'Texture / palate',line:'Fruity, full weight with layered barrel character.'},
      {stage:'Finish',line:'Long, warming rye crispbread, herbal honey, ginseng, pink pepper and ash impressions.'},
      {stage:'Aroma',line:'Creamy raisin cereal, cinnamon pastry, toasted fruitcake, leather and dried blossoms.'},
    ],
  },
  'whistlepig-10-year': {
    family:'Whiskey', name:'WhistlePig 10 Year', sampleYear:'2026', dateLabel:'July 29, 2026 · 50% standard small-batch blended rye sample', checkedAt:'2026-12-25',
    sourceName:'Beverage Testing Institute',
    sourceUrl:'https://www.tastings.com/Spirits-Review/WhistlePig-10-Year-Old-Small-Batch-Blended-Straight-Rye-Whiskey-USA-100-Proof-08-04-2026.aspx',
    rows:[
      {stage:'Texture / palate',line:'Creamy, nearly buttery, fruity medium-to-full weight with peach custard and confectionery notes.'},
      {stage:'Finish',line:'Smooth, long honey-cinnamon raisin toast, raspberry-white chocolate and sassafras impressions.'},
      {stage:'Aroma',line:'Buttery popcorn, peach custard, mocha toffee and frosted cake.'},
    ],
  },
  'whistlepig-15-year-estate-oak-rye': {
    family:'Whiskey', name:'WhistlePig 15 Year Estate Oak Rye', sampleYear:'2026', dateLabel:'July 28, 2026 · 46% reference sample', checkedAt:'2026-12-25',
    sourceName:'Beverage Testing Institute',
    sourceUrl:'https://www.tastings.com/Spirits-Review/WhistlePig-15-Year-Old-Estate-Oak-Straight-Rye-Whiskey-USA-92-Proof-08-04-2026.aspx',
    rows:[
      {stage:'Texture / palate',line:'Dry, fruity medium-to-full weight with intense spice and herbal character.'},
      {stage:'Finish',line:'Warming medium-long orange-spice and apricot tea impression, black pepper and baked peach.'},
      {stage:'Aroma',line:'Toasted almond, allspice, stone fruit and cinnamon pastry.'},
    ],
  },
  'evan-williams-bottled-in-bond-100-proof': {
    family:'Whiskey', name:'Evan Williams Bottled-in-Bond 100 Proof', sampleYear:'2026', dateLabel:'July 22, 2026 · 50% reference sample', checkedAt:'2026-12-25',
    sourceName:'Beverage Testing Institute',
    sourceUrl:'https://www.tastings.com/Spirits-Review/Evan-Williams-Bottled-In-Bond-Kentucky-Straight-Bourbon-Whiskey-USA-100-Proof-08-02-2026.aspx',
    rows:[
      {stage:'Texture / palate',line:'Dry, full-bodied impression; roasted nuts, baked grain and caramel.'},
      {stage:'Finish',line:'Long and warming; toasted almond, chocolate-pecan pastry and chestnut with cardamom.'},
      {stage:'Aroma',line:'Roasted peanut, warm dinner rolls, caramel popcorn and buckwheat.'},
    ],
  },
  'evan-williams-1783-small-batch': {
    family:'Whiskey', name:'Evan Williams 1783 Small Batch', sampleYear:'2026', dateLabel:'June 25, 2026 · 45% reference sample', checkedAt:'2026-12-25',
    sourceName:'Beverage Testing Institute',
    sourceUrl:'https://www.tastings.com/Spirits-Review/Evan-Williams-1783-Small-Batch-Kentucky-Straight-Bourbon-Whiskey-USA-90-Proof-08-02-2026.aspx',
    rows:[
      {stage:'Texture / palate',line:'Medium weight, dry but fruity, with banana cake, woody and herbal notes.'},
      {stage:'Finish',line:'Pepper-driven, moderately long; honeyed nuts, aromatic wood, ash, clay and limestone impressions.'},
      {stage:'Aroma',line:'Iced banana cake, freshly cut pencil wood, birch soda and marjoram.'},
    ],
  },
  'evan-williams-black-label': {
    family:'Whiskey', name:'Evan Williams Black Label', sampleYear:'2026', dateLabel:'July 21, 2026 · 43% reference sample', checkedAt:'2026-12-25',
    sourceName:'Beverage Testing Institute',
    sourceUrl:'https://www.tastings.com/Spirits-Review/Evan-Williams-Black-Label-Kentucky-Straight-Bourbon-Whiskey-USA-86-Proof-08-02-2026.aspx',
    rows:[
      {stage:'Texture / palate',line:'Full-bodied impression in the reviewed sample.'},
      {stage:'Finish',line:'Lengthy close evoking spiced apple spread, honeyed cereal, root beer and pecan pastry.'},
      {stage:'Aroma',line:'Wildflower honey, allspice and golden sponge cake.'},
    ],
  },
  'bernheim-original-wheat-whiskey': {
    family:'Whiskey', name:'Bernheim Original Wheat Whiskey', sampleYear:'2026', dateLabel:'July 22, 2026 · 45% reference sample', checkedAt:'2026-12-25',
    sourceName:'Beverage Testing Institute',
    sourceUrl:'https://www.tastings.com/Spirits-Review/Bernheim-7-Year-Old-Small-Batch-Original-Kentucky-Straight-Wheat-Whiskey-USA-90-Proof-08-01-2026.aspx',
    rows:[
      {stage:'Texture / palate',line:'Dry, full-bodied and silky; warm wheat-bakery, banana, walnut and maple impressions.'},
      {stage:'Finish',line:'Long, warming close with cereal, apricot pastry, maple and nutmeg.'},
      {stage:'Aroma',line:'Whole-wheat sourdough waffle, walnut banana loaf, maple biscuit and mandarin-like honey.'},
    ],
  },
  'pikesville-straight-rye': {
    family:'Whiskey', name:'Pikesville Straight Rye', sampleYear:'2024', dateLabel:'July 11, 2024 · 55% reference sample', checkedAt:'2026-12-25',
    sourceName:'Beverage Testing Institute',
    sourceUrl:'https://www.tastings.com/Spirits-Review/Pikesville-Kentucky-Straight-Rye-Whiskey-USA-110-Proof-08-01-2024.aspx',
    rows:[
      {stage:'Texture / palate',line:'Rounded, lively, dry medium weight; butterscotch, toasted nuts, pepper and cedar.'},
      {stage:'Finish',line:'Warming, moderately long; cinnamon-brown sugar, chocolate-coconut, clove and ginger candy.'},
      {stage:'Aroma',line:'Butterscotch oatmeal cookie, praline, toasted walnuts, banana dessert, pepper and cedar.'},
    ],
  },
  'appleton-estate-12-year-old-rare-casks': {
    name:'Appleton Estate 12 Year Old Rare Casks', sampleYear:'2024', dateLabel:'January 19, 2024 · 43% reference sample', checkedAt:'2026-12-25',
    sourceName:'Beverage Testing Institute',
    sourceUrl:'https://www.tastings.com/Spirits-Review/APPLETON-ESTATE-Rare-Casks-12-Year-Old-Rum-Jamaica-86-Proof-05-01-2024.aspx?Id=WS',
    rows:[
      {stage:'Texture / palate',line:'Rounded, tangy and slightly dry; medium-to-full weight with ripe fruit and dark, earthy complexity.'},
      {stage:'Finish',line:'Warm, moderately lingering orange-chocolate character, chicory, ginger, nuts and tea.'},
      {stage:'Aroma',line:'Very ripe banana and pineapple, mint, leather, tobacco and citrus peel.'},
    ],
  },
  'st-george-terroir-gin': {
    name:'St. George Terroir Gin', sampleYear:null, updatedAt:'2022-10-05', dateLabel:'Review published October 5, 2022 · 45% reference · sample date not stated', checkedAt:'2026-12-25',
    sourceName:'Drinkhacker',
    sourceUrl:'https://www.drinkhacker.com/2022/10/05/review-st-george-terroir-gin/',
    rows:[
      {stage:'Palate',line:'Clean bay leaf and juniper with gentle pepper.'},
      {stage:'Finish',line:'Coriander and cardamom build into a broad evergreen character softened by a hint of fruit.'},
      {stage:'Aroma',line:'Fresh bay, subdued juniper, lemon and lime with faint smoke.'},
    ],
  },
  'teremana-blanco': {
    name:'Teremana Blanco', sampleYear:null, updatedAt:'2026-07-30', dateLabel:'2026 review published July 30, 2026 · 40% reference · sample date not stated', checkedAt:'2026-12-25',
    sourceName:'Drinkhacker',
    sourceUrl:'https://www.drinkhacker.com/2026/07/30/review-teremana-tequila-complete-lineup-updated-2026/',
    rows:[
      {stage:'Palate',line:'Sweet-toned but earthy agave with black pepper and lemon oil; noticeable alcohol.'},
      {stage:'Finish',line:'Citrus and a somewhat cooked green-vegetable impression.'},
      {stage:'Aroma',line:'Roasted agave and stewed green pepper.'},
    ],
  },
  'teremana-reposado': {
    name:'Teremana Reposado', sampleYear:null, updatedAt:'2026-07-30', dateLabel:'2026 review published July 30, 2026 · 40% reference · sample date not stated', checkedAt:'2026-12-25',
    sourceName:'Drinkhacker',
    sourceUrl:'https://www.drinkhacker.com/2026/07/30/review-teremana-tequila-complete-lineup-updated-2026/',
    rows:[
      {stage:'Palate',line:'Restrained oak sweetness, silky caramel and citrus soften the earthy agave.'},
      {stage:'Finish',line:'Warm lingering pepper with an agave-syrup impression.'},
      {stage:'Aroma',line:'Cooked agave, brown sugar, butterscotch, white pepper and lime.'},
    ],
  },
  'espolon-blanco': {
    name:'Espolòn Blanco', sampleYear:'2024', dateLabel:'April 18, 2024 · 40% reference sample', checkedAt:'2026-12-25',
    sourceName:'Beverage Testing Institute',
    sourceUrl:'https://www.tastings.com/Spirits-Review/Espolon-Blanco-Tequila-Mexico-06-01-2024.aspx',
    rows:[
      {stage:'Texture / palate',line:'Sweetish light-to-medium weight, with tropical fruit, buttery and savory tones.'},
      {stage:'Finish',line:'Warm, mid-length and gently spicy; turmeric, salted cream, pepper and aloe.'},
      {stage:'Aroma',line:'Butter, green pepper, aloe, mild cheese, banana and mango.'},
    ],
  },
  'beefeater-london-dry-gin': {
    name:'Beefeater London Dry Gin', sampleYear:'2024', dateLabel:'February 26, 2024 · 47% reference sample', checkedAt:'2026-12-25',
    sourceName:'Beverage Testing Institute',
    sourceUrl:'https://www.tastings.com/Spirits-Review/Beefeater-London-Dry-Gin-England-94-Proof-04-01-2024.aspx',
    rows:[
      {stage:'Texture / palate',line:'Crisp, velvety medium body, very dry, with juniper and bright citrus.'},
      {stage:'Finish',line:'Tingling, medium-length orange, marzipan and juniper, with anise and pepper.'},
      {stage:'Aroma',line:'Juniper, white lilies, citrus peel, ginger and herbal roots.'},
    ],
  },
  'aviation-american-gin': {
    name:'Aviation American Gin', sampleYear:'2024', dateLabel:'March 19, 2024 · 42% reference sample', checkedAt:'2026-12-25',
    sourceName:'Beverage Testing Institute',
    sourceUrl:'https://www.tastings.com/Spirits-Review/Aviation-American-Gin-USA-84-Proof-04-01-2024.aspx',
    rows:[
      {stage:'Texture / palate',line:'Round, dry medium body; bright berry-citrus character with anise, juniper and spice.'},
      {stage:'Finish',line:'Tingling, medium-length finish of cedar, cocoa, licorice, coriander and mint.'},
      {stage:'Aroma',line:'Anise, juniper, lavender, raspberry, lemon, orange and pepper.'},
    ],
  },
  'sipsmith-london-dry-gin': {
    name:'Sipsmith London Dry Gin', sampleYear:'2024', dateLabel:'March 18, 2024 · 41.6% reference sample', checkedAt:'2026-12-25',
    sourceName:'Beverage Testing Institute',
    sourceUrl:'https://www.tastings.com/Spirits-Review/Sipsmith-London-Dry-Gin-United-Kingdom-83-2-Proof-04-01-2024.aspx',
    rows:[
      {stage:'Texture / palate',line:'Full body with candied citrus balanced by juniper and spice.'},
      {stage:'Finish',line:'Extended citrus and juniper, with coriander, cinnamon and angelica.'},
      {stage:'Aroma',line:'Dried floral impression, candied lemon and orange peel, licorice and sesame sweets.'},
    ],
  },
  'empress-1908-indigo-gin': {
    name:'Empress 1908 Indigo Gin', sampleYear:'2024', dateLabel:'August 27, 2024 · 42.5% reference sample', checkedAt:'2026-12-25',
    sourceName:'Beverage Testing Institute',
    sourceUrl:'https://www.tastings.com/Spirits-Review/Empress-1908-Indigo-Gin-Canada-85-Proof-10-01-2024.aspx',
    rows:[
      {stage:'Texture / palate',line:'Silky, round and dry medium body, floral character and a lively spice core.'},
      {stage:'Finish',line:'Tingling, medium-long finish with blood orange, marzipan, herbs and lavender.'},
      {stage:'Aroma',line:'Orange and clove with lavender, juniper, cardamom and mint.'},
    ],
  },
  'monkey-47-schwarzwald-dry-gin': {
    name:'Monkey 47 Schwarzwald Dry Gin', sampleYear:'2026', dateLabel:'March 24, 2026 · 47% reference sample', checkedAt:'2026-12-25',
    sourceName:'Beverage Testing Institute',
    sourceUrl:'https://www.tastings.com/Spirits-Review/Monkey-47-Schwarzwald-Dry-Gin-Germany-94-Proof-04-01-2026.aspx',
    rows:[
      {stage:'Texture / palate',line:'Dry medium-to-full texture, fresh green herbs, lime and lemongrass.'},
      {stage:'Finish',line:'Peppery, medium-long finish with curry leaf, bay and juniper.'},
      {stage:'Aroma',line:'Lime peel, Thai basil, lemongrass and a Provençal herb impression.'},
    ],
  },
  'casamigos-blanco': {
    name:'Casamigos Blanco', sampleYear:'2025', dateLabel:'May 20, 2025 · 40% reference sample',
    sourceName:'Beverage Testing Institute',
    sourceUrl:'https://www.tastings.com/Spirits-Review/Casamigos-Blanco-Tequila-Mexico-06-17-2025.aspx?Id=WS',
    rows:[
      {stage:'Texture / palate',line:'Satiny medium-full texture, cocoa and vanilla, bright herbal citrus.'},
      {stage:'Finish',line:'Warm, medium-length finish with candy-like sweetness, vanilla and lime yogurt.'},
      {stage:'Aroma',line:'Milk cocoa and vanilla cream, with corn masa and horchata impressions.'},
    ],
  },
  'casamigos-mezcal-joven': {
    name:'Casamigos Mezcal Joven', sampleYear:'2025', dateLabel:'May 29, 2025 · 40% reference sample',
    sourceName:'Beverage Testing Institute',
    sourceUrl:'https://www.tastings.com/Spirits-Review/Casamigos-Joven-Blanco-Mezcal-Mexico-06-20-2025.aspx',
    rows:[
      {stage:'Texture / palate',line:'Dry, fruit-accented medium body; lime, green pepper and roasted pineapple.'},
      {stage:'Finish',line:'Long and tingling, with zesty lime and a eucalyptus accent.'},
      {stage:'Aroma',line:'Agave, prickly pear, plum, apple and fresh green pepper.'},
    ],
  },
  'don-fulano-blanco': {
    name:'Don Fulano Blanco', sampleYear:'2026', dateLabel:'March 25, 2026 · 40% reference sample',
    sourceName:'Beverage Testing Institute',
    sourceUrl:'https://www.tastings.com/Spirits-Review/Don-Fulano-Blanco-Tequila-Mexico-06-17-2026.aspx',
    rows:[
      {stage:'Texture / palate',line:'Dry, medium-to-full texture; vivid agave with lemongrass, cumin and epazote.'},
      {stage:'Finish',line:'Tingling and medium-long, suggesting green chile, corn masa, lime and white pepper.'},
      {stage:'Aroma',line:'Herbal agave, lemongrass, cumin and epazote.'},
    ],
  },
  'don-fulano-reposado': {
    name:'Don Fulano Reposado', sampleYear:'2026', dateLabel:'May 28, 2026 · 40% reference sample',
    sourceName:'Beverage Testing Institute',
    sourceUrl:'https://www.tastings.com/Spirits-Review/Don-Fulano-Reposado-Tequila-Mexico-06-17-2026.aspx',
    rows:[
      {stage:'Texture / palate',line:'Full body, with savory and tropical accents, butterscotch and cocoa.'},
      {stage:'Finish',line:'Long and nutty, with cocoa nib, nutmeg and green coconut.'},
      {stage:'Aroma',line:'Pineapple, warm agave, olive brine and caramel.'},
    ],
  },
  'don-fulano-anejo': {
    name:'Don Fulano Añejo', sampleYear:'2026', dateLabel:'May 18, 2026 · 40% reference sample',
    sourceName:'Beverage Testing Institute',
    sourceUrl:'https://www.tastings.com/Spirits-Review/Don-Fulano-Anejo-Tequila-Mexico-06-17-2026.aspx',
    rows:[
      {stage:'Texture / palate',line:'Dry yet fruity, medium-to-full texture; coconut, creamy banana, spiced caramel cake and grilled corn.'},
      {stage:'Finish',line:'Very long, with cherry cola, cedar, vanilla custard and peppery baking spices.'},
      {stage:'Aroma',line:'Coconut and banana cream pie, caramel spice cake and grilled corn.'},
    ],
  },
  'campari': {
    name:'Campari', sampleYear:'2024', dateLabel:'2024 · 25% reference sample',
    sourceUrl:'https://www.diffordsguide.com/beer-wine-spirits/190/campari-bitter',
    rows:[
      {stage:'Texture / palate',line:'Lightly syrupy sweetness, offset by assertive herbal bitterness; blood orange, mint and cherry.'},
      {stage:'Finish',line:'Persistent bitter orange peel and pith, with quinine-like bitterness and a little clove.'},
      {stage:'Aroma',line:'Zesty grapefruit and orange, with woody herbs and bay.'},
    ],
  },
  'amaro-di-angostura': {
    name:'Amaro di ANGOSTURA', sampleYear:'2015', dateLabel:'2015 historical sample',
    sourceUrl:'https://www.diffordsguide.com/beer-wine-spirits/5112/amaro-di-angostura',
    rows:[
      {stage:'Texture / palate',line:'Slight syrupiness and cola-like roots, with cinnamon, clove, caramel and a building bitter warmth.'},
      {stage:'Finish',line:'A prolonged root-and-spice finish, with gentle lingering chilli-like heat.'},
      {stage:'Aroma',line:'Rooty licorice and baking spices, with a little orange zest.'},
    ],
  },
  'luxardo-maraschino-originale': {
    name:'Luxardo Maraschino Originale', sampleYear:'2026', dateLabel:'June 2026 sample',
    sourceUrl:'https://www.diffordsguide.com/beer-wine-spirits/237/luxardo-maraschino-liqueur',
    rows:[
      {stage:'Palate',line:'Sweet cherry and a spirituous edge, with dark cocoa, vanilla and a touch of orange preserve.'},
      {stage:'Finish',line:'White chocolate, generous cherry and gentle tannic grip.'},
      {stage:'Aroma',line:'Cherry distillate and a roasted-nut impression.'},
    ],
  },
  'stoli-vanil': {
    name:'Stoli Vanil', sampleYear:'2024', dateLabel:'2024 · 37.5% reference sample',
    sourceUrl:'https://www.diffordsguide.com/beer-wine-spirits/1178/stoli-vanilla-vodka',
    rows:[
      {stage:'Texture / palate',line:'Initially light in texture, then vanilla custard, chocolate and black pepper warmth.'},
      {stage:'Finish',line:'Vanilla biscuit sweetness and a lingering peppery edge.'},
      {stage:'Aroma',line:'Soft vanilla cream and biscuit, with faint white pepper.'},
    ],
  },
  'santa-teresa-1796': {
    name:'Santa Teresa 1796', sampleYear:'2026', dateLabel:'March 25, 2026 · 40% standard solera sample',
    sourceName:'Beverage Testing Institute',
    sourceUrl:'https://www.tastings.com/Spirits-Review/Santa-Teresa-1796-Triple-Aged-Solera-Rum-Venezuela-05-01-2026.aspx',
    rows:[
      {stage:'Texture / palate',line:'Dry, medium-weight and gently chewy, with dried apricot, caramel, cocoa and coconut shell.'},
      {stage:'Finish',line:'Tingly, medium-length finish suggesting grilled pineapple, milky coffee and caramelized banana.'},
      {stage:'Aroma',line:'Caramel and dried apricot with chocolate and coconut.'},
    ],
  },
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
  "captain-morgan-original-spiced-rum": {
    "name": "Captain Morgan Original Spiced Rum",
    "family": "Spirit",
    "sampleYear": null,
    "dateLabel": "May 25, 2023 review · 35% reformulated Madagascar vanilla reference; exact tasting date unstated",
    "checkedAt": "2026-12-25",
    "sourceName": "Best Tasting Spirits · Jeff Ellingson",
    "sourceUrl": "https://www.besttastingspirits.com/review-captain-morgan-spiced-rum-with-real-madagascar-vanilla/",
    "rows": [
      {
        "stage": "Palate",
        "line": "Caramel and cinnamon, with clove and intensifying vanilla; dried cherry emerges as the sweetness fades."
      },
      {
        "stage": "Aroma",
        "line": "Vanilla, brown sugar and warm baking spices."
      },
      {
        "stage": "Finish",
        "line": "Cinnamon, allspice, vanilla and faint oak, ending with a scorched-sugar impression."
      }
    ]
  },
  "rhum-clement-canne-bleue": {
    "name": "Rhum Clément Canne Bleue",
    "family": "Spirit",
    "sampleYear": null,
    "dateLabel": "May 19, 2024 individual review · 50% unaged Canne Bleue; harvest vintage and exact tasting date unstated",
    "checkedAt": "2026-12-25",
    "sourceName": "Memphis Rum Club · Geoff Davis",
    "sourceUrl": "https://memphisrum.club/blog/review-163-clement-canne-bleue/",
    "rows": [
      {
        "stage": "Palate",
        "line": "Grass and cane impressions with green bell pepper pith, coconut, banana and vanilla sweetness."
      },
      {
        "stage": "Aroma",
        "line": "Grassy fresh cane, sweet vanilla icing and coconut, with subtle wine-vinegar tang."
      },
      {
        "stage": "Finish",
        "line": "Extended vegetal warmth, sweet grassy cane, vanilla and a little spice."
      }
    ]
  },
  "cruzan-black-strap-rum": {
    "name": "Cruzan Black Strap Rum",
    "family": "Spirit",
    "sampleYear": null,
    "dateLabel": "December 2026 indexed individual review · 40% labeled reference; exact publication and tasting dates unstated",
    "checkedAt": "2026-12-25",
    "sourceName": "The Fat Rum Pirate",
    "sourceUrl": "https://thefatrumpirate.com/cruzan-black-strap-rum-2",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Burnt sugar and dark treacle, licorice, anise and faint cocoa; syrup-like sweetness despite a surprisingly thin texture."
      },
      {
        "stage": "Aroma",
        "line": "Scorched caramel, treacle and maple, followed by licorice, coffee and a touch of vanilla-like confectionery."
      },
      {
        "stage": "Finish",
        "line": "Brief and bittersweet, with clinging treacle, licorice, maple-like sweetness and tobacco."
      }
    ]
  },
  "goslings-black-seal-rum": {
    "name": "Goslings Black Seal Rum",
    "family": "Spirit",
    "sampleYear": null,
    "dateLabel": "2020 World Rum Awards historical panel · 40% Black Seal (not 151 proof); exact tasting date unstated",
    "checkedAt": "2026-12-25",
    "sourceName": "World Rum Awards · 2020 tasting panel",
    "sourceUrl": "https://worldrumawards.com/winner-rum/bronze-20-world-rum-awards-2020",
    "rows": [
      {
        "stage": "Palate",
        "line": "Sweet at first, developing toward bitterness."
      },
      {
        "stage": "Aroma",
        "line": "An impression of light tannin and a trace of orange."
      },
      {
        "stage": "Finish",
        "line": "Brief, with a bitter edge."
      }
    ]
  },
  "planteray-original-dark": {
    "name": "Planteray Original Dark",
    "family": "Spirit",
    "sampleYear": "2021",
    "dateLabel": "July 18, 2021 · 40% Original Dark historical sample; page updated August 29, 2026, no newer sample recorded",
    "checkedAt": "2026-12-25",
    "sourceName": "Difford’s Guide · Simon Difford",
    "sourceUrl": "https://www.diffordsguide.com/beer-wine-spirits/1770/planteray-original-dark-rum",
    "rows": [
      {
        "stage": "Palate",
        "line": "Dry charred-oak grip against dark caramelized sugar, fruitcake, clove and cinnamon."
      },
      {
        "stage": "Aroma",
        "line": "Toasty oak, ripe cherry and banana, coconut, vanilla and clove."
      },
      {
        "stage": "Finish",
        "line": "Long, with spiced custard and toasted-sugar character."
      }
    ]
  },
  "the-real-mccoy-5-year-aged-rum": {
    "name": "The Real McCoy 5 Year Aged Rum",
    "family": "Spirit",
    "sampleYear": null,
    "dateLabel": "September 16, 2025 individual review · 40% 5 Year reference; exact tasting date unstated",
    "checkedAt": "2026-12-25",
    "sourceName": "Tuesday Pints · Biruski",
    "sourceUrl": "https://tuesdaypints.wordpress.com/2025/09/16/real-mccoy-5-year/",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Full body, with toasted wood giving way to gentle caramel, honey and light fruit."
      },
      {
        "stage": "Aroma",
        "line": "Prominent barrel, caramel, subtle vanilla, solvent-like edge, cracked pepper and whipped-honey impression."
      },
      {
        "stage": "Finish",
        "line": "Black pepper gives way to a softer honey-like impression."
      }
    ]
  },
  "la-fin-du-monde": {
    "name": "La Fin du Monde",
    "family": "Beer",
    "sampleYear": null,
    "dateLabel": "August 31, 2019 judge review, updated February 19, 2025 · 9% reference; exact sample date not stated",
    "checkedAt": "2026-12-25",
    "sourceName": "The Beer Connoisseur · David Sapsis, judge",
    "sourceUrl": "https://beerconnoisseur.com/beer/la-fin-du-monde/",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Full body with lively gas and slight grip; biscuit-like malt, dried apricot and peach, apple, peppery herbs and warming alcohol."
      },
      {
        "stage": "Aroma",
        "line": "Dry toasted biscuit, pepper, sage, bay and eucalyptus, with quieter honey and dried stone-fruit impressions."
      },
      {
        "stage": "Finish",
        "line": "Long and dry; peppery phenolic spice and bitterness outlast faint malt sweetness."
      }
    ]
  },
  "victory-golden-monkey": {
    "name": "Victory Golden Monkey",
    "family": "Beer",
    "sampleYear": null,
    "dateLabel": "October–November 2015 print issue; page lists August 16, 2020 review date · 9.5% reference; exact sample date not stated",
    "checkedAt": "2026-12-25",
    "sourceName": "Craft Beer & Brewing · tasting panel",
    "sourceUrl": "https://www.beerandbrewing.com/review/golden-monkey",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "A little heavy on the tongue, with sweet caramelized malt, tart lemon candy, medicinal phenolic character and noticeable alcohol."
      },
      {
        "stage": "Aroma",
        "line": "Coriander, ginger pickle and lemon liqueur-like citrus, a suggestion of mint, toasted caramel and pear-like esters."
      },
      {
        "stage": "Finish",
        "line": "A long close settles into gentle bitterness."
      }
    ]
  },
  "funky-buddha-hop-gun": {
    "name": "Funky Buddha Hop Gun",
    "family": "Beer",
    "sampleYear": null,
    "dateLabel": "February–March 2016 print issue; page lists August 16, 2020 review date · 7% reference; exact sample date not stated",
    "checkedAt": "2026-12-25",
    "sourceName": "Craft Beer & Brewing · tasting panel",
    "sourceUrl": "https://www.beerandbrewing.com/review/hop-gun-ipa",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Passionfruit, mango, banana and pineapple over flavorful malt; slightly thin on the tongue, restrained bitterness and some initial graininess."
      },
      {
        "stage": "Aroma",
        "line": "Fresh-fruit impression with marked pine, a little honey and mustiness; plum emerges as it warms."
      }
    ]
  },
  "funky-buddha-floridian": {
    "name": "Funky Buddha Floridian",
    "family": "Beer",
    "sampleYear": null,
    "dateLabel": "August 7, 2016 bottled hefeweizen review · 5.2% reference; exact sample date not stated",
    "checkedAt": "2026-12-25",
    "sourceName": "Absolute Beer · David Keith",
    "sourceUrl": "https://absolutebeer.com/reviews/floridian-hefeweizen/",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Soft, smooth medium body with moderate fizz; bread dough opens into ripe banana and tart citrus."
      },
      {
        "stage": "Aroma",
        "line": "Earthy yeast character, grassy notes and clove."
      }
    ]
  },
  "abita-andygator": {
    "name": "Abita AndyGator",
    "family": "Beer",
    "sampleYear": null,
    "dateLabel": "March 19, 2015 judge review, updated February 20, 2025 · 8% reference; exact sample date not stated",
    "checkedAt": "2026-12-25",
    "sourceName": "The Beer Connoisseur · BC Review judges",
    "sourceUrl": "https://beerconnoisseur.com/beer/andygator/",
    "rows": [
      {
        "stage": "Palate",
        "line": "Layered malt from bread to graham-cracker richness, with honey, gentle caramelized sweetness and a vanilla-like smoothness."
      },
      {
        "stage": "Aroma",
        "line": "Clear malt character."
      },
      {
        "stage": "Finish",
        "line": "Clean, full-textured ending."
      }
    ]
  },
  "opera-prima": {
    "name": "Opera Prima Brut Sparkling Wine",
    "family": "Wine",
    "sampleYear": null,
    "dateLabel": "2026 London Wine Competition · exact Charmat Opera Prima Brut non-vintage entry; sample ABV and exact date not stated",
    "checkedAt": "2026-12-25",
    "sourceName": "London Wine Competition · 2026 judging panel",
    "sourceUrl": "https://londonwinecompetition.com/en/winner-brands/wines/2026/j-garcia-carrion-2968/charmat-opera-prima-brut-10221.htm",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Green and golden apple impressions, soft effervescence, and balanced tartness and sweetness."
      },
      {
        "stage": "Aroma",
        "line": "Light white blossom and jasmine character."
      },
      {
        "stage": "Finish",
        "line": "Brisk, dry ending with a faint autolytic nuance."
      }
    ]
  },
  "silver-oak": {
    "name": "Silver Oak Alexander Valley Cabernet Sauvignon",
    "family": "Wine",
    "sampleYear": "2026",
    "dateLabel": "2022 Alexander Valley vintage · release tasting in mid-2026; ABV and exact day not stated",
    "checkedAt": "2026-12-25",
    "sourceName": "The Napa Wine Project · release tasting",
    "sourceUrl": "https://www.napawineproject.com/silver-oak-cellars/",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Red plum, raspberry and slightly underripe boysenberry, with leafy tobacco and dusty, gravel-like tannins."
      },
      {
        "stage": "Aroma",
        "line": "Bright cherry, red plum and bramble fruit, with a faint shishito pepper note."
      },
      {
        "stage": "Finish",
        "line": "Fresh, savory acidity, sage and bay leaf, with an iron-like mineral edge and dusty grip."
      }
    ]
  },
  "mannequin": {
    "name": "Orin Swift Mannequin Chardonnay",
    "family": "Wine",
    "sampleYear": null,
    "dateLabel": "2023 California vintage · September 23, 2025 individual review; sample ABV and exact date not stated",
    "checkedAt": "2026-12-25",
    "sourceName": "Owen Bargreen",
    "sourceUrl": "https://owenbargreen.com/blog/2025/9/23/orin-swift",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Rich and smooth, with brioche, cooked pear and generous honeydew melon."
      }
    ]
  },
  "beeker": {
    "name": "The Seeker Pinot Noir",
    "family": "Wine",
    "sampleYear": null,
    "dateLabel": "2020 Vin de France historical vintage · November 1, 2022 issue · 12.5% reference; exact sample date not stated",
    "checkedAt": "2026-12-25",
    "sourceName": "Wine Enthusiast · blind review",
    "sourceUrl": "https://www.wineenthusiast.com/buying-guide/the-seeker-2020-pinot-noir-vin-de-france/",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Supple mouthfeel with rounded tannins and juicy plum and cherry flavors."
      },
      {
        "stage": "Aroma",
        "line": "Blueberry and confectionery-like fruit."
      }
    ]
  },
  "barone-fini": {
    "name": "Barone Fini Pinot Grigio",
    "family": "Wine",
    "sampleYear": null,
    "dateLabel": "Valdadige DOC only · August 28, 2025 review · 12.5% reference; vintage and exact sample date not stated; venue appellation unconfirmed",
    "checkedAt": "2026-12-25",
    "sourceName": "The Philadelphia Inquirer · Marnie Old",
    "sourceUrl": "https://www.inquirer.com/food/barone-fini-pinot-grigio-review-20250828.html",
    "rows": [
      {
        "stage": "Palate",
        "line": "Crisp Asian pear and Fuji apple, with a lively mineral edge."
      }
    ]
  },
  "auchentoshan-12-year": {
    "name": "Auchentoshan 12 Year",
    "family": "Whiskey",
    "sampleYear": "2026",
    "dateLabel": "2026 IWSC judged sample · Double Cask 12 Year, 40%, 700 mL; tasting date and batch unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "International Wine & Spirit Competition",
    "sourceUrl": "https://iwsc.net/results/detail/171615/double-cask-12-yo-single-malt-scotch-whisky",
    "rows": [
      {
        "stage": "Palate",
        "line": "Sweetness offset by a suggestion of olive brine."
      },
      {
        "stage": "Aroma",
        "line": "Incense-like scent, roasted hazelnut and Turkish delight impression."
      },
      {
        "stage": "Finish",
        "line": "Subtle wood smoke and savory nuances."
      }
    ]
  },
  "auchentoshan-18-year": {
    "name": "Auchentoshan 18 Year",
    "family": "Whiskey",
    "sampleYear": "2024",
    "dateLabel": "2024 IWSC judged sample · 18 Year, 43%, 750 mL; tasting date and batch unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "International Wine & Spirit Competition",
    "sourceUrl": "https://www.iwsc.net/results/detail/149828/auchentoshan-18yo-single-malt-scotch-whisky",
    "rows": [
      {
        "stage": "Palate",
        "line": "Fruity character edged with a little bitterness."
      },
      {
        "stage": "Aroma",
        "line": "Ginger cake and pencil-wood shavings."
      },
      {
        "stage": "Finish",
        "line": "Vanilla and tobacco with lime and orange-blossom character."
      }
    ]
  },
  "hakushu-12-year": {
    "name": "Hakushu 12 Year",
    "family": "Whiskey",
    "sampleYear": "2026",
    "dateLabel": "2026 IWSC judged sample · Hakushu 12 Year, 43%, 750 mL; tasting date and batch unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "International Wine & Spirit Competition",
    "sourceUrl": "https://iwsc.net/results/detail/173991/hakushu-12-yo-single-malt-whisky",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Soft and rounded, with caramel wafers and lemon candy."
      },
      {
        "stage": "Aroma",
        "line": "Buttered toast and tangy-sweet apple."
      },
      {
        "stage": "Recorded flavor context",
        "line": "Grassy oak character and layered structure; not assigned to an individual stage."
      },
      {
        "stage": "Finish",
        "line": "Clean, lingering close."
      }
    ]
  },
  "nikka-coffey-grain-whisky": {
    "name": "Nikka Coffey Grain Whisky",
    "family": "Whiskey",
    "sampleYear": "2025",
    "dateLabel": "2025 IWSC judged sample · Coffey Grain, 45%, 700 mL; tasting date and batch unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "International Wine & Spirit Competition",
    "sourceUrl": "https://iwsc.net/results/detail/161917/coffey-grain-whisky",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Rich, smooth mouthfeel with a sweet, fresh coconut impression."
      },
      {
        "stage": "Aroma",
        "line": "Caramelized custard and fruit sweets."
      }
    ]
  },
  "laphroaig-10-year": {
    "name": "Laphroaig 10 Year",
    "family": "Whiskey",
    "sampleYear": null,
    "dateLabel": "February 2026 review · original 10 Year, 43% reference; precise tasting date and batch unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "The Whiskey Reviewer · Richard Thomas",
    "sourceUrl": "https://whiskeyreviewer.com/2026/02/laphroaig-10-year-old-scotch-review-020526/",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Silky; honey, caramel and salt give way to drying oak, cardamom, pepper and moderate smoke."
      },
      {
        "stage": "Aroma",
        "line": "Pear and clove, with a little ash and saline dry wood."
      },
      {
        "stage": "Finish",
        "line": "Smoke intensifies strongly, then recedes into cinnamon spice."
      }
    ]
  },
  "aperol": {
    "name": "Aperol",
    "family": "Spirit",
    "sampleYear": null,
    "dateLabel": "January 30, 2025 tasting · Aperol Aperitivo, 11% reference sample; batch unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Difford’s Guide",
    "sourceUrl": "https://www.diffordsguide.com/beer-wine-spirits/70/aperol-aperitivo",
    "rows": [
      {
        "stage": "Palate",
        "line": "Gentle bittersweet orange zest, soft herbal bitterness, a trace of wood and salinity."
      },
      {
        "stage": "Aroma",
        "line": "Pink grapefruit, orange peel, herbal strawberry confection and vanilla."
      },
      {
        "stage": "Finish",
        "line": "Orange and grapefruit with strawberry, ending in a lingering mild herbal bitterness."
      }
    ]
  },
  "grand-marnier-cordon-rouge": {
    "name": "Grand Marnier Cordon Rouge",
    "family": "Spirit",
    "sampleYear": null,
    "dateLabel": "November 7, 2024 tasting · Cordon Rouge, 40% reference sample; batch unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Difford’s Guide",
    "sourceUrl": "https://www.diffordsguide.com/beer-wine-spirits/114/grand-marnier-cordon-rouge",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Silky, juicy bittersweet orange; marmalade, cognac, coffee, vanilla and a little toffee."
      },
      {
        "stage": "Aroma",
        "line": "Orange zest, delicate spice, dried fruit, leather-like cognac and a violet nuance."
      },
      {
        "stage": "Finish",
        "line": "Long-lasting bitter-orange preserve character, with a little pepper."
      }
    ]
  },
  "green-chartreuse": {
    "name": "Green Chartreuse",
    "family": "Spirit",
    "sampleYear": null,
    "dateLabel": "June 6, 2024 tasting · Green Chartreuse, 55% reference sample; batch unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Difford’s Guide",
    "sourceUrl": "https://www.diffordsguide.com/beer-wine-spirits/874/chartreuse-verte-green-chartreuse",
    "rows": [
      {
        "stage": "Palate",
        "line": "Intense herbal mint and anise, with vegetal character, lemon peel, pine and tobacco impressions."
      },
      {
        "stage": "Aroma",
        "line": "Pronounced herbs, angelica, pine, lime, peppermint, tonka-like sweetness, anise and cocoa."
      },
      {
        "stage": "Finish",
        "line": "Mint and anise with ginger warmth and black pepper."
      }
    ]
  },
  "yellow-chartreuse": {
    "name": "Yellow Chartreuse",
    "family": "Spirit",
    "sampleYear": null,
    "dateLabel": "June 6, 2024 tasting · Yellow Chartreuse, 43% reference sample; batch unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Difford’s Guide",
    "sourceUrl": "https://www.diffordsguide.com/beer-wine-spirits/875/chartreuse-jaune-yellow-chartreuse-liqueur",
    "rows": [
      {
        "stage": "Palate",
        "line": "Mellow honeyed sweetness and mint freshness, with root-like herbal notes, citrus and pine."
      },
      {
        "stage": "Aroma",
        "line": "Mocha, dark cocoa, angelica, spruce, peppermint, anise and tarragon impressions."
      },
      {
        "stage": "Finish",
        "line": "Peppermint and spearmint, coffee-cocoa character, lime, gentian, anise and pepper spice."
      }
    ]
  },
  "cynar-70-proof": {
    "name": "Cynar 70 Proof",
    "family": "Spirit",
    "sampleYear": "2024",
    "dateLabel": "2024 IWSC judged sample · Cynar 70 Proof, 35%, 1,000 mL; tasting date and batch unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "International Wine & Spirit Competition",
    "sourceUrl": "https://www.iwsc.net/results/detail/152207/cynar-70-proof-liqueur",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Concentrated and velvety; slight sweetness meets tangy herbal character."
      },
      {
        "stage": "Aroma",
        "line": "Coffee and chicory impressions."
      },
      {
        "stage": "Finish",
        "line": "A pleasant, distinctly bitter close."
      }
    ]
  },
  "high-west-double-rye": {
    "name": "High West Double Rye",
    "family": "Whiskey",
    "sampleYear": null,
    "dateLabel": "January 19, 2021 review · 46% post-2018 blend; producer-provided sample, batch unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Breaking Bourbon",
    "sourceUrl": "https://www.breakingbourbon.com/review/high-west-double-rye-2021",
    "rows": [
      {
        "stage": "Palate",
        "line": "Light, subdued vanilla and oak, honey, cinnamon and gentle botanicals against stronger rye spice."
      },
      {
        "stage": "Aroma",
        "line": "Fresh dill dominates softer hay, pine, oak and a trace of rye spice."
      },
      {
        "stage": "Finish",
        "line": "Sweet rye spice yields to vanilla, oak and a simmering warmth, then drier wood; medium length."
      }
    ]
  },
  "high-west-rendezvous-rye": {
    "name": "High West Rendezvous Rye",
    "family": "Whiskey",
    "sampleYear": null,
    "dateLabel": "June 23, 2021 review · May 2021 release, 46%; producer-provided sample, batch unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Breaking Bourbon",
    "sourceUrl": "https://www.breakingbourbon.com/review/high-west-rendezvous-rye-2021-release",
    "rows": [
      {
        "stage": "Palate",
        "line": "Mint, pine and orange alongside lighter cranberry, oak and graham-cracker impressions."
      },
      {
        "stage": "Aroma",
        "line": "Airy sage, lavender, mint and grass with subtle caramel and oak."
      },
      {
        "stage": "Finish",
        "line": "Gentle oak, cocoa and cinnamon; warmth increases late."
      }
    ]
  },
  "high-west-campfire": {
    "name": "High West Campfire",
    "family": "Whiskey",
    "sampleYear": null,
    "dateLabel": "February 6, 2024 review · 2023 Campfire, batch 22G01, 46%; producer-provided sample",
    "checkedAt": "2026-12-26",
    "sourceName": "Breaking Bourbon",
    "sourceUrl": "https://www.breakingbourbon.com/review/high-west-campfire-2023",
    "rows": [
      {
        "stage": "Palate",
        "line": "Vanilla, light wood and corn sweetness, white pepper, leather, mild rye spice and a hint of smoke."
      },
      {
        "stage": "Aroma",
        "line": "Pronounced campfire and peat smoke, marshmallow toast, hickory and a trace of corn."
      },
      {
        "stage": "Finish",
        "line": "Soft dry oak, sweet vanilla, rye and cinnamon, leather and a lingering hint of smoky peat."
      }
    ]
  },
  "old-forester-rye": {
    "name": "Old Forester Rye",
    "family": "Whiskey",
    "sampleYear": null,
    "dateLabel": "February 7, 2019 launch-period review · 50%; producer-provided sample, batch unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Breaking Bourbon",
    "sourceUrl": "https://www.breakingbourbon.com/review/old-forester-rye",
    "rows": [
      {
        "stage": "Palate",
        "line": "Faint banana, clove, allspice and nutmeg, rounded out by cocoa and a touch of nuttiness; relatively light for the strength."
      },
      {
        "stage": "Aroma",
        "line": "Floral notes, brown-sugar sweetness and zesty citrus."
      },
      {
        "stage": "Finish",
        "line": "Peppercorn spice transitions toward brown sugar; medium-length, sweet-leaning."
      }
    ]
  },
  "high-west-american-prairie": {
    "name": "High West American Prairie Bourbon",
    "family": "Whiskey",
    "sampleYear": "2021",
    "dateLabel": "2021 IWSC judged historical American Prairie Bourbon sample · 46%, 750 mL; tasting date and batch unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "International Wine & Spirit Competition",
    "sourceUrl": "https://iwsc.net/results/detail/115333/high-west-american-prairie-bourbon-whiskey",
    "rows": [
      {
        "stage": "Recorded flavor context",
        "line": "Nutty with sweet fruit and confection-like accents."
      },
      {
        "stage": "Aroma",
        "line": "Quiet cinnamon and baking spice."
      },
      {
        "stage": "Finish",
        "line": "An abrupt, short close."
      }
    ]
  },
  "belvedere-organic-vodka": {
    "name": "Belvedere Organic Vodka",
    "family": "Spirit",
    "sampleYear": "2025",
    "dateLabel": "2025 IWSC judged sample · Belvedere Organic Vodka, 40%, 700 mL; tasting date and batch unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "International Wine & Spirit Competition",
    "sourceUrl": "https://iwsc.net/results/detail/163841/organic-vodka",
    "rows": [
      {
        "stage": "Palate",
        "line": "Fruit impressions with caramel and pepper, rounded by rich maple-like sweetness."
      },
      {
        "stage": "Aroma",
        "line": "Vanilla with delicate floral notes."
      },
      {
        "stage": "Finish",
        "line": "Crisp, refreshing mineral character."
      }
    ]
  },
  "chopin-potato-vodka": {
    "name": "Chopin Potato Vodka",
    "family": "Spirit",
    "sampleYear": null,
    "dateLabel": "February 26, 2025 tasting · Chopin Potato Vodka, 40% reference sample; batch unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Beverage Testing Institute",
    "sourceUrl": "https://www.tastings.com/Spirits-Review/Chopin-Potato-Vodka-Poland-03-01-2025.aspx",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Savoury sourdough toast, mushroom, herbed browned butter and lily-like floral notes; a satiny, dry-fruity medium body."
      },
      {
        "stage": "Aroma",
        "line": "Dark toasted sourdough, savoury mushrooms, brown butter with herbs and lily."
      },
      {
        "stage": "Finish",
        "line": "Very long and warming, with salted roast nuts, peppered potato-chip and mineral impressions."
      }
    ]
  },
  "skyy-vodka": {
    "name": "SKYY Vodka",
    "family": "Spirit",
    "sampleYear": null,
    "dateLabel": "Distiller expert review · 2021 refresh, 40% reference; exact review date and batch unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Stephanie Moreno / Distiller",
    "sourceUrl": "https://distiller.com/spirits/skyy-vodka-new-formula",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Gentle grain sweetness and a soft, less oily mouthfeel than the prior formulation in this reviewer’s comparison."
      },
      {
        "stage": "Aroma",
        "line": "Mellow cereal sweetness, lightly salted cracker and lemon peel."
      },
      {
        "stage": "Finish",
        "line": "Bittersweet close with a mild alcohol warmth."
      }
    ]
  },
  "elit-vodka-by-stoli": {
    "name": "elit Vodka by Stoli",
    "family": "Spirit",
    "sampleYear": null,
    "dateLabel": "March 28, 2026 review · author’s own tasting notes, elit Vodka 40%, 750 mL listed; tasting date and batch unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Joseph V. Micallef / Forbes",
    "sourceUrl": "https://www.forbes.com/sites/joemicallef/2026/03/28/the-worlds-best-vodka-according-to-the-beverage-testing-institute/",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Dense, silky softness with sweet grain, faint anise, mild pepper and a chalk-like mineral nuance."
      },
      {
        "stage": "Aroma",
        "line": "Subtle cereal, white pepper, mineral-water and cream impressions."
      },
      {
        "stage": "Finish",
        "line": "Long, clean and drying, with gentle pepper, grain and chalky minerality."
      }
    ]
  },
  "wheatley-vodka": {
    "name": "Wheatley Vodka",
    "family": "Spirit",
    "sampleYear": "2017",
    "dateLabel": "2017 IWSC judged historical Wheatley Vodka sample · 41%; tasting date, batch and volume unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "International Wine & Spirit Competition",
    "sourceUrl": "https://iwsc.net/results/detail/81698/wheatley-vodka",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Rounded, airy mouthfeel, mildly sweet, with fleeting caramel custard impressions."
      },
      {
        "stage": "Aroma",
        "line": "Subtle confectionery, buttered popcorn, brûléed custard and chocolate wafer."
      },
      {
        "stage": "Finish",
        "line": "Clean, crisp ending with a textured cereal character."
      }
    ]
  },
  "jack-daniels-old-no-7-tennessee-whiskey": {
    "name": "Jack Daniel's Old No. 7 Tennessee Whiskey",
    "family": "Whiskey",
    "sampleYear": null,
    "dateLabel": "May 12, 2025 firsthand review · Old No. 7, 40%; sample day and batch unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Jonah Flicker / Men's Journal",
    "sourceUrl": "https://www.mensjournal.com/drink/jack-daniels-old-no-7-review",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Light, slightly oily texture; banana sweetness, dried fruit, toasted nuts and milk-chocolate impressions."
      },
      {
        "stage": "Aroma",
        "line": "Vanilla, maple and brown-sugar character."
      },
      {
        "stage": "Finish",
        "line": "Little perceived alcohol warmth in this sample."
      }
    ]
  },
  "jack-daniels-single-barrel-select": {
    "name": "Jack Daniel's Single Barrel Select",
    "family": "Whiskey",
    "sampleYear": null,
    "dateLabel": "October 24, 2025 review · 47% barrel 24-04154, barrel house 3-07, bottled May 2, 2024; producer-supplied review sample",
    "checkedAt": "2026-12-26",
    "sourceName": "Nick Beiter / Breaking Bourbon",
    "sourceUrl": "https://www.breakingbourbon.com/review/jack-daniels-single-barrel-select-2025",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Maple-like and caramelized sweetness turns to seasoned oak; fleeting banana, tobacco and graham cracker, with a warming medium body."
      },
      {
        "stage": "Aroma",
        "line": "Caramel, vanilla and banana with oak, white pepper and apricot."
      },
      {
        "stage": "Finish",
        "line": "Pepper and charred oak give way to custard-like vanilla, caramel and toasted marshmallow, then a more savory, dry close."
      }
    ]
  },
  "crown-royal-deluxe": {
    "name": "Crown Royal Deluxe",
    "family": "Whiskey",
    "sampleYear": null,
    "dateLabel": "January 10, 2025 article update · firsthand Fine De Luxe 40% reference; sample day and batch unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Jonah Flicker / Men's Journal",
    "sourceUrl": "https://www.mensjournal.com/drink/crown-royal-canadian-whisky-review",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Light, relatively thin mouthfeel; caramel and honey sweetness, soft vanilla and red-berry notes."
      },
      {
        "stage": "Aroma",
        "line": "Apple with brown sugar and vanilla."
      },
      {
        "stage": "Finish",
        "line": "Fades quickly with molasses and custard impressions."
      }
    ]
  },
  "tullamore-dew-original": {
    "name": "Tullamore D.E.W. Original",
    "family": "Whiskey",
    "sampleYear": "2024",
    "dateLabel": "2024 TAG results listing · Original Blended Irish Whiskey, 40%; sample day and batch unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "TAG Global Spirits Awards",
    "sourceUrl": "https://tagspiritsawards.com/result/tullamore-d-e-w-original-blended-irish-whiskey/",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Toffee-led sweetness, maple, walnut and honey in a supple medium body."
      },
      {
        "stage": "Aroma",
        "line": "Custard-like vanilla and toffee, malt, black tea, cereal and dried fruit."
      },
      {
        "stage": "Finish",
        "line": "Crisp close."
      }
    ]
  },
  "proper-no-twelve": {
    "name": "Proper No. Twelve",
    "family": "Whiskey",
    "sampleYear": null,
    "dateLabel": "June 3, 2023 panel article update · original blended Irish whiskey, 40%; sample day and batch unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Liquor.com tasting panel",
    "sourceUrl": "https://www.liquor.com/proper-number-twelve-irish-whiskey-review-5225018",
    "rows": [
      {
        "stage": "Palate",
        "line": "Apricot, green apple, honeyed caramel and pepper; drying."
      },
      {
        "stage": "Aroma",
        "line": "Sharp citrus candy, vanilla and grain."
      },
      {
        "stage": "Finish",
        "line": "Brief and hot, with caramel and a drying grip."
      }
    ]
  },
  "angels-envy-finished-rye": {
    "name": "Angel's Envy Finished Rye",
    "family": "Whiskey",
    "sampleYear": null,
    "dateLabel": "August 16, 2024 review · rum-cask finished rye 50%, batch21R bottle1334; producer-supplied sample",
    "checkedAt": "2026-12-26",
    "sourceName": "Nick Beiter / Breaking Bourbon",
    "sourceUrl": "https://breakingbourbon.com/review/angels-envy-finished-rye",
    "rows": [
      {
        "stage": "Palate",
        "line": "Dense dessert-like sweetness of maple and molasses, gingerbread, toasted marshmallow and vanilla; light oak, graham cracker and late rye-pepper spice."
      },
      {
        "stage": "Aroma",
        "line": "Maple sugar, ginger biscuit and sweet pastry, faint rye and white pepper behind them."
      },
      {
        "stage": "Finish",
        "line": "An initial rye-spice rise yields to toasted brown sugar with a savory tobacco nuance."
      }
    ]
  },
  "knob-creek-rye": {
    "name": "Knob Creek Rye",
    "family": "Whiskey",
    "sampleYear": null,
    "dateLabel": "July 19, 2023 review · specifically 7 Year Rye 50%, batch unstated; publication discloses purchased or supplied sample without specifying which",
    "checkedAt": "2026-12-26",
    "sourceName": "Scott Bernard Nelson / The Whiskey Wash",
    "sourceUrl": "https://thewhiskeywash.com/american-whiskey/whiskey-review-knob-creek-7-year-rye/",
    "rows": [
      {
        "stage": "Palate",
        "line": "Sweet vanilla, cinnamon-seasoned apple and buttery brown-sugar cookie impressions, with subdued rye spice."
      },
      {
        "stage": "Aroma",
        "line": "Very ripe banana, cinnamon-crumble coffee cake and almonds."
      },
      {
        "stage": "Finish",
        "line": "Gentle honey-like sweetness falls away fairly quickly."
      }
    ]
  },
  "woodford-reserve-rye": {
    "name": "Woodford Reserve Rye",
    "family": "Whiskey",
    "sampleYear": null,
    "dateLabel": "March 1, 2022 Buying Guide issue · standard rye, blind review, 45.2%, 750 mL; tasting day and batch unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Kara Newman / Wine Enthusiast",
    "sourceUrl": "https://www.wineenthusiast.com/buying-guide/woodford-reserve-rye/",
    "rows": [
      {
        "stage": "Palate",
        "line": "Rather lean in flavor, with roasted coffee, bitter cocoa, charred wood and clove."
      },
      {
        "stage": "Aroma",
        "line": "Prominent vanilla fragrance."
      },
      {
        "stage": "Finish",
        "line": "Long and drying."
      }
    ]
  },
  "basil-hayden-dark-rye": {
    "name": "Basil Hayden Dark Rye",
    "family": "Whiskey",
    "sampleYear": null,
    "dateLabel": "September 22, 2021 review · 2021 Dark Rye 40%, port-containing rye blend; producer-supplied sample, batch unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Nick Beiter / Breaking Bourbon",
    "sourceUrl": "https://www.breakingbourbon.com/review/basil-hayden-dark-rye",
    "rows": [
      {
        "stage": "Palate",
        "line": "Maraschino cherry, currants and plum lead; a dry leathery undertone with faint caramel, oak and rye spice."
      },
      {
        "stage": "Aroma",
        "line": "Strawberry preserve and dark cherry against seasoned oak, with gentle rye spice."
      },
      {
        "stage": "Finish",
        "line": "Dark fruit lingers but grows increasingly dry and savory."
      }
    ]
  },
  "redemption-rye": {
    "name": "Redemption Rye",
    "family": "Whiskey",
    "sampleYear": null,
    "dateLabel": "August 29, 2024 firsthand review · standard 46%, batch271, historical pre-2026 refresh; sample day unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Brad / Secret Whiskey Society",
    "sourceUrl": "https://secretwhiskeysociety.com/redemption-rye-review/",
    "rows": [
      {
        "stage": "Palate",
        "line": "Honey-forward sweetness with rye grain, vanilla and soft oak; citrus, apple, peach, mint and floral notes."
      },
      {
        "stage": "Aroma",
        "line": "Honey and vanilla, earthy bread-like rye, light fruit, florals and subtle oak."
      },
      {
        "stage": "Finish",
        "line": "Lingering honeyed sweetness supported by rye grain and spice."
      }
    ]
  },
  "angels-envy-kentucky-straight-bourbon-finished-in-port-wine-barrels": {
    "name": "Angel's Envy Kentucky Straight Bourbon Finished in Port Wine Barrels",
    "family": "Whiskey",
    "sampleYear": null,
    "dateLabel": "November 17, 2020 review · standard port-finished bourbon 43.3%, producer-supplied sample, batch unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Jordan Moskal / Breaking Bourbon",
    "sourceUrl": "https://www.breakingbourbon.com/review/angels-envy-bourbon-port-finish",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Delicate vanilla and oak with leather undertones, green peppercorn and sweet raisin; relatively thin mouthfeel."
      },
      {
        "stage": "Aroma",
        "line": "Soft oak and vanilla, faint berry preserve, peanut-shell and syrup impressions."
      },
      {
        "stage": "Finish",
        "line": "Brief berry preserve, oak, vanilla and rye spice recede into dry wood and a lingering mild spice."
      }
    ]
  },
  "four-roses-bourbon-formerly-yellow-label": {
    "name": "Four Roses Bourbon (formerly Yellow Label)",
    "family": "Whiskey",
    "sampleYear": null,
    "dateLabel": "September 28, 2022 review · standard 80-proof core bourbon 40%, producer-supplied sample, batch unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Nick Beiter / Breaking Bourbon",
    "sourceUrl": "https://breakingbourbon.com/review/four-roses-bourbon",
    "rows": [
      {
        "stage": "Palate",
        "line": "Light spice and floral impressions with apricot and peach with a touch of caramel and oak."
      },
      {
        "stage": "Aroma",
        "line": "Gentle dried apricot and peach, citrus blossom and lavender; faint spice and fresh oak."
      },
      {
        "stage": "Finish",
        "line": "Fruit and floral character slowly recede, leaving light brown sugar and mellow spice."
      }
    ]
  },
  "wl-weller-special-reserve": {
    "name": "W.L. Weller Special Reserve",
    "family": "Whiskey",
    "sampleYear": null,
    "dateLabel": "November 19, 2020 review · Special Reserve 45%, purchase in 2020 stated but supplied sample also disclosed; acquisition unclear, batch unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Nick Beiter / Breaking Bourbon",
    "sourceUrl": "https://www.breakingbourbon.com/review/weller-special-reserve-2020",
    "rows": [
      {
        "stage": "Palate",
        "line": "Gentle, pronounced sweetness with honey, caramel, vanilla and subtle fruit; a small oak accent."
      },
      {
        "stage": "Aroma",
        "line": "Soft vanilla, honey and caramel with faint oak and a floral accent."
      },
      {
        "stage": "Finish",
        "line": "A little warmth and stronger oak give way to returning honey and caramel; delicate ending."
      }
    ]
  },
  "knob-creek-bourbon": {
    "name": "Knob Creek Bourbon",
    "family": "Whiskey",
    "sampleYear": null,
    "dateLabel": "November 12, 2020 review · specifically 9 Year small-batch bourbon 50%, producer-supplied sample, batch unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Jordan Moskal / Breaking Bourbon",
    "sourceUrl": "https://www.breakingbourbon.com/review/knob-creek-small-batch-9-year-bourbon",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Oak takes the lead alongside green peppercorn, mild sweet vanilla and toasted caramel; comparatively light mouthfeel."
      },
      {
        "stage": "Aroma",
        "line": "A little nuttiness, vanilla and gentle oak, caramel, faint char and fresh marshmallow."
      },
      {
        "stage": "Finish",
        "line": "Mature oak, vanilla and leather, followed by black pepper and rye spice; woody warmth persists."
      }
    ]
  },
  "michters-us1-small-batch-bourbon": {
    "name": "Michter's US*1 Small Batch Bourbon",
    "family": "Whiskey",
    "sampleYear": null,
    "dateLabel": "November 29, 2025 panel tasting · US*1 Small Batch Straight Bourbon 45.7%, 700 mL, batch unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Alexander Thürer, Roland Graf and Erhard Ruthner / Falstaff",
    "sourceUrl": "https://www.falstaff.com/en/spirits/michters-distillery-llc-michters-us1-small-batch-straight-bourbon",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Soft opening becomes fuller mid-palate, combining honey-like sweetness, spice, oak, vanilla and caramel with a faint fruity accent."
      },
      {
        "stage": "Aroma",
        "line": "Expressive vanilla, oak, caramel and spice, with sweetness and a trace of almond."
      },
      {
        "stage": "Finish",
        "line": "Long, balanced and full in texture."
      }
    ]
  },
  "amaro-montenegro": {
    "name": "Amaro Montenegro",
    "family": "Spirit",
    "sampleYear": null,
    "dateLabel": "June 12, 2006 Buying Guide issue · blind review, Montenegro Amaro 23%; actual tasting day and batch unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "P.P. / Wine Enthusiast",
    "sourceUrl": "https://www.wineenthusiast.com/buying-guide/montenegro-amaro/",
    "rows": [
      {
        "stage": "Palate",
        "line": "Sweet opening develops a mild herbal bitterness, with a gentler mandarin-peel sweetness mid-palate."
      },
      {
        "stage": "Aroma",
        "line": "Orange rind, fresh coriander, red cherry, pekoe tea and a cucumber-like scent."
      },
      {
        "stage": "Finish",
        "line": "Moderate bittersweet citrus impression."
      }
    ]
  },
  "cointreau-lunique": {
    "name": "Cointreau L’Unique",
    "family": "Spirit",
    "sampleYear": null,
    "dateLabel": "October 18, 2024 tasting · Cointreau L’Unique 40%, 700 mL; batch unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Falstaff",
    "sourceUrl": "https://www.falstaff.com/en/spirits/cointreau-cointreau-lunique-1",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Dense, balanced palate combining fruity orange and sweetness with lifted aromatic citrus."
      },
      {
        "stage": "Aroma",
        "line": "Bright orange-peel fragrance, fresh blood orange and bitter orange impressions."
      },
      {
        "stage": "Finish",
        "line": "Pronounced, sweet citrus-zest character."
      }
    ]
  },
  "plymouth-sloe-gin": {
    "name": "Plymouth Sloe Gin",
    "family": "Spirit",
    "sampleYear": null,
    "dateLabel": "August 8, 2012 sampled · Plymouth sloe gin liqueur 26%; batch unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Simon Difford / Difford’s Guide",
    "sourceUrl": "https://www.diffordsguide.com/beer-wine-spirits/197/plymouth-sloe-gin-liqueur",
    "rows": [
      {
        "stage": "Palate",
        "line": "Dry initial impression becomes smooth and sweet, with cherry preserve, raspberry, fig, clove, honey and cooked fruit; orange zest and pepper provide balance."
      },
      {
        "stage": "Aroma",
        "line": "Ripe berry aroma, bitter cherry, raspberry preserve, fig and clove, floral citrus honey and cooked fruit."
      },
      {
        "stage": "Finish",
        "line": "Rich sweet-candy impression with tart berry preserves and almond-like sweetness."
      }
    ]
  },
  "gray-whale-gin": {
    "name": "Gray Whale Gin",
    "family": "Spirit",
    "sampleYear": null,
    "dateLabel": "August 1, 2019 Buying Guide issue · blind review, Gray Whale Gin 43%, 750 mL; actual tasting day and batch unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Kara Newman / Wine Enthusiast",
    "sourceUrl": "https://www.wineenthusiast.com/buying-guide/gray-whale-gin/",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Slightly viscous, slick texture with lemon and a faint saline accent."
      },
      {
        "stage": "Aroma",
        "line": "Mild nose led by anise-like fragrance."
      },
      {
        "stage": "Finish",
        "line": "Brisk and cooling, with a sea-breeze impression."
      }
    ]
  },
  "st-george-botanivore": {
    "name": "St. George Botanivore",
    "family": "Spirit",
    "sampleYear": null,
    "dateLabel": "April 1, 2012 Buying Guide issue · blind review, Botanivore Gin 45%, 750 mL; actual tasting day and batch unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Kara Newman / Wine Enthusiast",
    "sourceUrl": "https://www.wineenthusiast.com/buying-guide/st-george-botanivore-gin/",
    "rows": [
      {
        "stage": "Palate",
        "line": "Gentle, sweet-tasting impression."
      },
      {
        "stage": "Aroma",
        "line": "Light citrus fragrance."
      },
      {
        "stage": "Finish",
        "line": "Floral finale suggestive of rose petals, violet and honeysuckle."
      }
    ]
  },
  "old-forester-1870-original-batch": {
    "name": "Old Forester 1870 Original Batch",
    "family": "Whiskey",
    "sampleYear": null,
    "dateLabel": "January 6, 2015 published review · historical 90 proof, company-supplied sample; batch and tasting day unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Eric Hasman / Breaking Bourbon",
    "sourceUrl": "https://www.breakingbourbon.com/review/old-forester-1870-original-batch-bourbon",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Fruit-led, with caramel sweetness and gentle oak; light body and thin mouthfeel."
      },
      {
        "stage": "Aroma",
        "line": "Bright fruit and floral scents over vanilla, caramel and wood."
      },
      {
        "stage": "Finish",
        "line": "Sweetness recedes into cinnamon, nutmeg and other baking spices, with a persistent oak accent."
      }
    ]
  },
  "old-forester-1897-bottled-in-bond": {
    "name": "Old Forester 1897 Bottled in Bond",
    "family": "Whiskey",
    "sampleYear": null,
    "dateLabel": "July 4, 2015 published review · historical 100 proof, company-supplied sample; batch and tasting day unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Nick Beiter / Breaking Bourbon",
    "sourceUrl": "https://www.breakingbourbon.com/review/old-forester-1897-bottle-in-bond-bourbon",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Dark fruit leads, with caramel, vanilla, oak and balancing spice; mouth-coating texture."
      },
      {
        "stage": "Aroma",
        "line": "Vivid fruit fragrance with flowers, oak and a little warming alcohol."
      },
      {
        "stage": "Finish",
        "line": "Extended finish with lingering fruit-led sweetness gradually giving way to gentle spice."
      }
    ]
  },
  "mellow-corn": {
    "name": "Mellow Corn",
    "family": "Whiskey",
    "sampleYear": null,
    "dateLabel": "September 5, 2016 published review · historical 100 proof, company-supplied sample; batch and tasting day unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Jordan Moskal / Breaking Bourbon",
    "sourceUrl": "https://www.breakingbourbon.com/review/mellow-corn-whiskey",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Corn, pronounced vanilla, dried banana, toasted wood and mixed nuts in a light-textured sip."
      },
      {
        "stage": "Aroma",
        "line": "Fresh corn character, vanilla, sweet plantain, gentle wood and a faint alcohol scent."
      },
      {
        "stage": "Finish",
        "line": "Vanilla and corn dominate, with a trace of fruit juice and mild initial warmth; corn lingers."
      }
    ]
  },
  "russells-reserve-10-year-old-bourbon": {
    "name": "Russell's Reserve 10 Year Old Bourbon",
    "family": "Whiskey",
    "sampleYear": null,
    "dateLabel": "June 2, 2006 Buying Guide issue · historical blind review of 45% bourbon; actual tasting day and batch unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "P.P. / Wine Enthusiast",
    "sourceUrl": "https://www.wineenthusiast.com/buying-guide/wild-turkey-russells-reserve-10-year-old-kentucky-straight-bourbon-whiskey/",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Corn sweetness first, then a little butterscotch and maple; full body with an oily mid-palate."
      },
      {
        "stage": "Aroma",
        "line": "Wood and pine-like scents with underlying dry grains and resin."
      },
      {
        "stage": "Finish",
        "line": "Dark honey and almond confection impressions."
      }
    ]
  },
  "widow-jane-10-year": {
    "name": "Widow Jane 10 Year",
    "family": "Whiskey",
    "sampleYear": "2026",
    "dateLabel": "July 22, 2026 lab tasting · 45.5% blended straight bourbon, batch unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Beverage Testing Institute",
    "sourceUrl": "https://www.tastings.com/Spirits-Review/Widow-Jane-10-Year-Old-Blended-Straight-Bourbon-Whiskey-USA-91-Proof-08-02-2026.aspx",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Fig pastry, caramel and maple with browned butter; somewhat dry medium to full body."
      },
      {
        "stage": "Aroma",
        "line": "Fig pastry, caramel and buttery maple fragrance."
      },
      {
        "stage": "Finish",
        "line": "Warming, fairly long close with dark walnuts, roasted pineapple, toasted honey-wheat bread and nougat."
      }
    ]
  },
  "old-rip-van-winkle-10-year": {
    "family": "Whiskey",
    "name": "Old Rip Van Winkle 10 Year",
    "sampleYear": null,
    "dateLabel": "November 22, 2018 published comparison · 2018 release; bottle sealed before sampling; tasting day and proof unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Eric Hasman / Breaking Bourbon",
    "sourceUrl": "https://breakingbourbon.com/article/tasting-pappy-does-it-live-up-to-the-hype",
    "rows": [
      {
        "stage": "Palate",
        "line": "Nutmeg and tobacco edge against scorched caramel."
      },
      {
        "stage": "Aroma",
        "line": "Soft caramel and butterscotch with gingerbread spice."
      },
      {
        "stage": "Finish",
        "line": "Very dry, oak-heavy and hot."
      }
    ]
  },
  "van-winkle-special-reserve-12-year-lot-b": {
    "family": "Whiskey",
    "name": "Van Winkle Special Reserve 12 Year Lot B",
    "sampleYear": null,
    "dateLabel": "November 22, 2018 published comparison · 2013 release; open bottle, under one-third full; tasting day and proof unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Eric Hasman / Breaking Bourbon",
    "sourceUrl": "https://breakingbourbon.com/article/tasting-pappy-does-it-live-up-to-the-hype",
    "rows": [
      {
        "stage": "Palate",
        "line": "Sweet apricot-led fruit, cherry, peach and subdued oak."
      },
      {
        "stage": "Aroma",
        "line": "Apple and stone fruit with vanilla and restrained wood."
      },
      {
        "stage": "Finish",
        "line": "Cherries linger with oak."
      }
    ]
  },
  "van-winkle-family-reserve-rye-13-year": {
    "family": "Whiskey",
    "name": "Van Winkle Family Reserve Rye 13 Year",
    "sampleYear": null,
    "dateLabel": "November 22, 2018 published comparison · 2014 release; open bottle, over two-thirds full; tasting day and proof unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Eric Hasman / Breaking Bourbon",
    "sourceUrl": "https://breakingbourbon.com/article/tasting-pappy-does-it-live-up-to-the-hype",
    "rows": [
      {
        "stage": "Palate",
        "line": "Gentle black pepper and cinnamon balanced by caramel and vanilla."
      },
      {
        "stage": "Aroma",
        "line": "Caramel sweetness, vanilla, fresh wood and cinnamon."
      },
      {
        "stage": "Finish",
        "line": "Buttery toffee, wood, gentle spice and fruit nuance."
      }
    ]
  },
  "pappy-van-winkle-family-reserve-15-year": {
    "family": "Whiskey",
    "name": "Pappy Van Winkle Family Reserve 15 Year",
    "sampleYear": null,
    "dateLabel": "November 22, 2018 published comparison · 2014 release; open bottle, over two-thirds full; tasting day and proof unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Eric Hasman / Breaking Bourbon",
    "sourceUrl": "https://breakingbourbon.com/article/tasting-pappy-does-it-live-up-to-the-hype",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Cherry sweetness meets leather, cinnamon and vanilla; buttery, oily texture after several sips."
      },
      {
        "stage": "Aroma",
        "line": "Cedar with blueberry, cherry, a honey nuance and restrained oak."
      },
      {
        "stage": "Finish",
        "line": "Wood and caramel linger, alongside cloves and wheat."
      }
    ]
  },
  "pappy-van-winkle-family-reserve-20-year": {
    "family": "Whiskey",
    "name": "Pappy Van Winkle Family Reserve 20 Year",
    "sampleYear": null,
    "dateLabel": "November 22, 2018 published comparison · 2016 release; open bottle, just over half full; tasting day and proof unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Eric Hasman / Breaking Bourbon",
    "sourceUrl": "https://breakingbourbon.com/article/tasting-pappy-does-it-live-up-to-the-hype",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Fruit-punch-like cherry, cinnamon warmth and buttery texture."
      },
      {
        "stage": "Aroma",
        "line": "Maple, raisins, cherry and vanilla over oak."
      },
      {
        "stage": "Finish",
        "line": "Some dryness, with vanilla, spice and oak."
      }
    ]
  },
  "pappy-van-winkle-family-reserve-23-year": {
    "family": "Whiskey",
    "name": "Pappy Van Winkle Family Reserve 23 Year",
    "sampleYear": null,
    "dateLabel": "November 22, 2018 published comparison · 2016 release; open bottle, half full; tasting day and proof unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Eric Hasman / Breaking Bourbon",
    "sourceUrl": "https://breakingbourbon.com/article/tasting-pappy-does-it-live-up-to-the-hype",
    "rows": [
      {
        "stage": "Palate",
        "line": "Candy corn sweetness alongside cherry, vanilla and prominent oak."
      },
      {
        "stage": "Aroma",
        "line": "Sweet almond and cherry over caramel and gentler wood."
      },
      {
        "stage": "Finish",
        "line": "A dry-leaning close with walnut, oak and dark raspberry."
      }
    ]
  },
  "nikka-miyagikyo-single-malt": {
    "family": "Whiskey",
    "name": "Nikka Miyagikyo Single Malt",
    "sampleYear": "2024",
    "dateLabel": "2024 Singapore masterclass · updated January 30, 2025; 45%, 70cl reference; sample batch/day unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Tina Gellie / Decanter",
    "sourceUrl": "https://www.decanter.com/wine-reviews-tastings/nikka-whisky-masterclass-dfwe-singapore-2024-543429/",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Oily texture with banana-fudge richness, raisin, chocolate spice and smoked almonds."
      }
    ]
  },
  "nikka-yoichi-single-malt": {
    "family": "Whiskey",
    "name": "Nikka Yoichi Single Malt",
    "sampleYear": "2024",
    "dateLabel": "2024 Singapore masterclass · updated January 30, 2025; 45%, 70cl reference; sample batch/day unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Tina Gellie / Decanter",
    "sourceUrl": "https://www.decanter.com/wine-reviews-tastings/nikka-whisky-masterclass-dfwe-singapore-2024-543429/",
    "rows": [
      {
        "stage": "Recorded flavor context",
        "line": "Fresh saline impression with gentle peat, ripe pear and sweet citrus; smooth, balanced smoky style."
      }
    ]
  },
  "nikka-taketsuru-pure-malt": {
    "family": "Whiskey",
    "name": "Nikka Taketsuru Pure Malt",
    "sampleYear": "2024",
    "dateLabel": "2024 Singapore masterclass · updated January 30, 2025; 43%, 70cl reference; sample batch/day unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Tina Gellie / Decanter",
    "sourceUrl": "https://www.decanter.com/wine-reviews-tastings/nikka-whisky-masterclass-dfwe-singapore-2024-543429/",
    "rows": [
      {
        "stage": "Recorded flavor context",
        "line": "Fruit-led character and deep caramel richness with spice."
      }
    ]
  },
  "hibiki-21-year": {
    "family": "Whiskey",
    "name": "Hibiki 21 Year",
    "sampleYear": null,
    "dateLabel": "March 1, 2016 issue · historical blind Buying Guide review, 43%, 750 ml; tasting day and batch unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Kara Newman / Wine Enthusiast",
    "sourceUrl": "https://www.wineenthusiast.com/buying-guide/hibiki-21-years-old/",
    "rows": [
      {
        "stage": "Palate",
        "line": "Custardy caramel and apricot impressions, with dry oak, tobacco leaf and a trace of peat smoke."
      },
      {
        "stage": "Aroma",
        "line": "Dried apricot with a crème brûlée-like sweetness."
      }
    ]
  },
  "oban-14-year": {
    "family": "Whiskey",
    "name": "Oban 14 Year",
    "sampleYear": "2014",
    "dateLabel": "2014 IWSC judged sample · 14 Year Old; tasting date, proof and lot unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "International Wine & Spirit Competition",
    "sourceUrl": "https://www.iwsc.net/results/detail/54786/oban-14-yo-single-malt-scotch-whisky",
    "rows": [
      {
        "stage": "Palate",
        "line": "Apricot and tangerine lead, with lemon nuance and integrated oak."
      },
      {
        "stage": "Aroma",
        "line": "Sherry-like fruit and a thread of smoke, opening into floral scents."
      },
      {
        "stage": "Finish",
        "line": "Sherry and smoke linger."
      }
    ]
  },
  "herradura-blanco": {
    "family": "Spirit",
    "name": "Herradura Blanco",
    "sampleYear": "2026",
    "dateLabel": "2026 Bartender Spirits Awards judged Blanco (not Silver); strength unstated, tasting day and lot unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Bartender Spirits Awards",
    "sourceUrl": "https://bartenderspiritsawards.com/en/winner-companies/2026/banter-pr-3669.htm",
    "rows": [
      {
        "stage": "Palate",
        "line": "Savory herbal and vegetal character with saline, subtle char and neem-oil impressions."
      },
      {
        "stage": "Aroma",
        "line": "The same jointly reported herbal, vegetal, saline, char and neem-oil character."
      },
      {
        "stage": "Finish",
        "line": "Smooth and balanced."
      }
    ]
  },
  "herradura-reposado": {
    "family": "Spirit",
    "name": "Herradura Reposado",
    "sampleYear": "2026",
    "dateLabel": "2026 Bartender Spirits Awards judged Reposado; strength, tasting day and lot unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Bartender Spirits Awards",
    "sourceUrl": "https://bartenderspiritsawards.com/en/winner-companies/2026/banter-pr-3669.htm",
    "rows": [
      {
        "stage": "Palate",
        "line": "Structured, with pepper and American oak impressions."
      },
      {
        "stage": "Aroma",
        "line": "Cooked agave and faint char beneath rich caramel and vanilla."
      },
      {
        "stage": "Finish",
        "line": "Warming and somewhat dry."
      }
    ]
  },
  "herradura-anejo": {
    "family": "Spirit",
    "name": "Herradura Añejo",
    "sampleYear": null,
    "dateLabel": "May 1, 2020 page update · 40% historical Añejo reference; actual tasting day and lot unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Simon Difford / Difford’s Guide",
    "sourceUrl": "https://www.diffordsguide.com/beer-wine-spirits/1120/herradura-anejo-tequila",
    "rows": [
      {
        "stage": "Palate",
        "line": "Vanilla-laden oak, caramel, cinnamon, banana cake and dried fruits."
      },
      {
        "stage": "Aroma",
        "line": "Savory vegetables, banana and leather, with caramel, nuts and a briny olive nuance."
      },
      {
        "stage": "Finish",
        "line": "Fruit and vanilla persist through generous spice and a light black-pepper accent."
      }
    ]
  },
  "siete-leguas-reposado": {
    "family": "Spirit",
    "name": "Siete Leguas Reposado",
    "sampleYear": "2011",
    "dateLabel": "November 19, 2011 historical tasting · page updated June 5, 2017; 40%, lot unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Simon Difford / Difford’s Guide",
    "sourceUrl": "https://www.diffordsguide.com/beer-wine-spirits/1324/7-siete-leguas-reposado",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Rounded full body with apple sweetness, mango, peach, banana and vanilla; brisk citrus, cinnamon and pepper."
      },
      {
        "stage": "Aroma",
        "line": "Pear and peach with delicate pine, dill and agave."
      },
      {
        "stage": "Finish",
        "line": "Long agave and herbal aftertaste, lifted by salt, pepper and citrus."
      }
    ]
  },
  "tequila-avion-reserva-44": {
    "family": "Spirit",
    "name": "Tequila Avión Reserva 44",
    "sampleYear": "2024",
    "dateLabel": "2024 TAG Global Spirits Awards judged Reserva 44 Extra Añejo; 40%, tasting day and lot unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "TAG Global Spirits Awards",
    "sourceUrl": "https://tagspiritsawards.com/result/avion-reserva-44-extra-anejo-100-agave-tequila/",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Agave with vanilla, dried fruit and charred oak; ample, medium-to-full body."
      },
      {
        "stage": "Aroma",
        "line": "Agave-led richness, honey, butterscotch, spice and golden raisins."
      },
      {
        "stage": "Finish",
        "line": "Extended, lingering close; specific finish flavors not separated."
      }
    ]
  },
  "blantons-gold-edition": {
    "family": "Whiskey",
    "name": "Blanton's Gold Edition",
    "sampleYear": "2015",
    "dateLabel": "2015-11-12 review · UK 700 mL Barrel 118, Warehouse H, Rick 20, bottle 176; 103 proof; dump date printed 11-12-12; tasting day unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Jordan Moskal / Breaking Bourbon (company-provided review sample)",
    "sourceUrl": "https://breakingbourbon.com/review/blantons-gold-edition",
    "rows": [
      {
        "stage": "Palate",
        "line": "Relatively dry, with toffee, hints of vanilla and honey, tobacco, dried fruit and pepper building toward the end."
      },
      {
        "stage": "Aroma",
        "line": "Hay and citrus with raisin-like dried fruit; slight alcohol scent."
      },
      {
        "stage": "Finish",
        "line": "Lingering spicy warmth, dry wood, leather, honey and rye character."
      }
    ]
  },
  "bakers-7-year-single-barrel-bourbon": {
    "family": "Whiskey",
    "name": "Baker's 7 Year Single Barrel Bourbon",
    "sampleYear": null,
    "dateLabel": "December 13 review (year and tasting day unstated) · 8 years 11 months, 107 proof; barreled February 2014, warehouse CL-X, floor 4 rack 52, serial 000135096",
    "checkedAt": "2026-12-26",
    "sourceName": "Harry Casazza / Bourbon Awareness",
    "sourceUrl": "https://www.bourbonaware.com/blog-2-1/bakers-bourbon-7-year-single-barrel-reviewtasting-notes",
    "rows": [
      {
        "stage": "Palate",
        "line": "A moderately thick sip with caramel, cinnamon, butterscotch and toffee; dry nuts, a trace of oak and cherry sweetness."
      },
      {
        "stage": "Aroma",
        "line": "Browned butter, baking spice, cinnamon and peanut brittle, backed by oak and faint char, orange and cherry."
      },
      {
        "stage": "Finish",
        "line": "Warming, medium-length finish with nuts, brown sugar, cinnamon-coated pecans, aged oak and a little tobacco."
      }
    ]
  },
  "henry-mckenna-single-barrel-bottled-in-bond-10-year": {
    "family": "Whiskey",
    "name": "Henry McKenna Single Barrel Bottled-in-Bond 10 Year",
    "sampleYear": "2025",
    "dateLabel": "2025-01-24 review · barrel 16219, filled December 11, 2013; 10 years, 100 proof; tasting day unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Nick Beiter / Breaking Bourbon (company-provided review sample)",
    "sourceUrl": "https://www.breakingbourbon.com/review/henry-mckenna-10-year-single-barrel-bottled-in-bond-bourbon",
    "rows": [
      {
        "stage": "Palate",
        "line": "Vanilla, caramel and oak in balance, with caramelized sugar, graham cracker and gradually rising rye spice."
      },
      {
        "stage": "Aroma",
        "line": "Caramel and vanilla over mature oak, with a touch of cinnamon; restrained intensity."
      },
      {
        "stage": "Finish",
        "line": "Rye spice gently recedes into honey, brown sugar, tobacco, leather and oak."
      }
    ]
  },
  "elijah-craig-barrel-proof": {
    "family": "Whiskey",
    "name": "Elijah Craig Barrel Proof",
    "sampleYear": "2026",
    "dateLabel": "2026-12-04 review · November 2026 release H-40, 124.4 proof, 12 years 8 months; tasting day unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Eric Hasman / Breaking Bourbon (company-provided review sample)",
    "sourceUrl": "https://www.breakingbourbon.com/review/elijah-craig-barrel-proof-bourbon-batch-h-40",
    "rows": [
      {
        "stage": "Palate",
        "line": "Stewed apple and cinnamon with roasted caramel, nutmeg, black cherry and sweet charred oak."
      },
      {
        "stage": "Aroma",
        "line": "Prominent brown sugar, then caramel, dark fruit, barrel char, molasses and clove."
      },
      {
        "stage": "Finish",
        "line": "Dark fruit and cherry give way to cocoa, molasses and gingerbread, with pepper and a lingering dry oak edge."
      }
    ]
  },
  "colonel-eh-taylor-jr-barrel-proof": {
    "family": "Whiskey",
    "name": "Colonel E.H. Taylor, Jr. Barrel Proof",
    "sampleYear": "2025",
    "dateLabel": "2026-05-14 review · fall 2025 release Batch 14, 127.2 proof; exact age and tasting day unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Eric Hasman / Breaking Bourbon (company-provided review sample)",
    "sourceUrl": "https://breakingbourbon.com/review/e-h-taylor-barrel-proof-bourbon-127-2-proof-batch-14",
    "rows": [
      {
        "stage": "Palate",
        "line": "Cherry and fruitcake accompanied by blackberry, cinnamon and tea-like spice."
      },
      {
        "stage": "Aroma",
        "line": "Seasoned wood and cedar, a root-beer impression, red grape, creamy vanilla, tobacco and coffee."
      },
      {
        "stage": "Finish",
        "line": "Brandy-like chocolate and stone fruit (apricot, peach), then charred oak, leather and light clove spice."
      }
    ]
  },
  "garrison-brothers-cowboy-bourbon": {
    "family": "Whiskey",
    "name": "Garrison Brothers Cowboy Bourbon",
    "sampleYear": "2024",
    "dateLabel": "2024-12-03 review · September 2024 release, bottle 4142 of 10,000, 140.2 proof; tasting day unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Eric Hasman / Breaking Bourbon (company-provided review sample)",
    "sourceUrl": "https://www.breakingbourbon.com/review/garrison-brothers-cowboy-bourbon-2024",
    "rows": [
      {
        "stage": "Palate",
        "line": "Brandy-soaked raisins, almond-liqueur sweetness, cinnamon syrup and vanilla against persistent sharp oak."
      },
      {
        "stage": "Aroma",
        "line": "Intense oak, cinnamon and molasses with cocoa and dark chocolate."
      },
      {
        "stage": "Finish",
        "line": "Very long, centered on leather, dark molasses, rye-like spice and drying wood."
      }
    ]
  },
  "garrison-brothers-small-batch-bourbon": {
    "family": "Whiskey",
    "name": "Garrison Brothers Small Batch Bourbon",
    "sampleYear": "2021",
    "dateLabel": "2022-06-01 review · 2021 batch, bottle 66323, 94 proof, 3 years; tasting day unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Nick Beiter / Breaking Bourbon (company-provided review sample)",
    "sourceUrl": "https://breakingbourbon.com/review/garrison-brothers-small-batch-texas-bourbon-2021-batch",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Chewy and forceful: honey, cane sugar, dry leather, tobacco, graham cracker and peppery oak."
      },
      {
        "stage": "Aroma",
        "line": "Tobacco, charred barrel and raw cane sugar, accented by ginger and cola."
      },
      {
        "stage": "Finish",
        "line": "Sweet brown sugar, maple and amaretto grow over leather and dry oak, with cinnamon at the end."
      }
    ]
  },
  "garrison-brothers-honeydew-bourbon": {
    "family": "Whiskey",
    "name": "Garrison Brothers HoneyDew Bourbon",
    "sampleYear": "2022",
    "dateLabel": "July 1, 2022 blind review issue · honey-infused 40% sample, described as three-year-old base; lot and tasting day unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Kara Newman / Wine Enthusiast Buying Guide",
    "sourceUrl": "https://www.wineenthusiast.com/buying-guide/garrison-brothers-honeydew/",
    "rows": [
      {
        "stage": "Palate",
        "line": "Oak gives way to vanilla, honey sweetness and orange peel."
      },
      {
        "stage": "Aroma",
        "line": "Woody beeswax character."
      }
    ]
  },
  "horse-soldier-straight-bourbon-whiskey": {
    "family": "Whiskey",
    "name": "Horse Soldier Straight Bourbon Whiskey",
    "sampleYear": "2019",
    "dateLabel": "August 20, 2019 review · historical 87 proof straight bourbon, minimum 2 years; sample lot and tasting day unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Eric Hasman / Breaking Bourbon (company-provided review sample)",
    "sourceUrl": "https://breakingbourbon.com/tnt/horse-soldier-bourbon-whiskey",
    "rows": [
      {
        "stage": "Palate",
        "line": "Gentle honey and vanilla sweetness with bright lemon zest."
      },
      {
        "stage": "Aroma",
        "line": "Soft caramel, mild spice and grain."
      },
      {
        "stage": "Finish",
        "line": "A pronounced closing touch of oak and spice."
      }
    ]
  },
  "horse-soldier-barrel-strength-bourbon-whiskey": {
    "family": "Whiskey",
    "name": "Horse Soldier Barrel Strength Bourbon Whiskey",
    "sampleYear": "2019",
    "dateLabel": "May 8, 2019 historical review · 111 proof, 8-year wheated sample; lot and tasting day unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Kenji Mizumori / The Whiskey Wash (sample acquisition not specified)",
    "sourceUrl": "https://thewhiskeywash.com/bourbon/whiskey-review-horse-soldier-barrel-strength-bourbon/",
    "rows": [
      {
        "stage": "Palate",
        "line": "Rich baking spice, heat and a little molasses; with a little water, darker fruit becomes noticeable."
      },
      {
        "stage": "Aroma",
        "line": "Alcohol-forward, with brown sugar and a trace of toasted oak."
      },
      {
        "stage": "Recorded length context",
        "line": "The reviewer describes a lingering close; separate finish flavors were not supplied."
      }
    ]
  },
  "james-e-pepper-1776-rye-finished-in-sherry-casks": {
    "family": "Whiskey",
    "name": "James E. Pepper 1776 Rye Finished in Sherry Casks",
    "sampleYear": "2018",
    "dateLabel": "2018-04-05 review · limited PXI batch, 92 proof, PX and Oloroso sherry finish; tasting day unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Bill Straub / ModernThirst",
    "sourceUrl": "https://modernthirst.com/2018/04/05/james-e-pepper-1776-sherry-finished-rye/",
    "rows": [
      {
        "stage": "Palate",
        "line": "Pepper-forward rye spice with sweetness around it; a bitter edge appears toward the end."
      },
      {
        "stage": "Aroma",
        "line": "Dark chocolate, richly ripe fruit and spice cake, with a little oak and candied orange."
      },
      {
        "stage": "Finish",
        "line": "Long, with a brief sweeter interval and residual bitterness reminiscent of a brown paper bag."
      }
    ]
  },
  "james-e-pepper-1776-barrel-proof-rye": {
    "family": "Whiskey",
    "name": "James E. Pepper 1776 Barrel Proof Rye",
    "sampleYear": "2017",
    "dateLabel": "2017-02-08 review · Indiana-distilled 114.6 proof, minimum two years; lot and tasting day unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Bill Straub / ModernThirst",
    "sourceUrl": "https://modernthirst.com/2017/02/08/james-e-pepper-1776-barrel-proof-rye-whiskey-review/",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "A relatively thin sip with an early black-pepper bite, sweet citrus and candied peach in the middle, then light oak and rye spice."
      },
      {
        "stage": "Aroma",
        "line": "Spearmint, sweet citrus and comparatively restrained alcohol scent."
      },
      {
        "stage": "Finish",
        "line": "Medium length; pepper continues over mint and a touch of orange peel."
      }
    ]
  },
  "james-e-pepper-1776-straight-rye": {
    "family": "Whiskey",
    "name": "James E. Pepper 1776 Straight Rye",
    "sampleYear": null,
    "dateLabel": "May 20, 2018 page update · Richard Thomas addendum on 100 proof MGP rye; tasting day, release and lot unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Richard Thomas / The Whiskey Reviewer (addendum only)",
    "sourceUrl": "https://whiskeyreviewer.com/2013/11/james-e-pepper-1776-rye-whiskey-review_110413/",
    "rows": [
      {
        "stage": "Palate",
        "line": "Clove, pepper and allspice with a little honey sweetness and dry wood."
      },
      {
        "stage": "Aroma",
        "line": "Dark rye bread with dill and woody aromas."
      }
    ]
  },
  "whistlepig-18-year-double-malt-rye": {
    "family": "Whiskey",
    "name": "WhistlePig 18 Year Double Malt Rye",
    "sampleYear": "2019",
    "dateLabel": "September 2019 historical tasting · 18-year Double Malt 46%; edition number and tasting day unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "WhiskyCast",
    "sourceUrl": "https://whiskycast.com/ratings/whistlepig-18-double-malt-rye/",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Thick, chewy texture; spice grows gradually, then subsides into honey, vanilla, berry cobbler and a little rye bread."
      },
      {
        "stage": "Aroma",
        "line": "Toasted rye bread, honey, baked berry dessert and baking spice."
      },
      {
        "stage": "Finish",
        "line": "Slowly diminishing and spicy."
      }
    ]
  },
  "whistlepig-farmstock-rye": {
    "family": "Whiskey",
    "name": "WhistlePig FarmStock Rye",
    "sampleYear": "2020",
    "dateLabel": "March 1, 2020 blind review issue · Farmstock Rye Crop 003, 43%; tasting day and bottle lot unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Kara Newman / Wine Enthusiast Buying Guide",
    "sourceUrl": "https://www.wineenthusiast.com/buying-guide/whistlepig-farmstock-rye-crop-003/",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Coats the palate, especially after adding water; honey, coconut and white chocolate at the opening."
      },
      {
        "stage": "Finish",
        "line": "A long close with candied ginger, bright lemon acidity and white pepper."
      }
    ]
  },
  "thomas-schmitt": {
    "family": "Wine",
    "name": "Thomas Schmitt Riesling",
    "sampleYear": "2016",
    "dateLabel": "2016 Private Collection Estate Bottled Qualitätswein Mosel (off-dry, not Dry or Kabinett) · February 1, 2018 blind review issue, 10.5%; tasting day unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Anna Lee C. Iijima / Wine Enthusiast Buying Guide",
    "sourceUrl": "https://www.wineenthusiast.com/buying-guide/thomas-schmitt-2016-private-collection-estate-bottled-qualitatswein-riesling-mosel/",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Light, fruity and off-dry, with peach and pineapple balanced by lively acidity recalling lemon and lime."
      }
    ]
  },
  "sterling-vintners": {
    "family": "Wine",
    "name": "Sterling Vintner's Collection Merlot",
    "sampleYear": "2018",
    "dateLabel": "2018 Vintner’s Collection Merlot, California · December 1, 2020 blind review issue, 13.5%; tasting day unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Jim Gordon / Wine Enthusiast Buying Guide",
    "sourceUrl": "https://www.wineenthusiast.com/buying-guide/sterling-2018-vintners-collection-merlot-california/",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Full body and smooth, supple texture; ripe black fruit with subtle vanilla and milk-chocolate accents."
      }
    ]
  },
  "boneshaker": {
    "family": "Wine",
    "name": "Boneshaker Old Vine Zinfandel",
    "sampleYear": "2018",
    "dateLabel": "2018 Old Vine Zinfandel, Lodi · December 15, 2020 panel, 15%; lot unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Susy Atkins, Romain Bourger, Keith Kirkpatrick / Decanter panel",
    "sourceUrl": "https://www.decanter.com/wine-reviews/x/x/x-45082/",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Full body and supple structure, juicy blackcurrant, smoky black cherry and sweet spice."
      },
      {
        "stage": "Aroma",
        "line": "Rich and faintly smoky with an herbal accent."
      }
    ]
  },
  "branca-menta": {
    "family": "Spirit",
    "name": "Branca Menta",
    "sampleYear": "2025",
    "dateLabel": "October 24, 2025 panel · Brancamenta 28%, 700 mL; lot unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Falstaff tasting panel",
    "sourceUrl": "https://www.falstaff.com/en/spirits/fratelli-branca-distillery-spa-4",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Soft, balanced texture with cooling menthol and a delicate bitterness from herbal notes."
      },
      {
        "stage": "Aroma",
        "line": "Intense fresh mint with a light spicy edge."
      },
      {
        "stage": "Finish",
        "line": "A touch of sweetness against aromatic bitterness and strong fresh mint."
      }
    ]
  },
  "clase-azul-tequila-plata": {
    "family": "Spirit",
    "name": "Clase Azul Tequila Plata",
    "sampleYear": "2024",
    "dateLabel": "October 18, 2024 tasting · Plata blanco 40%, 700 mL; lot unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Falstaff",
    "sourceUrl": "https://www.falstaff.com/nordics/spirits/clase-azul-clase-azul-tequila-plata",
    "rows": [
      {
        "stage": "Palate",
        "line": "Fruit and cracked-pepper spice over a creamy sweet impression."
      },
      {
        "stage": "Aroma",
        "line": "Savory cooked agave and abundant white pepper."
      },
      {
        "stage": "Finish",
        "line": "Extended, softly sweet close."
      }
    ]
  },
  "brugal-anejo": {
    "family": "Spirit",
    "name": "Brugal Añejo",
    "sampleYear": "2013",
    "dateLabel": "Sampled 08/04/2013 (date as printed) · Añejo Superior 38%, UK-listed 700 mL; review updated September 18, 2020; lot unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Simon Difford / Difford’s Guide",
    "sourceUrl": "https://www.diffordsguide.com/beer-wine-spirits/1792/brugal-anejo-superior-rum",
    "rows": [
      {
        "stage": "Palate",
        "line": "Dry toffee and coffee with caramelized custard and peppery spice."
      },
      {
        "stage": "Aroma",
        "line": "Scorched custard, mocha, fudge, very ripe banana and fresh-cut wood."
      },
      {
        "stage": "Finish",
        "line": "Lingering fudge and toffee, dark syrup-like molasses and drying oak."
      }
    ]
  },
  "wray-nephew-white-overproof-rum": {
    "family": "Spirit",
    "name": "Wray & Nephew White Overproof Rum",
    "sampleYear": "2024",
    "dateLabel": "2024 TAG judging · White Overproof 63%; tasting day and lot unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "TAG Global Spirits Awards",
    "sourceUrl": "https://tagspiritsawards.com/result/wray-nephew-white-overproof-rum/",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Full body with a substantial texture; tropical notes of crystallized ginger, lychee and apricot stone."
      },
      {
        "stage": "Aroma",
        "line": "Powerful cane-spirit aroma with citrus and grass, accented by guava and earthy notes."
      },
      {
        "stage": "Finish",
        "line": "Long-lasting pot-still funk."
      }
    ]
  },
  "los-vecinos-del-campo-espadin": {
    "family": "Spirit",
    "name": "Los Vecinos del Campo Espadín",
    "sampleYear": "2024",
    "dateLabel": "2024 World Mezcal Awards · Espadín blanco / joven 45%; tasting day and lot unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "World Mezcal Awards judging panel",
    "sourceUrl": "https://www.worldmezcalawards.com/winner-mezcal/silver-50957-world-mezcal-awards-2024",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Savory umami, fresh tomato and smoke; chewy, slightly drying texture with yogurt and tamarind notes."
      }
    ]
  },
  "luxardo-amaretto-di-saschira": {
    "family": "Spirit",
    "name": "Luxardo Amaretto di Saschira",
    "sampleYear": "2017",
    "dateLabel": "February 1, 2017 blind review issue · Amaretto di Saschira 28%, 750 mL; tasting day and lot unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Kara Newman / Wine Enthusiast Buying Guide",
    "sourceUrl": "https://www.wineenthusiast.com/buying-guide/luxardo-amaretto-di-saschira/",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Thick mouthfeel with deep toffee, brown sugar and almond-extract impressions."
      },
      {
        "stage": "Aroma",
        "line": "Pronounced marzipan scent."
      },
      {
        "stage": "Finish",
        "line": "Touches of warm baking spices and charred orange peel."
      }
    ]
  },
  "pernod-absinthe-superieure": {
    "family": "Spirit",
    "name": "Pernod Absinthe Supérieure",
    "sampleYear": "2015",
    "dateLabel": "March 1, 2015 blind review issue · Absinthe Supérieure 68%, 750 mL; water-diluted observation, tasting day and lot unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Kara Newman / Wine Enthusiast Buying Guide",
    "sourceUrl": "https://www.wineenthusiast.com/buying-guide/pernod-absinthe-superieure/",
    "rows": [
      {
        "stage": "Palate",
        "line": "Reviewer needed more dilution to soften the heat and reveal a little sweetness; fennel, black pepper and hot cinnamon with a lingering licorice sensation at the back of the palate."
      },
      {
        "stage": "Aroma",
        "line": "Gentle fennel scent with a little juniper."
      }
    ]
  },
  "balcones-texas-pot-still-bourbon": {
    "family": "Whiskey",
    "name": "Balcones Texas Pot Still Bourbon",
    "sampleYear": "2019",
    "dateLabel": "April 2019 historical tasting · Texas Pot Still Bourbon 46%; exact day and lot unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "WhiskyCast",
    "sourceUrl": "https://whiskycast.com/ratings/balcones-texas-pot-still-bourbon/",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Thick, oily mouthfeel; honey and caramel soften the spice, with background tobacco and leather."
      },
      {
        "stage": "Aroma",
        "line": "Vanilla, honey and spice with touches of leather and tobacco."
      },
      {
        "stage": "Finish",
        "line": "Gradual fading of spice alongside sweetness."
      }
    ]
  },
  "yellowstone-select": {
    "family": "Whiskey",
    "name": "Yellowstone Select",
    "sampleYear": "2023",
    "dateLabel": "September 14, 2023 tasting · standard Select Kentucky straight bourbon 46.5%, not Landmark Edition; lot unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Beverage Testing Institute",
    "sourceUrl": "https://www.tastings.com/Spirits-Review/YELLOWSTONE-Select-Kentucky-Straight-Bourbon-Whiskey-USA-93-Proof-10-01-2023.aspx",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Round, lively, dry medium-to-full body; caramel, pepper, vanilla, peanut and honey-nougat impressions with jalapeño cornbread."
      },
      {
        "stage": "Aroma",
        "line": "Roasted peanut and honeyed candy beneath caramel, vanilla, pepper and spicy cornbread."
      },
      {
        "stage": "Finish",
        "line": "Medium length: mint, vanilla cream, black pepper, cornbread and circus-peanut candy impression."
      }
    ]
  },
  "wild-turkey-longbranch": {
    "family": "Whiskey",
    "name": "Wild Turkey Longbranch",
    "sampleYear": "2021",
    "dateLabel": "July 1, 2021 blind review issue · Longbranch Bourbon 43%, 750 mL; includes dilution observation; tasting day and lot unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Kara Newman / Wine Enthusiast Buying Guide",
    "sourceUrl": "https://www.wineenthusiast.com/buying-guide/longbranch-bourbon/",
    "rows": [
      {
        "stage": "Palate",
        "line": "Maple, vanilla and dried cherry with light cinnamon and clove; adding water brings vanilla cookie dough, allspice and ginger."
      },
      {
        "stage": "Aroma",
        "line": "Soft maple and vanilla with a trace of dried cherry."
      }
    ]
  },
  "smooth-ambler-contradiction-bourbon": {
    "family": "Whiskey",
    "name": "Smooth Ambler Contradiction Bourbon",
    "sampleYear": "2016",
    "dateLabel": "August 2, 2016 published review · Batch 6, historical 100 proof blend of 2- and 9-year bourbon, company-provided sample; not the 46% primary reference, tasting day unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Jordan Moskal / Breaking Bourbon",
    "sourceUrl": "https://www.breakingbourbon.com/review/smooth-ambler-contradiction",
    "rows": [
      {
        "stage": "Palate",
        "line": "Youthful wheated side stands out with fresh oak, corn, bubble gum, dark chocolate and a little honey and vanilla; substantial rye spice."
      },
      {
        "stage": "Aroma",
        "line": "Green apple, dried fruit, sweet wheat, both rye and baking spices and young wood."
      },
      {
        "stage": "Finish",
        "line": "Rye spice, charred oak and a little vanilla lead into leather; long, very woody and drying."
      }
    ]
  },
  "sazerac-rye-6-year": {
    "family": "Whiskey",
    "name": "Sazerac Rye",
    "sampleYear": "2020",
    "dateLabel": "March 1, 2020 blind review issue · standard Straight Rye 45%, 750 mL, age not stated; tasting day and lot unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Kara Newman / Wine Enthusiast Buying Guide",
    "sourceUrl": "https://www.wineenthusiast.com/buying-guide/sazerac-straight-rye-whiskey/",
    "rows": [
      {
        "stage": "Palate",
        "line": "Opens with caramel and vanilla, shifting to lemon and grapefruit rind."
      },
      {
        "stage": "Aroma",
        "line": "Caramel and vanilla."
      },
      {
        "stage": "Finish",
        "line": "Brisk and drying, with baking spices and a little herbal character."
      }
    ]
  },
  "george-t-stagg": {
    "family": "Whiskey",
    "name": "George T. Stagg",
    "sampleYear": "2024",
    "dateLabel": "November 6, 2024 published review · November 2024 release, 15 years 2 months, 136.1 proof; company-provided sample, tasting day unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Nick Beiter / Breaking Bourbon",
    "sourceUrl": "https://www.breakingbourbon.com/review/george-t-stagg-2024",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Full-bodied, with caramel and tobacco over leather and charred oak; cherry and stone fruit, cinnamon, allspice and a nutty undertone."
      },
      {
        "stage": "Aroma",
        "line": "Cherry cola and black raspberry with pear, cinnamon and allspice."
      },
      {
        "stage": "Finish",
        "line": "Spice and warmth linger alongside charred wood, drying cherry and baking chocolate."
      }
    ]
  },
  "stagg-formerly-stagg-jr": {
    "family": "Whiskey",
    "name": "Stagg (formerly Stagg Jr.)",
    "sampleYear": "2024",
    "dateLabel": "October 9, 2024 published review · Summer 2024 Batch 24A, 127.6 proof, no age statement; company-provided sample, tasting day unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Eric Hasman / Breaking Bourbon",
    "sourceUrl": "https://breakingbourbon.com/review/stagg-bourbon-batch-24a",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Dense, velvety mouthfeel with tart cherry and plum; dark chocolate, molasses, leather and charred oak."
      },
      {
        "stage": "Aroma",
        "line": "Ripe cherry and raspberry, cigar box, aged leather, cocoa and grape."
      },
      {
        "stage": "Finish",
        "line": "Long, tannic oak and prune with burnt caramel, pepper and substantial warmth."
      }
    ]
  },
  "old-fitzgerald-9-year-bottled-in-bond": {
    "family": "Whiskey",
    "name": "Old Fitzgerald 9 Year Bottled-in-Bond",
    "sampleYear": "2025",
    "dateLabel": "June 9, 2025 published review · Spring 2025 edition, May release, 9 years, 100 proof; company-provided sample, tasting day unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Eric Hasman / Breaking Bourbon",
    "sourceUrl": "https://www.breakingbourbon.com/review/old-fitzgerald-bottled-in-bond-spring-2025-edition",
    "rows": [
      {
        "stage": "Palate",
        "line": "Sweet butterscotch and spiced apple pie with vanilla, caramel, honeyed roasted nut impressions and oak."
      },
      {
        "stage": "Aroma",
        "line": "Peach and raspberry, candy corn, honeyed graham crackers and baking spice."
      },
      {
        "stage": "Finish",
        "line": "Drying, toasted wood and white pepper with cinnamon, vanilla and barrel char."
      }
    ]
  },
  "old-fitzgerald-bottled-in-bond-19-year": {
    "family": "Whiskey",
    "name": "Old Fitzgerald Bottled-in-Bond 19 Year",
    "sampleYear": "2022",
    "dateLabel": "December 2022 tasting note · Fall 2022 edition, 19 years, 50%, distilled fall 2003; exact day and sample provision unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "WhiskyCast",
    "sourceUrl": "https://whiskycast.com/ratings/old-fitzgerald-bottled-in-bond-fall-2022-release/",
    "rows": [
      {
        "stage": "Palate",
        "line": "Honey and brown sugar with cinnamon, vanilla, black pepper, orchard fruit and dried flowers."
      },
      {
        "stage": "Aroma",
        "line": "Leather, tobacco and orchard fruit with a brown sugar impression."
      },
      {
        "stage": "Finish",
        "line": "Dry, lengthy spice with a hint of baking chocolate."
      }
    ]
  },
  "tx-straight-bourbon": {
    "family": "Whiskey",
    "name": "TX Straight Bourbon",
    "sampleYear": "2019",
    "dateLabel": "June 7, 2019 published review · standard TX Texas Straight Bourbon, 90 proof, no age statement; Firestone & Robertson provided sample, tasting day and lot unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Jordan Moskal / Breaking Bourbon",
    "sourceUrl": "https://www.breakingbourbon.com/review/tx-texas-straight-bourbon",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Light mouthfeel; soft pecan pie and brown butter impressions, baking spices, subtle vanilla and pepper."
      },
      {
        "stage": "Aroma",
        "line": "Corn leads, then banana, pecan pie, maple candy, vanilla and oak."
      },
      {
        "stage": "Finish",
        "line": "Brief sweetness gives way to pepper and oak that persist for a long time."
      }
    ]
  },
  "the-sexton": {
    "family": "Whiskey",
    "name": "The Sexton",
    "sampleYear": "2019",
    "dateLabel": "March 1, 2019 blind review issue · The Sexton Single Malt Irish Whiskey, 40%, 750 mL; tasting day and lot unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Kara Newman / Wine Enthusiast Buying Guide",
    "sourceUrl": "https://www.wineenthusiast.com/buying-guide/the-sexton-single-malt-irish-whiskey/",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Smooth, led by oak, with a bourbon-like character."
      },
      {
        "stage": "Aroma",
        "line": "Honey and vanilla with baked pear."
      },
      {
        "stage": "Finish",
        "line": "Honey lasts, with nutmeg, clove and a little lemon peel."
      }
    ]
  },
  "four-roses-single-barrel": {
    "family": "Whiskey",
    "name": "Four Roses Single Barrel",
    "sampleYear": "2025",
    "dateLabel": "March 3, 2025 published review · standard OBSV single barrel, 100 proof, no age statement; company-provided sample, barrel number and tasting day unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Jordan Moskal / Breaking Bourbon",
    "sourceUrl": "https://www.breakingbourbon.com/review/four-roses-single-barrel-2025-obsv",
    "rows": [
      {
        "stage": "Palate",
        "line": "Golden raisin and sweet vanilla, with white peppercorn, mild baking spice and a touch of oak."
      },
      {
        "stage": "Aroma",
        "line": "Light scent of dried apple, vanilla, fresh oak, cork and a little grain."
      },
      {
        "stage": "Finish",
        "line": "Mellow oak and powdered vanilla with gentle rye spice."
      }
    ]
  },
  "bookers-bourbon": {
    "family": "Whiskey",
    "name": "Booker's Bourbon",
    "sampleYear": "2024",
    "dateLabel": "May 1, 2024 published review · Springfield Batch 2024-01, April release, 124.5 proof, 7 years 7 months 8 days; company-provided sample, tasting day unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Nick Beiter / Breaking Bourbon",
    "sourceUrl": "https://breakingbourbon.com/review/bookers-bourbon-2024-01-springfield-batch",
    "rows": [
      {
        "stage": "Palate",
        "line": "Intense cinnamon and baking spice, with caramel and brown sugar underneath, savory leather and seasoned oak."
      },
      {
        "stage": "Aroma",
        "line": "Cinnamon leads, softened by vanilla and brown sugar with a little aged wood and leather."
      },
      {
        "stage": "Finish",
        "line": "Long, increasingly warm cinnamon spice as sweetness fades."
      }
    ]
  },
  "heaven-hill-heritage-collection-20-year-bourbon": {
    "family": "Whiskey",
    "name": "Heaven Hill Heritage Collection 20 Year Corn Whiskey",
    "sampleYear": "2023",
    "dateLabel": "March 20, 2023 published review · March 2023 second edition Kentucky straight corn whiskey, 20 years, 115 proof; company-provided sample, tasting day unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Nick Beiter / Breaking Bourbon",
    "sourceUrl": "https://www.breakingbourbon.com/review/heaven-hill-heritage-collection-2nd-edition-kentucky-straight-corn-whiskey",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Rich creamy mouthfeel; mature, funky oak with impressions of buttered cornbread, candy corn and banana cream pie."
      },
      {
        "stage": "Aroma",
        "line": "Unusual oak character, orange marmalade, creamed corn and drying leather."
      },
      {
        "stage": "Finish",
        "line": "Moderate length with gentle warmth, baking spice, custard-like vanilla and mature oak."
      }
    ]
  },
  "the-glenlivet-14-year-cognac-cask-selection": {
    "family": "Whiskey",
    "name": "The Glenlivet 14 Year Cognac Cask Selection",
    "sampleYear": "2023",
    "dateLabel": "December 31, 2023 blind review issue · Cognac cask-finished Glenlivet 14-year, 40%, 750 mL; includes water-diluted observations, tasting day and lot unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Kara Newman / Wine Enthusiast Buying Guide",
    "sourceUrl": "https://www.wineenthusiast.com/buying-guide/the-glenlivet-14-years-old/",
    "rows": [
      {
        "stage": "Palate",
        "line": "Ripe pear leads with vanilla and soft baking spice; a trace of tobacco smoke as the sip ends."
      },
      {
        "stage": "Aroma",
        "line": "Gentle smoke mingles with vanilla."
      },
      {
        "stage": "Finish",
        "line": "With water, increased smoke carries into toasted oak."
      }
    ]
  },
  "jeffersons-ocean-aged-at-sea": {
    "family": "Whiskey",
    "name": "Jefferson's Ocean Aged at Sea",
    "sampleYear": "2018",
    "dateLabel": "March 6, 2018 published review · Voyage 12 straight bourbon, 90 proof, no age statement, mashbill unstated; sample supplied by Pete, tasting day unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Eric Hasman / Breaking Bourbon",
    "sourceUrl": "https://www.breakingbourbon.com/tnt/jeffersons-ocean-aged-at-sea-voyage-12",
    "rows": [
      {
        "stage": "Palate",
        "line": "A subtle brine-like impression, hibiscus and malt character."
      },
      {
        "stage": "Aroma",
        "line": "Assertive butterscotch with softer floral and bubblegum scents."
      },
      {
        "stage": "Finish",
        "line": "Oak takes over, leaving a slightly dry aftertaste."
      }
    ]
  },
  "rock-hill-farms-single-barrel-bourbon": {
    "family": "Whiskey",
    "name": "Rock Hill Farms Single Barrel Bourbon",
    "sampleYear": "2017",
    "dateLabel": "November 8, 2017 published review · single barrel, 100 proof, no age statement; barrel and sample provision unstated; food-altered observations excluded",
    "checkedAt": "2026-12-26",
    "sourceName": "Michael R. Veach / Bourbon Veach",
    "sourceUrl": "https://bourbonveach.com/2017/11/08/tasting-notes-rock-hill-farms/",
    "rows": [
      {
        "stage": "Palate",
        "line": "Caramel and fruit impressions of cherry and date, with nutmeg, cinnamon and oak."
      },
      {
        "stage": "Aroma",
        "line": "Cherry and vanilla with a little oak, background baking spice and caramel or honey."
      },
      {
        "stage": "Finish",
        "line": "Long drying oak and spice, with a sweet undertone."
      }
    ]
  },
  "high-west-bourye": {
    "family": "Whiskey",
    "name": "High West Bourye",
    "sampleYear": "2016",
    "dateLabel": "June 27, 2016 published review · January 2015 Bourye bourbon/rye blend, 92 proof, no age statement; company-provided sample, tasting day unstated; not Son of Bourye or the 2025 primary release",
    "checkedAt": "2026-12-26",
    "sourceName": "Jordan Moskal / Breaking Bourbon",
    "sourceUrl": "https://www.breakingbourbon.com/review/high-west-bourye-2015-release",
    "rows": [
      {
        "stage": "Palate",
        "line": "Sweet honey and vanilla with a contrasting peppery rye warmth."
      },
      {
        "stage": "Aroma",
        "line": "Fresh grass, oak and a little evergreen."
      },
      {
        "stage": "Finish",
        "line": "Wood and leather linger; pronounced warmth through the middle drops away abruptly."
      }
    ]
  },
  "redemption-high-rye-bourbon": {
    "family": "Whiskey",
    "name": "Redemption High Rye Bourbon",
    "sampleYear": "2022",
    "dateLabel": "November 28, 2022 published review · Batch 127 High-Rye Bourbon, 46%, 750 mL; reviewer-purchased bottle, tasting day unstated; includes water-diluted observation",
    "checkedAt": "2026-12-26",
    "sourceName": "The Scotch Noob",
    "sourceUrl": "https://scotchnoob.com/2022/11/28/redemption-high-rye-bourbon/",
    "rows": [
      {
        "stage": "Palate",
        "line": "Dry woody tannins and vanilla lead into candied cherry and gingerbread sweetness. With water, cherry pie fruit and dry oak become more evident."
      },
      {
        "stage": "Aroma",
        "line": "Clover-like greenery and a vinegar-like edge over subdued caramel and oak-vanilla, with cherry candy, spiced gingerbread and nougat after resting."
      },
      {
        "stage": "Finish",
        "line": "Medium-long, drying with baking spice and a little charcoal-like bitterness as it fades."
      }
    ]
  },
  "milam-greene-triple-cask-straight-bourbon-whiskey": {
    "family": "Whiskey",
    "name": "Milam & Greene Triple Cask Straight Bourbon Whiskey",
    "sampleYear": "2021",
    "dateLabel": "November 26, 2021 published review · Triple Cask historical blend of straight bourbons, 94 proof; tasting day and lot unstated; editorial note does not identify whether purchased or provided",
    "checkedAt": "2026-12-26",
    "sourceName": "Jacob Wirt / The Whiskey Wash",
    "sourceUrl": "https://thewhiskeywash.com/bourbon/whiskey-review-milam-greene-triple-cask-blend-of-straight-bourbon-whiskeys/",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Light, smooth mouthfeel with modest heat; spice gives way to tannins."
      },
      {
        "stage": "Aroma",
        "line": "Bright vanilla with a floral, perfume-like character."
      },
      {
        "stage": "Finish",
        "line": "Long maple syrup sweetness fading toward gentle cinnamon spice."
      }
    ]
  },
  "hibiki-17-year": {
    "family": "Whiskey",
    "name": "Hibiki 17 Year",
    "sampleYear": "2014",
    "dateLabel": "May 2014 tasting note · Hibiki 17 Year blended Japanese whisky, 43%; exact day, lot and sample provision unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "WhiskyCast",
    "sourceUrl": "https://whiskycast.com/ratings/hibiki-17/",
    "rows": [
      {
        "stage": "Palate",
        "line": "Clove, chili powder and cinnamon build gradually against honey, banana, vanilla and a little mango."
      },
      {
        "stage": "Aroma",
        "line": "Vanilla and dried flowers, orange and passion fruit, beeswax, banana and subtle clove."
      },
      {
        "stage": "Finish",
        "line": "Long, smooth fading spice with hints of banana and coconut."
      }
    ]
  },
  "westland-garryana-american-single-malt": {
    "family": "Whiskey",
    "name": "Westland Garryana American Single Malt",
    "sampleYear": "2024",
    "dateLabel": "November 2024 tasting note · Garryana 9th edition (2024), single malt, 50%; exact day, lot and sample provision unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "WhiskyCast",
    "sourceUrl": "https://whiskycast.com/ratings/westland-garryana-9th-edition/",
    "rows": [
      {
        "stage": "Palate",
        "line": "Peach pie and toasted marshmallow impressions balance clove and cinnamon bark, with a little peppermint candy."
      },
      {
        "stage": "Aroma",
        "line": "Roasted almond, cocoa, scorched marshmallow and mild spice."
      },
      {
        "stage": "Finish",
        "line": "Long with lingering mint."
      }
    ]
  },
  "ichiros-malt-grain-world-blended-whisky": {
    "family": "Whiskey",
    "name": "Ichiro's Malt & Grain World Blended Whisky",
    "sampleYear": "2018",
    "dateLabel": "May 2018 tasting note · Ichiro’s Malt & Grain world blend, pictured white-label bottle, review reports 46.5%; separate from the catalog’s 46% primary reference; exact day, lot and sample provision unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "WhiskyCast",
    "sourceUrl": "https://whiskycast.com/ratings/ichiros-malt-grain/",
    "rows": [
      {
        "stage": "Palate",
        "line": "Barley-sugar sweetness, ginger, clove and allspice with apricot, pineapple, mango and lemon zest."
      },
      {
        "stage": "Aroma",
        "line": "Malty scent with oak, sawdust, mild spices and a little grilled pineapple."
      },
      {
        "stage": "Finish",
        "line": "Long-lasting spice with a lightly tart edge."
      }
    ]
  },
  "jim-beam-bonded": {
    "family": "Whiskey",
    "name": "Jim Beam Bonded",
    "sampleYear": "2015",
    "dateLabel": "July 1, 2015 blind Buying Guide issue · four-year bonded bourbon, 50%, 750 mL; tasting day and lot unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Kara Newman / Wine Enthusiast",
    "sourceUrl": "https://www.wineenthusiast.com/buying-guide/jim-beam-bonded/",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Smooth, a little drying, with apricot and butterscotch turning toward caramel."
      },
      {
        "stage": "Aroma",
        "line": "Pronounced caramel and vanilla."
      }
    ]
  },
  "duke-kentucky-straight-bourbon": {
    "family": "Whiskey",
    "name": "Duke Kentucky Straight Bourbon",
    "sampleYear": "2015",
    "dateLabel": "July 1, 2015 blind Buying Guide issue · Duke Kentucky straight bourbon, 44%, 750 mL; tasting day and lot unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Kara Newman / Wine Enthusiast",
    "sourceUrl": "https://www.wineenthusiast.com/buying-guide/duke-kentucky-straight-bourbon-whiskey/",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Soft mouthfeel with a mild vanilla opening."
      },
      {
        "stage": "Aroma",
        "line": "Subtle vanilla scent."
      },
      {
        "stage": "Finish",
        "line": "Turns assertively spicy."
      }
    ]
  },
  "horse-soldier-small-batch-bourbon-whiskey": {
    "family": "Whiskey",
    "name": "Horse Soldier Small Batch Bourbon Whiskey",
    "sampleYear": "2023",
    "dateLabel": "September 18, 2023 tasting; published September 24 · Signature Small Batch wheated bourbon, 47.5% (95 proof), neat review, not the earlier blind taste-off; no age statement, lot or sample provision established",
    "checkedAt": "2026-12-26",
    "sourceName": "Brian Dawson / Whiskey for the Ages (author archive)",
    "sourceUrl": "https://whiskeyfortheages.com/category/brians-whiskey-reviews/page/4/",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Roasted corn, wheat, currant and prune impressions with cinnamon, ginger, black pepper, vanilla, dark caramel and pecan-like toffee; dry oak and smoky char. Becomes oily when held on the tongue."
      },
      {
        "stage": "Aroma",
        "line": "Herbal roasted grain, concentrated dark fruit, allspice and white pepper, orange cake, toffee and charred oak."
      },
      {
        "stage": "Finish",
        "line": "Long, gentle warmth; prune, sweet grain, cinnamon and ginger, chocolate-like toffee and vanilla fade toward drying oak and smoke."
      }
    ]
  },
  "milam-greene-straight-rye-whiskey": {
    "family": "Whiskey",
    "name": "Milam & Greene Straight Rye Whiskey",
    "sampleYear": "2020",
    "dateLabel": "February 28, 2020 published review · straight rye finished in Port casks, 94 proof, 750 mL; conditional comparison only, venue release unconfirmed; tasting day and lot unstated, purchase or provision not specified",
    "checkedAt": "2026-12-26",
    "sourceName": "Melissa Jones / The Whiskey Wash",
    "sourceUrl": "https://thewhiskeywash.com/american-whiskey/whiskey-review-roundup-milam-and-greene-straight-bourbon-and-rye/",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Buttery at first, then cinnamon warmth."
      },
      {
        "stage": "Aroma",
        "line": "Very faint pine scent."
      },
      {
        "stage": "Finish",
        "line": "Hot, peppery aftertaste."
      }
    ]
  },
  "casa-san-matias-gran-reserva-extra-anejo": {
    "family": "Spirit",
    "name": "Casa San Matías Gran Reserva Extra Añejo",
    "sampleYear": "2025",
    "dateLabel": "2025 Spirits Selection competition panel · San Matías Gran Reserva Extra Añejo labeled 36 months, Jalisco, 40%; exact tasting day and lot unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Spirits Selection tasting panel",
    "sourceUrl": "https://results.spiritsselection.com/en/results/2025/243113-tequila-san-matias-gran-reserva-extra-anejo-36-months",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Gentle, lightly sweet start; oak, vanilla and almond impressions with a creamy dried-fruit character."
      },
      {
        "stage": "Aroma",
        "line": "Vanilla, caramel, herbs, flowers and warm spice."
      },
      {
        "stage": "Finish",
        "line": "A brief bitter edge yields to lasting sweetness."
      }
    ]
  },
  "terrazas": {
    "family": "Wine",
    "name": "Terrazas de los Andes Altos del Plata Malbec",
    "sampleYear": "2012",
    "dateLabel": "August 1, 2012 blind Buying Guide issue · 2010 Altos del Plata Mendoza Malbec, 14%, 750 mL; not the 2012 primary vintage or confirmed venue bottle",
    "checkedAt": "2026-12-26",
    "sourceName": "Michael Schachner / Wine Enthusiast",
    "sourceUrl": "https://www.wineenthusiast.com/buying-guide/terrazas-los-andes-2010-altos-plata-malbec-mendoza/",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Well balanced with good body; baked berry, licorice, herbal and peppery accents."
      },
      {
        "stage": "Aroma",
        "line": "Concentrated berry and spice."
      },
      {
        "stage": "Finish",
        "line": "A little green character at the end."
      }
    ]
  },
  "breckenridge-bourbon-whiskey": {
    "family": "Whiskey",
    "name": "Breckenridge Bourbon Whiskey",
    "sampleYear": "2026",
    "dateLabel": "August 26, 2026 published review · blend of straight bourbons, 86 proof (43%); complimentary sample disclosed, tasting day and lot unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Nick Beiter / Breaking Bourbon",
    "sourceUrl": "https://www.breakingbourbon.com/review/breckenridge-bourbon-2026",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Light mouthfeel, honeyed pear and vanilla sweetness with caramel and an astringent oak edge."
      },
      {
        "stage": "Aroma",
        "line": "Pear and caramel with honey and warm spice."
      },
      {
        "stage": "Finish",
        "line": "Brief, with marshmallow toast, honey and baking spice."
      }
    ]
  },
  "russells-reserve-single-barrel-bourbon": {
    "family": "Whiskey",
    "name": "Russell's Reserve Single Barrel Bourbon",
    "sampleYear": "2023",
    "dateLabel": "April 28, 2023 published comparison · early 2023 standard non-private single barrel, 110 proof (55%); tasted neat after resting in a Glencairn, barrel and age unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Rare Bird 101",
    "sourceUrl": "https://rarebird101.com/2023/04/28/russells-reserve-bourbon-comparison/",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Buttery toffee, vanilla, honey and confectionery sweetness against savory citrus and charred wood."
      },
      {
        "stage": "Aroma",
        "line": "Apple butter, caramel, oak sweetness, scorched lemon peel and herbal baking spice."
      },
      {
        "stage": "Finish",
        "line": "Moderately long; brown sugar and caramel, oak char, leather, orange zest and a trace of cola."
      }
    ]
  },
  "akashi-white-oak-blended-whisky": {
    "family": "Whiskey",
    "name": "Akashi White Oak Blended Whisky",
    "sampleYear": "2018",
    "dateLabel": "December 11, 2018 Advent calendar tasting entry · standard White Oak Akashi blended whisky, 40%; exact lot unstated, not other Akashi expressions",
    "checkedAt": "2026-12-26",
    "sourceName": "Wes / ModernThirst",
    "sourceUrl": "https://modernthirst.com/2018/12/01/japanese-whisky-advent-calendar-2018-updated-daily/",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Thin texture; tart apple peel, dark caramel and pepper."
      },
      {
        "stage": "Aroma",
        "line": "Fresh apple juice with honey, cinnamon and tropical fruit."
      },
      {
        "stage": "Finish",
        "line": "Short, with caramel and a little oak."
      }
    ]
  },
  "iron-smoke-straight-bourbon-whiskey": {
    "family": "Whiskey",
    "name": "Iron Smoke Straight Bourbon Whiskey",
    "sampleYear": "2019",
    "dateLabel": "2019 historical blind panel entry · Iron Smoke straight bourbon, 88 proof (44%), not the 80-proof reference; tasting day and lot unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "The Fifty Best blind tasting panel",
    "sourceUrl": "https://thefiftybest.com/spirits_archive/best_bourbon_2019_pt_1/",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Creamy, buttery impression with butterscotch, orange, tea, walnut and peppery clove."
      },
      {
        "stage": "Aroma",
        "line": "Roasted peanut, grain, apple, tea, tobacco and smoke."
      },
      {
        "stage": "Finish",
        "line": "Maple sweetness with lavender, mint, cinnamon and smoky, drying oak."
      }
    ]
  },
  "james-e-pepper-1776-bourbon": {
    "family": "Whiskey",
    "name": "James E. Pepper 1776 Bourbon",
    "sampleYear": "2018",
    "dateLabel": "July 16, 2018 published review · straight bourbon, 100 proof (50%), purchased bottle; neat observations only, lot and tasting day unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "The Scotch Noob",
    "sourceUrl": "https://scotchnoob.com/2018/07/16/james-e-pepper-1776-bourbon/",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Medium body, hot and tannic at first; dark chocolate, cherry, walnut and resin."
      },
      {
        "stage": "Aroma",
        "line": "Restrained scent of chocolate fudge, cherry liqueur and resinous wood polish."
      },
      {
        "stage": "Finish",
        "line": "Medium length with dusty cocoa and drying barrel tannins."
      }
    ]
  },
  "old-charter-oak-chinkapin-oak": {
    "family": "Whiskey",
    "name": "Old Charter Oak Chinkapin Oak",
    "sampleYear": "2021",
    "dateLabel": "April 9, 2021 published comparison · 2020 Chinkapin release, nine years, 93 proof (46.5%); purchased bottle, tasted in Glencairn glasses a few days after opening",
    "sourceName": "Mark J / The Right Spirit",
    "sourceUrl": "https://the-right-spirit.com/2021/04/09/comparison-old-charter-chinkapin-oak-eagle-rare-store-pick/",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Lightly syrupy with wood spice, oak, chocolate, caramel and deep baked-cherry notes."
      },
      {
        "stage": "Aroma",
        "line": "Reserved cherry, dark caramel, black pepper, cocoa-like and bay-leaf-like herbal notes."
      },
      {
        "stage": "Finish",
        "line": "A cooling tingle with faint woody spice, cherry and caramel."
      }
    ],
    "checkedAt": "2026-12-26"
  },
  "widow-jane-oak-apple-wood-aged-rye": {
    "family": "Whiskey",
    "name": "Widow Jane Oak & Apple Wood Aged Rye",
    "sampleYear": "2022",
    "dateLabel": "March 1, 2022 blind Buying Guide issue · Oak & Apple Wood Aged rye, 45.5% (91 proof), 750 mL; lot and tasting day unstated; not later 93-proof Apple Wood Rye",
    "sourceName": "Kara Newman / Wine Enthusiast",
    "sourceUrl": "https://www.wineenthusiast.com/buying-guide/widow-jane-oak-apple-wood-aged-rye/",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Brisk and drying, with chamomile, brown sugar and a soft leather note."
      },
      {
        "stage": "Aroma",
        "line": "Maple sweetness and vanilla."
      },
      {
        "stage": "Finish",
        "line": "Lemon zest and black pepper."
      }
    ],
    "checkedAt": "2026-12-26"
  },
  "slaughter-house-american-whiskey": {
    "family": "Whiskey",
    "name": "Slaughter House American Whiskey",
    "sampleYear": "2016",
    "dateLabel": "January 11, 2016 published tasting · 88 proof (44%), wine-barrel-finished American whiskey; tasting day and batch unstated",
    "sourceName": "Christian / Fine Tobacco Club",
    "sourceUrl": "https://finetobaccoclub.com/2016/01/11/whiskey-review-slaughter-house-american-whiskey/",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Weighty mouthfeel; marmalade, honey, vanilla and candied fruit with warm spice."
      },
      {
        "stage": "Aroma",
        "line": "Strong vanilla with baking spices."
      },
      {
        "stage": "Finish",
        "line": "Lingering toast and butterscotch, vanilla and spice."
      }
    ],
    "checkedAt": "2026-12-26"
  },
  "straight-edge-bourbon": {
    "family": "Whiskey",
    "name": "Straight Edge Bourbon",
    "sampleYear": "2015",
    "dateLabel": "February 6, 2015 published launch-era tasting · 84 proof (42%) bourbon finished in Mercury Head Cabernet barrels; review with Nick Weisenborn, batch and tasting day unstated",
    "sourceName": "Tom Fischer / BourbonBlog",
    "sourceUrl": "https://bourbonblog.com/2015/02/06/straight-edge-bourbon-review/",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Silky, balanced texture with dried fruit, campfire smoke, milk chocolate and a wine-cask character."
      }
    ],
    "checkedAt": "2026-12-26"
  },
  "high-noon-black-cherry": {
    "family": "RTD",
    "name": "High Noon Black Cherry Vodka Seltzer",
    "sampleYear": "2022",
    "dateLabel": "September 8, 2022 published Tailgate Pack tasting · Black Cherry vodka soda, 4.5%; lot and tasting day unstated, not cranberry or another pack flavor",
    "sourceName": "Jeff Ellingson / Best Tasting Spirits",
    "sourceUrl": "https://www.besttastingspirits.com/review-high-noon-tailgate-pack/",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Sweet dried cherry gives way to juicy tart fruit and sparkling-water foam."
      },
      {
        "stage": "Aroma",
        "line": "Tart black cherry with a sweet-corn impression."
      },
      {
        "stage": "Finish",
        "line": "Tangy cherry candy with a faint corn-vodka character."
      }
    ],
    "checkedAt": "2026-12-26"
  },
  "rough-rider-happy-warrior-straight-bourbon-cask-strength": {
    "family": "Whiskey",
    "name": "Rough Rider Happy Warrior Straight Bourbon Cask Strength",
    "sampleYear": "2026",
    "dateLabel": "January 13, 2026 published review · Batch 35, 114 proof (57%), brandy-rinsed Chardonnay barrel-finished bourbon; complimentary sample disclosed, tasting day unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Jordan Moskal / Breaking Bourbon",
    "sourceUrl": "https://breakingbourbon.com/review/rough-rider-the-happy-warrior-bourbon",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Oak, rye spice and grain against a vegetal mint-pea character and stale wine."
      },
      {
        "stage": "Aroma",
        "line": "Strongly grassy and earthy, with mushroom, snap pea and forest-floor impressions."
      },
      {
        "stage": "Finish",
        "line": "Rye warmth, mushroom and snap pea; stale oak and grassy notes linger."
      }
    ]
  },
  "rough-rider-the-big-stick-cask-strength-rye": {
    "family": "Whiskey",
    "name": "Rough Rider The Big Stick Cask Strength Rye",
    "sampleYear": "2026",
    "dateLabel": "January 2, 2026 published review · Batch 43, 121 proof (60.5%), cask-strength rye; complimentary sample disclosed, tasting day unstated",
    "checkedAt": "2026-12-26",
    "sourceName": "Jordan Moskal / Breaking Bourbon",
    "sourceUrl": "https://www.breakingbourbon.com/review/rough-rider-the-big-stick-rye",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Pronounced rye spice and spearmint, warm baking spice, a little vanilla, grain and new oak."
      },
      {
        "stage": "Aroma",
        "line": "Rye grain and bread with fresh oak."
      },
      {
        "stage": "Finish",
        "line": "Green peppercorn, drying oak and lingering rye spice."
      }
    ]
  },
  "amador-double-barrel-bourbon": {
    "family": "Whiskey",
    "name": "Amador Double Barrel Bourbon",
    "sampleYear": "2017",
    "dateLabel": "December 27, 2017 published review · historical Kentucky bourbon finished in Napa Valley wine barrels, 86.8 proof (43.4%); purchase or sample provision not resolved, lot and tasting day unstated; not later Classic or Wheated",
    "checkedAt": "2026-12-26",
    "sourceName": "Julia Smith / The Whiskey Wash",
    "sourceUrl": "https://thewhiskeywash.com/bourbon/whiskey-review-amador-double-barrel-kentucky-bourbon-whiskey/",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Cinnamon, sweet corn, vanilla and raisin, with saffron, cocoa, marigold-like floral notes and a puff of smoke."
      },
      {
        "stage": "Aroma",
        "line": "Buttery biscuit, vanilla, cinnamon, candy, coffee and faint marigold."
      },
      {
        "stage": "Finish",
        "line": "Lingering, sharp, nearly tannic edge."
      }
    ]
  },
  "rough-rider-bourbon": {
    "family": "Whiskey",
    "name": "Rough Rider Bourbon",
    "sampleYear": "2026",
    "dateLabel": "January 20, 2026 published review · straight bourbon finished in French oak ex-brandy casks, 90 proof (45%); complimentary sample disclosed, exact batch and tasting day unstated; conditional expression comparison",
    "checkedAt": "2026-12-26",
    "sourceName": "Eric Hasman / Breaking Bourbon",
    "sourceUrl": "https://www.breakingbourbon.com/review/rough-rider-straight-bourbon-finished-in-brandy-casks",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Thin, grain-forward mouthfeel with sweet corn, vanilla, roasted marshmallow and fig."
      },
      {
        "stage": "Aroma",
        "line": "Raw barley, damp stone, mint, corn, brown sugar and subtle oak."
      },
      {
        "stage": "Finish",
        "line": "Cinnamon, marzipan, dried apple, brown sugar, nutmeg and dates; flavors fade quickly."
      }
    ]
  },
  "patron-extra-anejo": {
    "family": "Spirit",
    "name": "PATRÓN Extra Añejo",
    "sampleYear": "2023",
    "dateLabel": "November 9, 2023 published professional tasting · standard three-year core Extra Añejo, 40%, not the 5-, 7- or 10-year releases, Gran Piedra or El Alto; method, tasting day, lot and provision unstated; almond-like sensory note, not ingredient or allergy evidence",
    "checkedAt": "2026-12-26",
    "sourceName": "Zach Johnston / Uproxx",
    "sourceUrl": "https://uproxx.com/life/every-patron-tequila-ranked-2023/",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Plum and marmalade, roasted agave, cocoa and an almond-like impression over honey and vanilla."
      },
      {
        "stage": "Aroma",
        "line": "Date, fig and prune with winter spice, vanilla, caramelized agave and banana."
      },
      {
        "stage": "Finish",
        "line": "Soft oak, sage, dark fruit, honey, caramel, vanilla and white pepper."
      }
    ]
  },
  "kavalan-solist-bourbon-cask-strength": {
    "family": "Whiskey",
    "name": "Kavalan Solist Bourbon Cask Strength",
    "sampleYear": "2026",
    "dateLabel": "June 25, 2026 judged Solist Ex-Bourbon sample, 56.3%; cask number unstated; not reduced-strength Ex-Bourbon Oak or Peatist; sensory notes not ingredient or allergy evidence",
    "checkedAt": "2026-12-26",
    "sourceName": "Beverage Testing Institute / Tastings",
    "sourceUrl": "https://www.tastings.com/Spirits-Review/Kavalan-Solist-Ex-Bourbon-Single-Cask-Strength-Single-Malt-Whisky-Taiwan-112-6-Proof-700-ml-07-04-2026.aspx?Id=WS",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Fruit-forward medium to full body with wood, roasted nut and coconut impressions; spiced orange, mango, pistachio, mint, cola, pink pepper and dill."
      },
      {
        "stage": "Aroma",
        "line": "Polished wood, roasted buttery nuts, coconut, leather, honeyed prune and a savory meat-like note."
      },
      {
        "stage": "Finish",
        "line": "Warming and exceptionally long."
      }
    ]
  },
  "kavalan-ex-bourbon-oak-ex-bourbon-matured-expression": {
    "family": "Whiskey",
    "name": "Kavalan Ex-Bourbon Oak / ex-bourbon matured expression",
    "sampleYear": "2019",
    "dateLabel": "2013 bottling · review #762, 2019, 46% · December 26, 2021 publication; reduced-strength Ex-Bourbon Oak, not Solist",
    "checkedAt": "2026-12-26",
    "sourceName": "The Whisky Viking",
    "sourceUrl": "https://thewhiskyviking.com/index.php/2021/12/26/kavalan-ex-bourbon-oak-bottled-2013-46/",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "White fruit and oak spice with a nearly creamy texture; citrus and scorched wood behind."
      },
      {
        "stage": "Aroma",
        "line": "Intense vanilla and sweet pear with a white-cake-like sweetness."
      },
      {
        "stage": "Finish",
        "line": "A returning, restrained sweetness reminiscent of vanilla and marzipan."
      }
    ]
  },
  "westland-american-single-malt": {
    "family": "Whiskey",
    "name": "Westland American Single Malt",
    "sampleYear": "2021",
    "dateLabel": "March 1, 2021 issue, blind American Oak sample, 46%; conditional historical expression, not later flagship, Sherry Wood, Garryana or venue identity",
    "checkedAt": "2026-12-26",
    "sourceName": "Kara Newman / Wine Enthusiast",
    "sourceUrl": "https://www.wineenthusiast.com/buying-guide/westland-american-oak-single-malt-whiskey/",
    "rows": [
      {
        "stage": "Palate",
        "line": "Oak is the initial palate impression."
      },
      {
        "stage": "Aroma",
        "line": "Oaky opening aroma."
      },
      {
        "stage": "Finish",
        "line": "Drying citrus warmth with lemon and pepper."
      },
      {
        "stage": "Recorded flavor context",
        "line": "Vanilla and cocoa develop with time and possibly water; the review does not assign this evolution to a separate stage."
      }
    ]
  },
  "very-olde-st-nick-summer-rye": {
    "family": "Whiskey",
    "name": "Very Olde St. Nick Summer Rye",
    "sampleYear": "2019",
    "dateLabel": "December 19, 2019 review · 2019 bottling, 118.9 proof, uncorking tasting; separate from 117.9-proof and unspecified releases; sensory impressions not ingredient or allergy evidence",
    "checkedAt": "2026-12-26",
    "sourceName": "The Right Spirit",
    "sourceUrl": "https://the-right-spirit.com/2019/12/19/very-olde-st-nick-summer-rye/",
    "rows": [
      {
        "stage": "Palate",
        "line": "Butterscotch, caramel and candied fruit move into drying spice, oak and roasted peanut- and almond-shell impressions."
      },
      {
        "stage": "Aroma",
        "line": "Butterscotch, dry hay, caramel candy, floral rye, preserved citrus and red berries with a cherry pastry-like note."
      },
      {
        "stage": "Finish",
        "line": "Throat warmth with a cool mint note, roasted nutshell, wood and tingling pepper."
      }
    ]
  },
  "jeffersons-reserve-very-small-batch": {
    "family": "Whiskey",
    "name": "Jefferson's Reserve Very Small Batch",
    "sampleYear": "2018",
    "dateLabel": "July 8, 2018 review, updated February 2021 · historical Very Old Reserve 90.2 proof, bottle and batch unstated; distinct from non-Reserve and current 96-proof Reserve 8 Year",
    "checkedAt": "2026-12-26",
    "sourceName": "Bourbon Paddy",
    "sourceUrl": "https://bourbonpaddy.com/2018/07/08/jeffersons-reserve-very-old-bourbon-review/",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Viscous, fruity orange zest, floral vanilla, deep toffee, earthy rye spice and a touch of charred oak."
      },
      {
        "stage": "Aroma",
        "line": "Rich caramel, vanilla, grassy rye spice and darker fruit with some alcohol heat."
      },
      {
        "stage": "Finish",
        "line": "Long and warm, orange with caramel and white pepper, then mint-like wood and citrus zest."
      }
    ]
  },
  "stella": {
    "family": "Beer",
    "name": "Stella Artois",
    "sampleYear": "2022",
    "dateLabel": "February 10, 2022 review, 5% pale lager; package, batch and tasting date unstated; not confirmation of venue draft or other market strengths",
    "checkedAt": "2026-12-27",
    "sourceName": "Zach Mack / Liquor.com",
    "sourceUrl": "https://www.liquor.com/stella-artois-review-5218669",
    "rows": [
      {
        "stage": "Texture / palate",
        "line": "Light to medium body, fizzy texture, sweet grain and grass."
      },
      {
        "stage": "Aroma",
        "line": "Grain, light hops, corn and canned-tomato impressions."
      },
      {
        "stage": "Finish",
        "line": "Crisp bite, lingering green hops and sweetness."
      }
    ]
  },
  "singin-in-havana": {
    "family": "Beer",
    "name": "Single in Havana",
    "sampleYear": "2025",
    "dateLabel": "May 27, 2025 first-person Single in Havana review, 4.5% blonde ale; can pictured, sample package and tasting date unstated",
    "checkedAt": "2026-12-27",
    "sourceName": "Maurice Malone / DenimBMC",
    "sourceUrl": "https://denimbmc.com/barrel-of-monks-single-in-havana-review/",
    "rows": [
      {
        "stage": "Palate",
        "line": "Mild, delicate guava flavor with a restrained fruit impression."
      },
      {
        "stage": "Aroma",
        "line": "Faint guava and citrus."
      },
      {
        "stage": "Finish",
        "line": "Crisp, clean impression."
      }
    ]
  },
  "spearfish-amber": {
    "family": "Beer",
    "name": "Spearfish Amber",
    "sampleYear": "2018",
    "dateLabel": "March 8, 2018 post-rename Spearfish Amber first-person review, 5.4%; package and tasting date unstated, not current venue or tap strength",
    "checkedAt": "2026-12-27",
    "sourceName": "Dave / Florida Beer Blog",
    "sourceUrl": "https://floridabeerblog.wordpress.com/2018/03/08/brew-review-spearfish-amber-by-florida-keys-brewing-co-keysbrewing/",
    "rows": [
      {
        "stage": "Recorded flavor context",
        "line": "Smooth overall impression with earthy hop character balancing caramel malt; distinct stages are unstated."
      }
    ]
  },
  "belle-meade-single-barrel-bourbon": {
    "family": "Whiskey",
    "name": "Belle Meade Single Barrel Bourbon",
    "sampleYear": "2026",
    "dateLabel": "October 12, 2026 published purchased ten-year cask-strength sample · barrel 547185, bottle 43, 121.74 proof; not historical barrel 2067, other picks or venue barrel",
    "checkedAt": "2026-12-27",
    "sourceName": "Mark Pringle / The People’s Bourbon Review",
    "sourceUrl": "https://www.peoplesbourbonreview.com/reviews/belle-meade-10-year-cask-strength-single-barrel-bourbon-whiskey-of-the-year",
    "rows": [
      {
        "stage": "Palate",
        "line": "Cherry cola, caramel, light molasses, pronounced baking spice and a candy-like sweetness; drier oak develops beyond the midpoint."
      },
      {
        "stage": "Recorded flavor context",
        "line": "The reviewer describes the nose as broadly similar to the palate, without separately enumerating the aromas."
      }
    ]
  },
  "pimms-no-1-cup": {
    "family": "Spirit",
    "name": "Pimm’s No. 1 Cup",
    "sampleYear": "2011",
    "dateLabel": "August 15, 2011 article, updated January 2019 · 25% original No. 1 product observations, tasting conditions and day unstated; not a mixed Pimm’s Cup cocktail",
    "checkedAt": "2026-12-27",
    "sourceName": "Nicholas L. Hall / Houston Press",
    "sourceUrl": "https://www.houstonpress.com/restaurants/build-a-bar-pimms-no-1-6436624/",
    "rows": [
      {
        "stage": "Palate",
        "line": "Clean alcohol impression with gentle citrus and spice."
      },
      {
        "stage": "Aroma",
        "line": "Alcohol, understated spice and citrus."
      },
      {
        "stage": "Recorded flavor context",
        "line": "Overall light in character."
      }
    ]
  },
  "jeffersons-reserve-very-old-very-small-batch-style-bottling": {
    "family": "Whiskey",
    "name": "Jefferson's Reserve Very Old / Very Small Batch style bottling",
    "sampleYear": "2014",
    "dateLabel": "August 8, 2014 tasting of historical Very Old Very Small Batch, batch 176, bottle 2013 of 2400, 90.2 proof; not confirmation of venue expression",
    "checkedAt": "2026-12-27",
    "sourceName": "Simon Difford / Difford’s Guide",
    "sourceUrl": "https://www.diffordsguide.com/beer-wine-spirits/1399/jeffersons-reserve-small-batch",
    "rows": [
      {
        "stage": "Aroma",
        "line": "Popcorn and vanilla with raisin, peach and subtle ginger; water accentuates the fruit and spice."
      },
      {
        "stage": "Texture / palate",
        "line": "Nearly chewy texture, dry smoky oak, salted buttery corn, toffee and dried-fruit cake spice."
      },
      {
        "stage": "Finish",
        "line": "Buttery corn, cinnamon, ginger heat and a prolonged pepper note."
      }
    ]
  },
  "very-olde-st-nick-8-year-rye": {
    "family": "Whiskey",
    "name": "Very Olde St. Nick 8 Year Rye",
    "sampleYear": null,
    "dateLabel": "May 2023 named merchant staff tasting of Ancient Cask 8-year rye, 86.8 proof; batch and tasting date unstated; distinct from historical 82.8-proof reference",
    "checkedAt": "2026-12-27",
    "sourceName": "Neal Fischer / K&L Wine Merchants",
    "sourceUrl": "https://shop.klwines.com/products/details/1491357",
    "rows": [
      {
        "stage": "Aroma",
        "line": "Dry wood, dill, sage, nougat and toffee; air brings raisin and baking spice."
      },
      {
        "stage": "Palate",
        "line": "Cooked apple, caramel and earthy herbs, with a stronger spice impression than the nose."
      },
      {
        "stage": "Finish",
        "line": "Cooling spice gives way to vanilla."
      }
    ]
  },
  "buffalo-trace-wheated-bourbon-wheat-recipe-bourbon": {
    "family": "Whiskey",
    "name": "Buffalo Trace wheated bourbon / wheat-recipe bourbon",
    "sampleYear": "2020",
    "dateLabel": "October 27, 2020 Kosher Wheat Recipe straight bourbon review, 94 proof; producer-supplied sample, possible identity only",
    "checkedAt": "2026-12-27",
    "sourceName": "Eric Hasman / Breaking Bourbon",
    "sourceUrl": "https://breakingbourbon.com/review/buffalo-trace-kosher-wheat-recipe-2020-release",
    "rows": [
      {
        "stage": "Aroma",
        "line": "Soft vanilla and cinnamon, floral notes and summery fruit."
      },
      {
        "stage": "Texture / palate",
        "line": "A little creamy, with a sweet dark-fruit impression and restrained cinnamon."
      },
      {
        "stage": "Finish",
        "line": "Brief, drying oak and leather with a small bitter edge."
      }
    ]
  },
  "buffalo-trace-straight-rye-whiskey": {
    "family": "Whiskey",
    "name": "Buffalo Trace straight rye whiskey",
    "sampleYear": null,
    "dateLabel": "Purchased 47% Kosher Straight Rye with exact front label pictured; review/sample date and release unstated, conditional on venue label; not Rye Recipe Bourbon",
    "checkedAt": "2026-12-27",
    "sourceName": "Alex Wang / The Whiskey Shelf",
    "sourceUrl": "https://www.thewhiskeyshelf.com/buffalo-trace-kosher-rye-whiskey/",
    "rows": [
      {
        "stage": "Aroma",
        "line": "Honeyed licorice, candied citrus, cherry, floral spice and faint caraway."
      },
      {
        "stage": "Texture / palate",
        "line": "Not thin; cherry, lychee and pineapple over licorice, honey and roasted wood, with earthy spice."
      },
      {
        "stage": "Finish",
        "line": "Lingering honeyed herbs and tropical fruit, cinnamon, nutmeg and drying oak."
      }
    ]
  },
  "eric-louis-pinot-noir": {
    "family": "Wine",
    "name": "Eric Louis Pinot Noir",
    "sampleYear": "2023",
    "dateLabel": "2023 Vin de France red Pinot Noir, merchant sommelier tasting sheet; taster name, tasting date and strength unstated; not Sancerre or current venue vintage",
    "checkedAt": "2026-12-27",
    "sourceName": "La Cave des Sommeliers / merchant tasting sheet",
    "sourceUrl": "https://la-cave-des-sommeliers.com/acheter-vin/technic?p=149078#page=1",
    "rows": [
      {
        "stage": "Aroma",
        "line": "Elegant red-fruit aroma, including raspberry and cherry."
      },
      {
        "stage": "Texture / palate",
        "line": "Supple, medium-bodied and balanced."
      },
      {
        "stage": "Finish",
        "line": "Fruit carries through a medium-length finish."
      }
    ]
  }
});
export function getIndependentTastingReference(entry) {
  if(!entry||entry.duplicateOf||!Object.hasOwn(INDEPENDENT_TASTING_REFERENCES,entry.id))return null;
  const reference=INDEPENDENT_TASTING_REFERENCES[entry.id];
  return entry.family===(reference.family||'Spirit')&&entry.name===reference.name?{sourceName:'Difford’s Guide',checkedAt:'2026-12-24',...reference}:null;
}

// Vintage-specific product source numbers are separate from the unresolved venue
// vintage and never feed numeric catalog filtering, comparison or study.
const VINTAGE_STRENGTH_REFERENCES=Object.freeze({
  "proverb":Object.freeze({"name":"Proverb Chardonnay California","profileLevel":"2016 California Chardonnay producer presentation","vintage":2016,"abv":13,"scopeLabel":"2016 California Chardonnay","url":"https://www.bandoncrossings.com/images/Beverages/Proverb_Brand_Presentation_2018_Final.pdf#page=9","title":"Proverb branded 2016 Chardonnay technical sheet, p.9","supports":"The vintage-specific winery-branded sheet states 13.0% alcohol. This historical vintage is not the current venue bottle.","type":"producer vintage-specific strength reference","accessed":"2026-12-29","accessStatus":"retrieved"}),
  "chalk-hill":Object.freeze({"name":"Chalk Hill Chardonnay","profileLevel":"Conditional 2024 Sonoma Coast Chardonnay technical reference","vintage":2024,"abv":14.5,"scopeLabel":"2024 Sonoma Coast Chardonnay","url":"https://www.chalkhill.com/wp-content/uploads/sites/8/2026/06/chardonnay-2024-sonoma-coast-fact-sheet.pdf#page=1","title":"Chalk Hill 2024 Sonoma Coast Chardonnay fact sheet","supports":"The Sonoma Coast 2024 sheet lists 14.5% alcohol; not the separate Estate Chardonnay or another vintage.","type":"producer vintage-specific strength reference","accessed":"2026-12-29","accessStatus":"retrieved"}),
  "mannequin":Object.freeze({"name":"Orin Swift Mannequin Chardonnay","profileLevel":"2022 Orin Swift Mannequin Chardonnay","vintage":2022,"abv":15,"scopeLabel":"2022 Mannequin California Chardonnay","url":"https://www.orinswift.com/wp-content/uploads/2024/03/2022-Mannequin-Sell-Sheet-DSP-Approved.pdf#page=1","title":"Orin Swift 2022 Mannequin sell sheet","supports":"The 2022 producer sheet gives 15.0% alcohol by volume for Mannequin, not other releases.","type":"producer vintage-specific strength reference","accessed":"2026-12-29","accessStatus":"retrieved"}),
  "abstract":Object.freeze({"name":"Orin Swift Abstract","profileLevel":"2023 Orin Swift Abstract California red blend","vintage":2023,"abv":15.3,"scopeLabel":"2023 Abstract California red wine","url":"https://www.orinswift.com/wp-content/uploads/2024/11/2023-Abstract-Fact-Sheet-DSP-Approved-1.pdf#page=1","title":"Orin Swift 2023 Abstract fact sheet","supports":"The 2023 Abstract producer sheet specifies 15.3% alcohol by volume for that vintage.","type":"producer vintage-specific strength reference","accessed":"2026-12-29","accessStatus":"retrieved"}),
  "8-years-in-the-desert":Object.freeze({"name":"Orin Swift 8 Years in the Desert","profileLevel":"2024 Orin Swift Eight Years in the Desert red blend","vintage":2024,"abv":15.4,"scopeLabel":"2024 Eight Years in the Desert red blend","url":"https://www.orinswift.com/product/2024-8-years-in-the-desert/","title":"Orin Swift 2024 Eight Years in the Desert product detail","supports":"The expressly named 2024 product page gives 15.4% alcohol by volume, distinct from prior releases.","type":"producer vintage-specific strength reference","accessed":"2026-12-29","accessStatus":"retrieved"}),
  "mise-en-place":Object.freeze({"name":"Textbook 'Mise en Place' Oakville Cabernet Sauvignon","profileLevel":"2023 Textbook Mise en Place Oakville Cabernet Sauvignon","vintage":2023,"abv":13.9,"scopeLabel":"2023 Mise en Place Oakville Cabernet Sauvignon","url":"https://textbookvineyards.com/wines/oakville-napa-valley-mise-en-place-cabernet-sauvignon-2023/","title":"Textbook 2023 Mise en Place Oakville Cabernet Sauvignon product detail","supports":"The text headed 2023 lists 13.9% alcohol; an illustration is labeled 2022, so only the 2023 text is relied upon, not the bottle image.","type":"producer vintage-specific strength reference","accessed":"2026-12-29","accessStatus":"retrieved"}),
  "silver-oak":Object.freeze({"name":"Silver Oak Alexander Valley Cabernet Sauvignon","profileLevel":"2019 Silver Oak Alexander Valley Cabernet Sauvignon","vintage":2019,"abv":14.4,"scopeLabel":"2019 Alexander Valley Cabernet Sauvignon","url":"https://silveroak.com/wp-content/uploads/2023/08/2019-Silver-Oak-Alexander-Valley-Cabernet-Sauvignon-Product-Sheet.pdf#page=1","title":"Silver Oak 2019 Alexander Valley Cabernet Sauvignon product sheet","supports":"The exact Alexander Valley 2019 producer sheet states 14.4% alcohol; not Napa Valley or another vintage.","authority":"producer","type":"producer vintage-specific strength reference","accessed":"2026-12-29","accessStatus":"retrieved"}),
  "martin-ray":Object.freeze({"name":"Martin Ray Cabernet Sauvignon","profileLevel":"2023 Martin Ray Napa Valley Cabernet Sauvignon, winery wine-on-tap sheet and same-vintage shelf talker","vintage":2023,"abv":14.1,"scopeLabel":"2023 Napa Valley Cabernet Sauvignon wine-on-tap sheet","url":"https://www.martinraywinery.com/wp-content/uploads/2025/05/MR_23_Napa-Valley_Cab-Sauv_Wine-on-Tap_Sell-Sheet.pdf#page=1","title":"Martin Ray Napa Valley Cabernet Sauvignon 2023 wine-on-tap sell sheet","supports":"The exact 2023 wine-on-tap sell sheet states 14.1% alcohol; does not verify whether this venue serves the tap, bottle or another vintage.","authority":"producer","type":"producer wine-on-tap vintage strength reference","accessed":"2026-12-29","accessStatus":"retrieved"}),
  "meiomi":Object.freeze({"name":"Meiomi Pinot Noir","profileLevel":"2017 Meiomi Pinot Noir winery-branded technical sheet","vintage":2017,"abv":13.7,"scopeLabel":"2017 Meiomi Pinot Noir","url":"https://www.winequest.com/wineinsight/winesheets/359958-2017%20MEM%20Pinot%20Noir%20NSRP%20Tasting%20Note.pdf#page=1","title":"Meiomi winery-branded 2017 Pinot Noir technical sheet","supports":"The 2017 winery-branded sheet, copyright Meiomi Wines 2018, lists 13.7% alcohol; a trade-site-hosted copy, not current label evidence.","authority":"producer","type":"winery-branded vintage technical sheet","accessed":"2026-12-29","accessStatus":"retrieved"}),
  "terrazas":Object.freeze({"name":"Terrazas de los Andes Altos del Plata Malbec","profileLevel":"2012 Altos del Plata reference","vintage":2012,"abv":14.2,"scopeLabel":"2012 Altos del Plata Malbec","url":"https://www1.mhusa.com/files/media/838terz5204_altos_malbec_2012_ss.pdf#page=1","title":"Moët Hennessy USA 2012 Terrazas Altos del Plata Malbec technical sheet","supports":"The exact 2012 Altos del Plata Malbec importer-branded technical sheet gives 14.2% alcohol; not evidence for the venue vintage or other Terrazas wines.","authority":"importer","type":"official importer vintage strength reference","accessed":"2026-12-29","accessStatus":"retrieved"}),
  "boneshaker":Object.freeze({"name":"Boneshaker Old Vine Zinfandel","profileLevel":"2021 vintage reference","vintage":2021,"abv":15,"scopeLabel":"2021 Boneshaker Old Vine Zinfandel, Lodi","url":"https://castelnau.co.uk/wine/download/570/boneshaker-zinfandel#page=1","title":"Boneshaker Wines / Hahn Estate 2021 Lodi Zinfandel branded technical sheet","supports":"The 2021 branded technical sheet hosted by Castelnau Wine Agencies explicitly gives 15% alcohol content; not the actual venue vintage.","authority":"producer","type":"winery-branded vintage technical sheet","accessed":"2026-12-29","accessStatus":"retrieved"}),
  "3-finger-jack":Object.freeze({"name":"Three Finger Jack East Side Ridge Cabernet Sauvignon","profileLevel":"2020 vintage reference","vintage":2020,"abv":15,"scopeLabel":"2020 Three Finger Jack East Side Ridge Cabernet Sauvignon, Lodi","url":"https://vinumlector.com/wp-content/uploads/2023/01/Three-Finger-Jack-East-Side-Ridge-Cabernet-Sauvignon-2020.pdf#page=1","title":"Vinum Lector 2020 Three Finger Jack East Side Ridge Cabernet Sauvignon technical sheet","supports":"The named wine distributor sheet specifies vintage 2020 and 15% alcohol. This is distributor evidence, not a producer bottle confirmation or current venue label.","authority":"distributor","type":"distributor vintage strength reference","accessed":"2026-12-29","accessStatus":"retrieved"}),
  "far-niente":Object.freeze({"name":"Far Niente Chardonnay","profileLevel":"2020 Far Niente Estate Bottled Napa Valley Chardonnay","vintage":2020,"abv":14.3,"scopeLabel":"2020 Far Niente Estate Napa Valley Chardonnay (review sample)","url":"https://www.wineenthusiast.com/buying-guide/far-niente-2020-estate-chardonnay-napa-valley/","title":"Wine Enthusiast 2020 Far Niente Estate Napa Valley Chardonnay · July 1, 2022","supports":"The dated blind-tasting Buying Guide entry lists 14.3% alcohol for this exact vintage in a 750 mL review sample. Not a stated laboratory measurement, winery specification, or confirmation of the current venue bottle.","authority":"independent review","type":"dated independent vintage review sample strength reference","accessed":"2026-12-29","accessStatus":"retrieved"}),
  "belle-glos-clark-telephone":Object.freeze({"name":"Belle Glos Clark & Telephone Pinot Noir","profileLevel":"2018 vintage reference","vintage":2018,"abv":14.7,"scopeLabel":"2018 Belle Glos Clark & Telephone Santa Maria Valley Pinot Noir (review sample)","url":"https://www.wineenthusiast.com/buying-guide/belle-glos-2018-clark-telephone-pinot-noir-santa-maria-valley/","title":"Wine Enthusiast 2018 Belle Glos Clark & Telephone Santa Maria Valley Pinot Noir · October 1, 2020","supports":"The dated blind-tasting Buying Guide entry lists 14.7% alcohol for this exact vintage in a 750 mL review sample. Not a stated laboratory measurement, winery specification, or confirmation of the current venue bottle.","authority":"independent review","type":"dated independent vintage review sample strength reference","accessed":"2026-12-29","accessStatus":"retrieved"}),
  "sterling-vintners":Object.freeze({"name":"Sterling Vintner's Collection Merlot","profileLevel":"2022 blind-tasting reference","vintage":2022,"abv":14.5,"scopeLabel":"2022 Sterling Vintner’s Collection California Merlot (review sample)","url":"https://www.wineenthusiast.com/buying-guide/sterling-2022-vintners-collection-merlot-california/","title":"Wine Enthusiast 2022 Sterling Vintner’s Collection California Merlot · July 1, 2025","supports":"The dated blind-tasting Buying Guide entry lists 14.5% alcohol for this exact vintage in a 750 mL review sample. Not a stated laboratory measurement, winery specification, or confirmation of the current venue bottle.","authority":"independent review","type":"dated independent vintage review sample strength reference","accessed":"2026-12-29","accessStatus":"retrieved"}),
  "fleurs-de-prairie":Object.freeze({"name":"Fleurs de Prairie Rose","profileLevel":"2024 Languedoc Rosé blind-tasting reference","vintage":2024,"abv":12.5,"scopeLabel":"2024 Fleurs de Prairie Languedoc Rosé (review sample)","url":"https://www.wineenthusiast.com/buying-guide/fleurs-de-prairie-2024-rose-languedoc/","title":"Wine Enthusiast 2024 Fleurs de Prairie Languedoc Rosé · July 1, 2025","supports":"The dated blind-tasting Buying Guide entry lists 12.5% alcohol for this exact vintage in a 750 mL review sample. Not a stated laboratory measurement, winery specification, or confirmation of the current venue bottle.","authority":"independent review","type":"dated independent vintage review sample strength reference","accessed":"2026-12-29","accessStatus":"retrieved"}),
  "thomas-schmitt":Object.freeze({"name":"Thomas Schmitt Riesling","profileLevel":"Conditional Thomas Schmitt estate QbA reference","vintage":2016,"abv":10.5,"scopeLabel":"2016 Private Collection Estate Bottled Qualitätswein Riesling, Mosel (review sample)","url":"https://www.wineenthusiast.com/buying-guide/thomas-schmitt-2016-private-collection-estate-bottled-qualitatswein-riesling-mosel/","title":"Wine Enthusiast · 2016 Private Collection Estate Bottled Qualitätswein Riesling, Mosel · February 1, 2018 issue","supports":"The exact February 1, 2018 issue, estate-bottled Mosel Qualitätswein Riesling, states 10.5% alcohol. Not the separate Dry or Kabinett expressions and not confirmation of the venue expression or bottle.","authority":"independent review","type":"dated independent vintage review sample strength reference","accessed":"2026-12-29","accessStatus":"retrieved"}),
  "cave-de-lugny-les-charmes":Object.freeze({"name":"Cave de Lugny Macon-Lugny 'Les Charmes' Chardonnay","profileLevel":"Mâcon-Lugny Les Charmes producer reference","vintage":2024,"abv":12.5,"scopeLabel":"2024 Mâcon-Lugny Les Charmes Chardonnay (review sample)","url":"https://www.wineenthusiast.com/buying-guide/cave-de-lugny-2024-les-charmes-chardonnay-chardonnay-macon-lugny/","title":"Wine Enthusiast · 2024 Mâcon-Lugny Les Charmes Chardonnay · December 1, 2026 issue","supports":"The exact December 1, 2026 issue review listing states 12.5% alcohol. Not confirmation of the venue vintage or other Cave de Lugny Chardonnay.","authority":"independent review","type":"dated independent vintage review sample strength reference","accessed":"2026-12-29","accessStatus":"retrieved"}),
  "kim-crawford":Object.freeze({"name":"Kim Crawford Sauvignon Blanc","profileLevel":"Marlborough Sauvignon Blanc winery product reference (vintage unspecified in sensory paragraph)","vintage":2024,"abv":13.5,"scopeLabel":"2024 Kim Crawford Marlborough Sauvignon Blanc (review sample)","url":"https://www.tastings.com/Wine-Review/Kim-Crawford-2024-Sauvignon-Blanc-Marlborough-New-Zealand-11-18-2025.aspx","title":"BTI Tastings · 2024 Kim Crawford Marlborough Sauvignon Blanc · September 11, 2025 tasted","supports":"The exact September 11, 2025 tasted review listing states 13.5% alcohol. Not confirmation of the venue vintage or bottle.","authority":"independent review","type":"dated independent vintage review sample strength reference","accessed":"2026-12-29","accessStatus":"retrieved"}),
  "beeker":Object.freeze({"name":"The Seeker Pinot Noir","profileLevel":"The Seeker French Vin de Pays Pinot Noir producer reference","vintage":2020,"abv":12.5,"scopeLabel":"2020 The Seeker Pinot Noir, Vin de France (review sample)","url":"https://www.wineenthusiast.com/buying-guide/the-seeker-2020-pinot-noir-vin-de-france/","title":"Wine Enthusiast · 2020 The Seeker Pinot Noir, Vin de France · November 1, 2022 issue","supports":"The exact November 1, 2022 issue review listing states 12.5% alcohol. Historical Vin de France release; not the current venue vintage, appellation or bottle.","authority":"independent review","type":"dated independent vintage review sample strength reference","accessed":"2026-12-29","accessStatus":"retrieved"}),
  "darioush":Object.freeze({"name":"Darioush Signature Cabernet Sauvignon","profileLevel":"2022 Darioush Signature Cabernet Sauvignon winery reference","vintage":2021,"abv":15.4,"scopeLabel":"2021 Darioush Signature Cabernet Sauvignon, Napa Valley (review sample)","url":"https://www.wineenthusiast.com/buying-guide/darioush-2021-signature-cabernet-sauvignon-cabernet-sauvignon-napa-valley/","title":"Wine Enthusiast · 2021 Darioush Signature Cabernet Sauvignon, Napa Valley · April 1, 2025 issue","supports":"The exact April 1, 2025 issue review listing states 15.4% alcohol. Separate from the 2022 winery sensory reference; not the current venue bottle.","authority":"independent review","type":"dated independent vintage review sample strength reference","accessed":"2026-12-29","accessStatus":"retrieved"}),
  "whispering-angel":Object.freeze({"name":"Whispering Angel Rose","profileLevel":"2024 Côtes de Provence reference (named independent critics in winery sheet)","vintage":2024,"abv":13,"scopeLabel":"2024 Whispering Angel Côtes de Provence Rosé, 75cl distributor sheet","url":"https://www.enotria.com/products/pdf/whispering-angel-whispering-angel-2024#page=1","title":"Enotria · 2024 Whispering Angel Côtes de Provence Rosé, 75cl distributor sheet","supports":"UK distributor technical sheet explicitly states 2024, 75cl and 13% ABV. Not the current venue label or another vintage.","authority":"distributor","type":"distributor vintage-specific strength reference","accessed":"2026-12-29","accessStatus":"retrieved"}),
  "wither-hills":Object.freeze({"name":"Wither Hills Sauvignon Blanc","profileLevel":"Wairau Valley Sauvignon Blanc producer product reference, vintage unspecified","vintage":2025,"abv":13,"scopeLabel":"2025 Wither Hills Marlborough Sauvignon Blanc (review sample)","url":"https://www.thewinewriter.com/reviews/wither-hills-sauvignon-blanc-2025","title":"Wine Writer · Sammy Wilkinson · 2025 Wither Hills Marlborough Sauvignon Blanc (review sample)","supports":"The exact 2025 Marlborough review is dated May 23 (review year not stated), with 13% ABV reported. Not the separately named Rarangi or a venue vintage or label.","authority":"independent review","type":"vintage-specific independent review listing","accessed":"2026-12-29","accessStatus":"retrieved"}),
  "santa-margherita":Object.freeze({"name":"Santa Margherita Pinot Grigio","profileLevel":"Signature Pinot Grigio producer reference","vintage":2024,"abv":12.5,"scopeLabel":"2024 Santa Margherita Valdadige Pinot Grigio (Canadian 1.5 L listing)","url":"https://www.nataliemaclean.com/wine-reviews/santa-margherita-pinot-grigio-2024/357086","title":"Natalie MacLean wine review listing · 2024 Santa Margherita Valdadige Pinot Grigio (Canadian 1.5 L listing)","supports":"The 2024 Valdadige Canadian listing reports 1500 mL and 12.5% alcohol; June 2026 tasting note, sample format not stated. Not confirmation of the venue vintage, bottle size or ABV.","authority":"independent review","type":"dated independent review listing strength reference","accessed":"2026-12-29","accessStatus":"retrieved"}),
  "josh-cellars":Object.freeze({"name":"Josh Cellars Cabernet Sauvignon","profileLevel":"Josh Cellars California Cabernet Sauvignon core product reference","vintage":2022,"abv":14,"scopeLabel":"2022 Josh Cellars Lodi Cabernet Sauvignon (review sample)","url":"https://www.wineenthusiast.com/buying-guide/josh-cellars-2022-cabernet-sauvignon-lodi/","title":"Wine Enthusiast · April 1, 2026 issue · 2022 Josh Cellars Lodi Cabernet Sauvignon (review sample)","supports":"The April 1, 2026 review identifies the Lodi 2022 vintage and lists 14% alcohol. Not confirmation of venue appellation, vintage or label; not applied to all California bottlings.","authority":"independent review","type":"dated independent vintage review sample strength reference","accessed":"2026-12-29","accessStatus":"retrieved"}),
  "caymus":Object.freeze({"name":"Caymus Napa Valley Cabernet Sauvignon","profileLevel":"2022 Caymus Napa Valley Cabernet Sauvignon 50th anniversary reference","vintage":2022,"abv":14.6,"scopeLabel":"2022 Caymus Napa Valley Cabernet Sauvignon (verified winery guide listing)","url":"https://napa.guides.winefolly.com/wineries/caymus-vineyards/wines/caymus-napa-valley-cabernet-sauvignon/vintages/VT-ALNKRDVUE/","title":"Wine Folly verified Caymus winery listing · 2022 Napa Valley Cabernet Sauvignon","supports":"The Wine Folly verified organization guide explicitly associates 2022 Napa Valley Cabernet Sauvignon with 14.6% ABV. Wine Folly describes its database as producer-controlled. The linked guide is not independent confirmation of a bottle label or current venue vintage, and is not a claim about the separately named California or Special Selection wines.","authority":"verified winery guide","type":"exact dated verified winery guide strength reference","accessed":"2026-12-29","accessStatus":"retrieved"}),
  "barone-fini":Object.freeze({"name":"Barone Fini Pinot Grigio","profileLevel":"Conditional Valdadige Pinot Grigio producer reference","vintage":2021,"abv":12.5,"scopeLabel":"2021 Barone Fini Valdadige Pinot Grigio (IWSC entry)","url":"https://www.iwsc.net/results/detail/138238/barone-fini-pinot-grigio-2021","title":"IWSC 2023 award · Deutsch Family Wine and Spirits 2021 Barone Fini Valdadige Pinot Grigio competition entry","supports":"The IWSC competition entry identifies the 2021 Valdadige Pinot Grigio and declares 12.5% alcohol. Not the distinct Alto Adige bottling and not confirmation of the current venue appellation, vintage or label.","authority":"competition entry","type":"exact dated competition entry strength reference","accessed":"2026-12-29","accessStatus":"retrieved"}),
});
export function getVintageStrengthReference(entry){
  if(!entry||entry.duplicateOf||entry.family!=='Wine'||entry.menu?.status!=='listed'||entry.strength?.confirmation!=='vintage-dependent'||entry.strength?.abv!==undefined||entry.strength?.proof!==undefined)return null;
  const ref=Object.hasOwn(VINTAGE_STRENGTH_REFERENCES,entry.id)?VINTAGE_STRENGTH_REFERENCES[entry.id]:null;
  return ref&&entry.name===ref.name&&entry.research?.profileLevel===ref.profileLevel?ref:null;
}

// Non-vintage reviews report a dated listing, not a vintage year or current bottle.
const NONVINTAGE_STRENGTH_REFERENCES=Object.freeze({
  "laurent-perrier-brut-champagne":Object.freeze({"name":"Laurent-Perrier La Cuvee Brut Champagne NV","profileLevel":"NV La Cuvée producer reference","scopeLabel":"NV · October 4, 2024 tasting","abv":12,"url":"https://www.falstaff.com/nordics/wines/champagne-laurent-perrier-champagne-laurent-perrier-la-cuvee-brut-nv-1","title":"Falstaff · Laurent-Perrier La Cuvee Brut Champagne NV · October 4, 2024 tasting","supports":"The named non-vintage review listing reports 12% alcohol and identifies the October 4, 2024 tasting. Disgorgement is not stated; this is not a laboratory measurement or confirmation of the current venue bottle.","type":"dated non-vintage review listing strength reference","authority":"independent review","accessed":"2026-12-29","accessStatus":"retrieved"}),
  "perrier-jouet":Object.freeze({"name":"Perrier-Jouet Grand Brut Champagne NV","profileLevel":"Grand Brut NV producer reference","scopeLabel":"NV · October 1, 2024 issue","abv":12.5,"url":"https://www.wineenthusiast.com/buying-guide/perrier-jouet-nv-grand-brut-champagne-454075/","title":"Wine Enthusiast · Perrier-Jouet Grand Brut Champagne NV · October 1, 2024 issue","supports":"The named non-vintage review listing reports 12.5% alcohol and identifies the October 1, 2024 issue. Disgorgement is not stated; this is not a laboratory measurement or confirmation of the current venue bottle.","type":"dated non-vintage review listing strength reference","authority":"independent review","accessed":"2026-12-29","accessStatus":"retrieved"}),
  "taittinger":Object.freeze({"name":"Taittinger Brut Reserve Champagne NV","profileLevel":"Brut Réserve NV technical-sheet reference","scopeLabel":"NV · September 30, 2022 tasting","abv":12.5,"url":"https://www.falstaff.com/nordics/wines/champagne-taittinger-champagne-taittinger-reserve-brut-nv","title":"Falstaff · Taittinger Brut Reserve Champagne NV · September 30, 2022 tasting","supports":"The named non-vintage review listing reports 12.5% alcohol and identifies the September 30, 2022 tasting. Disgorgement is not stated; this is not a laboratory measurement or confirmation of the current venue bottle.","type":"dated non-vintage review listing strength reference","authority":"independent review","accessed":"2026-12-29","accessStatus":"retrieved"}),
  "veuve-clicquot-yellow-label":Object.freeze({"name":"Veuve Clicquot Yellow Label Brut Champagne NV","profileLevel":"Yellow Label Brut NV producer reference","scopeLabel":"NV · December 1, 2024 issue","abv":12.5,"url":"https://www.wineenthusiast.com/buying-guide/veuve-clicquot-ponsardin-brut-yellow-label-champagne/","title":"Wine Enthusiast · Veuve Clicquot Yellow Label Brut Champagne NV · December 1, 2024 issue","supports":"The named non-vintage review listing reports 12.5% alcohol and identifies the December 1, 2024 issue. Disgorgement is not stated; this is not a laboratory measurement or confirmation of the current venue bottle.","type":"dated non-vintage review listing strength reference","authority":"independent review","accessed":"2026-12-29","accessStatus":"retrieved"}),
  "veuve-clicquot-rose":Object.freeze({"name":"Veuve Clicquot Rose Brut Champagne NV","profileLevel":"Brut Rosé NV producer reference","scopeLabel":"NV · February 1, 2026 issue","abv":12.5,"url":"https://www.wineenthusiast.com/buying-guide/veuve-clicquot-ponsardin-nv-brut-rose-champagne-blend-champagne/","title":"Wine Enthusiast · Veuve Clicquot Rose Brut Champagne NV · February 1, 2026 issue","supports":"The named non-vintage review listing reports 12.5% alcohol and identifies the February 1, 2026 issue. Disgorgement is not stated; this is not a laboratory measurement or confirmation of the current venue bottle.","type":"dated non-vintage review listing strength reference","authority":"independent review","accessed":"2026-12-29","accessStatus":"retrieved"}),
  "laurent-perrier-rose-brut":Object.freeze({"name":"Laurent-Perrier Cuvee Rose Brut Champagne NV","profileLevel":"Cuvée Rosé NV producer reference","scopeLabel":"NV · June 12, 2026 tasting","abv":12,"url":"https://www.falstaff.com/nordics/wines/laurent-perrier-cuvee-rose","title":"Falstaff · Laurent-Perrier Cuvee Rose Brut Champagne NV · June 12, 2026 tasting","supports":"The named non-vintage review page includes the June 12, 2026 tasting and a 2022 tasting; the page-level alcohol field is 12%. The field is not a separate measured value for each tasting. Disgorgement is not stated; not the current venue bottle.","type":"dated non-vintage review listing strength reference","authority":"independent review","accessed":"2026-12-29","accessStatus":"retrieved"}),
  "moet-chandon":Object.freeze({"name":"Moet & Chandon Imperial Brut Champagne NV","profileLevel":"Brut Impérial NV producer reference","scopeLabel":"NV · December 1, 2024 issue","abv":12,"url":"https://www.wineenthusiast.com/buying-guide/moet-chandon-brut-imperial-champagne/","title":"Wine Enthusiast · Moet & Chandon Imperial Brut Champagne NV · December 1, 2024 issue","supports":"The named non-vintage review listing reports 12% alcohol and identifies the December 1, 2024 issue. Disgorgement is not stated; this is not a laboratory measurement or confirmation of the current venue bottle.","type":"dated non-vintage review listing strength reference","authority":"independent review","accessed":"2026-12-29","accessStatus":"retrieved"}),
  "opera-prima":Object.freeze({name:"Opera Prima Brut Sparkling Wine",profileLevel:"Brut cuvée reference",scopeLabel:"Brut sparkling · US producer specification (vintage not stated)",abv:11,url:"https://operaprimausa.com/products/brut/",title:"Opera Prima US Brut sparkling wine · producer product specification",supports:"The US producer page specifies Macabeo and Airén Brut at 11% alcohol by volume. Not the strength of the separately judged competition sample and not confirmation of the current venue bottle.",kind:"producer",authority:"producer",type:"producer unvintaged cuvée strength reference",accessed:"2026-12-29",accessStatus:"retrieved"}),
});
export function getNonVintageStrengthReference(entry){
  if(!entry||entry.duplicateOf||entry.family!=='Wine'||entry.menu?.status!=='listed'||entry.strength?.confirmation!=='vintage-dependent'||entry.strength?.abv!==undefined||entry.strength?.proof!==undefined)return null;
  const ref=Object.hasOwn(NONVINTAGE_STRENGTH_REFERENCES,entry.id)?NONVINTAGE_STRENGTH_REFERENCES[entry.id]:null;
  return ref&&entry.name===ref.name&&entry.research?.profileLevel===ref.profileLevel?ref:null;
}


// Exact second listings with conflicting published ABVs; neither number
// establishes a venue label. Do not derive proof or treat these as a range.
const ALTERNATE_NV_STRENGTH_REFERENCES=Object.freeze({
  "perrier-jouet":Object.freeze({abv:12,scopeLabel:"US 750 mL product listing",url:"https://wecommerce.pernod-ricard.com/products/product?id=PRPECOM000209&market=en_US",title:"Pernod Ricard US Perrier-Jouët Grand Brut 750 mL product specification",type:"producer group US product specification",supports:"The US market Grand Brut 750 mL specification lists alcohol level 12. The dated 2024 review lists 12.5%. Neither listing confirms the current venue bottle.",accessed:"2026-12-29",accessStatus:"retrieved"}),
  "taittinger":Object.freeze({abv:12,scopeLabel:"NV · June 1, 2014 issue",url:"https://www.wineenthusiast.com/buying-guide/taittinger-nv-brut-reserve-sparkling-champagne/",title:"Wine Enthusiast Taittinger NV Brut Réserve · June 1, 2014 issue",type:"earlier independent non-vintage review listing",supports:"The 2014 Buying Guide lists 12% alcohol for the named NV Brut Réserve; the 2022 Falstaff tasting listing gives 12.5%. No specific disgorgement or current venue bottle established.",accessed:"2026-12-29",accessStatus:"retrieved"}),
});
export function getAlternateNonVintageStrengthReference(entry){
  const primary=getNonVintageStrengthReference(entry);
  const ref=primary&&Object.hasOwn(ALTERNATE_NV_STRENGTH_REFERENCES,entry.id)?ALTERNATE_NV_STRENGTH_REFERENCES[entry.id]:null;
  return ref&&ref.abv!==primary.abv?ref:null;
}

// Separately dated direct product-strength checks. These are not tasting
// re-reviews, measured venue pours, or new numeric catalog values.
const PRODUCT_STRENGTH_REFERENCES=Object.freeze({
 "sagamore-spirit-rye-whiskey":Object.freeze({"name":"Sagamore Spirit Rye Whiskey","family":"Whiskey","abv":41.5,"proof":83,"numericScope":"abv-and-proof","type":"historical producer advertisement strength reference","url":"https://www.tastingpanelmag.com/wp-content/uploads/2018/09/august-2018_digital2.pdf#page=27","title":"Sagamore Spirit August 2018 signature rye branded ad, p.27","supports":"The August 2018 advertisement explicitly names the straight rye and states 41.5% ABV and 83 proof. Earlier signature reference, not the separately offered 93-proof Small Batch; not a verified venue release.","accessed":"2026-12-28"}),
 "jeffersons-ocean-aged-at-sea":Object.freeze({"name":"Jefferson's Ocean Aged at Sea","family":"Whiskey","abv":45,"proof":90,"numericScope":"abv-and-proof","type":"manufacturer US product specification","url":"https://sites.salsify.com/c1f255a9-992a-490a-af17-0a225b7fbc83/c05cce1a-ed46-4743-a214-750a539b4a1f/product/72808004/Jefferson%27s-Ocean-Aged-At-Sea-Bourbon-Whiskey-750-ml-Bottle-90-Proof/","title":"Pernod Ricard USA Jefferson’s Ocean 90 proof SKU 72808004","supports":"The manufacturer catalog names the 750 mL standard Ocean Aged at Sea bourbon and explicitly states 90 proof / 45% ABV. No particular voyage, wheated or cask-strength variant is established; not a verified venue bottle.","accessed":"2026-12-28"}),
 "wild-turkey-longbranch":Object.freeze({"name":"Wild Turkey Longbranch","family":"Whiskey","abv":43,"proof":86,"numericScope":"abv-only","type":"producer US consumer information","url":"https://www.camparigroup.info/usa/wild-turkey/longbranch-3/","title":"Campari Group USA Wild Turkey Longbranch consumer information","supports":"The named US consumer product information explicitly states 43% ABV. Proof remains the recorded reference. Not an age statement, verified venue bottle, or confirmation of serving size.","accessed":"2026-12-28"}),
 "four-roses-bourbon-formerly-yellow-label":Object.freeze({"name":"Four Roses Bourbon (formerly Yellow Label)","family":"Whiskey","abv":40,"proof":80,"numericScope":"abv-and-proof","type":"state control authority specific product reference","url":"https://www.abc.virginia.gov/products/bourbon/four-roses-bourbon?productSize=1","title":"Virginia ABC Four Roses standard 80-proof product","supports":"The named Virginia ABC listing identifies Four Roses Bourbon with the historical Yellow Label image and explicitly states 40% ABV and 80 proof. Not the separate 100-proof version or a verified venue bottle.","accessed":"2026-12-28"}),
 "few-straight-bourbon":Object.freeze({"name":"FEW Straight Bourbon","family":"Whiskey","abv":46.5,"proof":93,"numericScope":"abv-only","type":"dated independent judged sample strength reference","url":"https://www.tastings.com/Spirits-Review/FEW-Straight-Bourbon-Whiskey-USA-93-Proof-08-02-2025.aspx","title":"BTI FEW Straight Bourbon, July 16, 2025 sample","supports":"The judged standard Straight Bourbon sample tasted July 16, 2025 explicitly states 46.5% alcohol. Proof remains the recorded reference; not a Bottled-in-Bond, coffee-infused, rye or historical batch claim. Not a verified venue bottle.","accessed":"2026-12-28"}),
 "high-west-bourye":Object.freeze({"name":"High West Bourye","family":"Whiskey","abv":46,"proof":92,"numericScope":"abv-only","type":"producer limited-release strength reference","url":"https://highwest.com/pages/limited-releases","title":"High West named Bourye limited-release product section","supports":"The current producer Bourye section identifies the bourbon/rye blend and 46% ABV. Proof remains the recorded reference. The page does not identify the venue release, bottle or serving; not a verified venue bottle.","accessed":"2026-12-28"}),
 "michters-us1-single-barrel-straight-rye":Object.freeze({"name":"Michter's US*1 Single Barrel Straight Rye","family":"Whiskey","abv":42.4,"proof":84.8,"numericScope":"abv-and-proof","type":"producer product-strength reference","url":"https://michters.com/us1-kentucky-straight-rye/","title":"Michter’s US1 Kentucky Straight Rye bottling specification","supports":"Producer names the standard US1 single-barrel Kentucky Straight Rye and explicitly states 84.8 proof (42.4% ABV). Not the separate barrel-strength or finished rye; no venue barrel or tasting verification.","accessed":"2026-12-28"}),
 "sazerac-18-year-rye":Object.freeze({"name":"Sazerac 18 Year Rye","family":"Whiskey","abv":45,"proof":90,"numericScope":"proof-only","type":"producer dated release specification","url":"https://cms.buffalotracedistillery.com/wp-content/uploads/2026/10/Saz18-2025.pdf#page=2","title":"Buffalo Trace Fall 2025 Sazerac 18 Year release specification, p.2","supports":"The release documentation identifies Fall 2025 Sazerac 18 Year Kentucky Straight Rye and specifies 90 proof for that release (not the distillation or barrel entry proof). ABV remains the recorded reference; not a verified venue release or bottle.","accessed":"2026-12-28"}),
 "four-roses-single-barrel":Object.freeze({"name":"Four Roses Single Barrel","family":"Whiskey","abv":50,"proof":100,"numericScope":"proof-only","type":"producer expression-specific strength reference","url":"https://www.fourrosesbourbon.com/bourbon/single-barrel","title":"Four Roses standard Single Barrel OBSV product page","supports":"The standard OBSV Single Barrel producer page explicitly states 100 proof. ABV remains the recorded reference. The source does not establish private-barrel or other recipe identity; not a verified venue bottle or barrel.","accessed":"2026-12-28"}),
 "heaven-hill-heritage-collection-20-year-bourbon":Object.freeze({"name":"Heaven Hill Heritage Collection 20 Year Corn Whiskey","family":"Whiskey","abv":57.5,"proof":115,"numericScope":"proof-only","type":"producer dated release announcement","url":"https://blog.heavenhilldistillery.com/detail.php?post_name=heaven-hill-heritage-collections-latest-release","title":"Heaven Hill 2023 20-year straight corn whiskey release","supports":"The producer announcement specifies 115 proof for the 2023 20-year Kentucky Straight Corn Whiskey made from October 2002 barrels. ABV remains the recorded reference. Not bourbon or a different Heritage Collection release; not a verified venue bottle.","accessed":"2026-12-28"}),
 "old-fitzgerald-bottled-in-bond-19-year":Object.freeze({"name":"Old Fitzgerald Bottled-in-Bond 19 Year","family":"Whiskey","abv":50,"proof":100,"numericScope":"abv-and-proof","type":"producer dated release announcement","url":"https://blog.heavenhilldistillery.com/detail.php?post_name=old-fitzgerald-bottled-in-bond-decanter-series-fall-2022-release","title":"Heaven Hill Old Fitzgerald Fall 2022 19-year release","supports":"The producer identifies the Fall 2022 19-year edition and states the bottled-in-bond strength as 100 proof / 50% ABV. This is the specific release, not a verified venue bottle or another decanter edition.","accessed":"2026-12-28"}),
 "widow-jane-decadence":Object.freeze({"name":"Widow Jane Decadence","family":"Whiskey","abv":45.5,"proof":91,"numericScope":"abv-and-proof","type":"producer dated release announcement","url":"https://heavenhill.com/news-and-notes/with-decadence-bourbon-widow-jane-celebrates-the-most-indulgent-time-of-the-year/","title":"Heaven Hill / Widow Jane September 17, 2025 Decadence release","supports":"The company’s September 17, 2025 announcement identifies the maple-cask finished Decadence annual release and explicitly states 45.5% ABV / 91 proof. Not the earlier reviewed batch, a verified venue bottle or a different Widow Jane expression.","accessed":"2026-12-28"}),
 'buffalo-trace-bourbon':Object.freeze({name:'Buffalo Trace Bourbon',family:'Whiskey',abv:45,proof:90,url:'https://www.buffalotracedistillery.com/our-brands/bourbon/buffalo-trace-bourbon/',title:'Buffalo Trace flagship bourbon product page',supports:'Producer profile lists 90 proof (45% ABV) for the standard flagship bourbon.'}),
 'makers-mark':Object.freeze({name:"Maker's Mark",family:'Whiskey',abv:45,proof:90,url:'https://www.makersmark.com/en-us/bourbons/makers-mark',title:"Maker’s Mark standard Kentucky straight bourbon",supports:'U.S. product profile identifies 90 proof; product footer specifies 45% ABV.'}),
 'titos-handmade-vodka':Object.freeze({name:"Tito's Handmade Vodka",family:'Spirit',abv:40,proof:80,url:'https://www.titosvodka.com/contact-faqs',title:"Tito’s official product FAQ",supports:'Product FAQ specifies 40% ABV and 80 proof for Tito’s Handmade Vodka.'}),
 'old-forester-1910-old-fine-whisky':Object.freeze({name:'Old Forester 1910 Old Fine Whisky',family:'Whiskey',abv:46.5,proof:93,url:'https://www.oldforester.com/products/old-forester-1910-old-fine-whisky/',title:'Old Forester 1910 producer product page',supports:'Final bottled expression is listed at 93 proof; second-barrel entry is a separate production measurement, not bottled strength.'}),
 'old-forester-1897-bottled-in-bond':Object.freeze({name:'Old Forester 1897 Bottled in Bond',family:'Whiskey',abv:50,proof:100,url:'https://www.oldforester.com/products/old-forester-1897-bottled-in-bond-whisky/',title:'Old Forester 1897 producer product page',supports:'Producer identifies this Bottled in Bond expression and specifies 100 proof at bottling.'}),
 'jack-daniels-old-no-7-tennessee-whiskey':Object.freeze({name:"Jack Daniel's Old No. 7 Tennessee Whiskey",family:'Whiskey',abv:40,proof:80,url:'https://pressroom.jackdaniels.com/wp-content/uploads/2015/01/Old-No.7-Fact-Sheet.pdf#page=1',title:'Jack Daniel’s Old No. 7 U.S. producer fact sheet',supports:'The dated producer fact sheet lists standard Black Label at 80 proof; U.S. press room separately retains the same reference.'}),
 'jack-daniels-single-barrel-select':Object.freeze({name:"Jack Daniel's Single Barrel Select",family:'Whiskey',abv:47,proof:94,url:'https://pressroom.jackdaniels.com/products/',title:'Jack Daniel’s producer press room · Single Barrel',supports:'The standard Single Barrel whiskey entry lists 94 proof, independently of Single Barrel Rye or the separate variable Barrel Proof whiskey.'}),
 'grey-goose-vodka':Object.freeze({name:'Grey Goose Vodka',family:'Spirit',abv:40,proof:80,url:'https://www.greygoose.com/faqs/what-is-the-alcohol-content-of-grey-goose-vodka.html',title:'Grey Goose producer FAQ · original vodka',supports:'The product FAQ states 40% ABV and 80 proof for original Grey Goose Vodka.'}),
 'planteray-3-stars':Object.freeze({name:'Planteray 3 Stars',family:'Spirit',abv:41.2,proof:82.4,url:'https://www.pacificedgesales.com/wp-content/uploads/formidable/6/Planteray_Rum_3stars_product_sheet_750ml_US_tbv-1.pdf#page=1',title:'Planteray Three Stars U.S. 750 mL technical sheet',type:'distributor technical product sheet',numericScope:'abv-only',supports:'Page 1 lists 41.2% ABV only; the displayed proof is the unchanged catalog reference, not a separate proof measurement.'}),
 'planteray-original-dark':Object.freeze({name:'Planteray Original Dark',family:'Spirit',abv:40,proof:80,url:'https://www.pacificedgesales.com/wp-content/uploads/formidable/6/Planteray_Rum_OriginalDark_product_sheet_750ml_US.pdf#page=1',title:'Planteray Original Dark U.S. 750 mL technical sheet',type:'distributor technical product sheet',numericScope:'abv-only',supports:'Page 1 lists 40% ABV only; the displayed proof is the unchanged catalog reference, not a separate proof measurement.'}),
 'planteray-stiggins-fancy-pineapple':Object.freeze({name:'Planteray Stiggins’ Fancy Pineapple',family:'Spirit',abv:40,proof:80,url:'https://www.pacificedgesales.com/wp-content/uploads/formidable/6/Planteray_Rum_Stiggins_product_sheet_750ml_US.pdf#page=1',title:'Planteray Stiggins’ Fancy Pineapple U.S. 750 mL technical sheet',type:'distributor technical product sheet',numericScope:'abv-only',supports:'Page 1 lists 40% ABV only; the displayed proof is the unchanged catalog reference, not a separate proof measurement.'}),
 'aperol':Object.freeze({name:'Aperol',family:'Spirit',abv:11,proof:22,numericScope:'abv-only',url:'https://www.aperol.com/en-us/faq/about-aperol/',title:'Aperol U.S. product FAQ',supports:'U.S. product FAQ specifies 11% ABV only for Aperol itself, not the mixed Aperol Spritz; proof is the unchanged catalog reference.'}),
 'stgermain-elderflower-liqueur':Object.freeze({name:'St‑Germain Elderflower Liqueur',family:'Spirit',abv:20,proof:40,numericScope:'abv-and-proof',url:'https://www.stgermainliqueur.com/us/en/faq/',title:'St‑Germain U.S. product FAQ',supports:'The U.S. FAQ directly specifies elderflower liqueur at 20% ABV and 40 proof.'}),
 'licor-43-original':Object.freeze({name:'Licor 43 Original',family:'Spirit',abv:31,proof:62,numericScope:'abv-only',url:'https://licor43.com/faqs/',title:'Licor 43 Original producer FAQ',supports:'The Original product FAQ specifies 31% ABV only, not Horchata or Chocolate; proof is the unchanged catalog reference.'}),
 'green-chartreuse':Object.freeze({name:'Green Chartreuse',family:'Spirit',abv:55,proof:110,numericScope:'abv-only',url:'https://www.chartreuse.fr/en/produit/green-chartreuse/',title:'Chartreuse Diffusion · Green Chartreuse',supports:'The traditional Green product page lists 55% ABV only; proof is the unchanged catalog reference.'}),
 'yellow-chartreuse':Object.freeze({name:'Yellow Chartreuse',family:'Spirit',abv:43,proof:86,numericScope:'abv-only',url:'https://www.chartreuse.fr/en/produit/yellow-chartreuse/',title:'Chartreuse Diffusion · Yellow Chartreuse',supports:'The traditional Yellow product page lists 43% ABV only, separate from Green and special cuvées; proof is the unchanged catalog reference.'}),
 'amaro-nonino-quintessentia':Object.freeze({name:'Amaro Nonino Quintessentia',family:'Spirit',abv:35,proof:70,numericScope:'abv-only',url:'https://www.grappanonino.it/en/amaro-and-liqueurs/amaro-nonino-quintessentia/',title:'Nonino standard Amaro Quintessentia product page',supports:'Alcohol Content field lists 35% ABV only for the standard named expression, not the separately marketed Riserva; proof is the unchanged catalog reference.'}),
 "casamigos-blanco":Object.freeze({"name":"Casamigos Blanco","family":"Spirit","abv":40,"proof":80,"numericScope":"abv-only","url":"https://www.casamigos.com/en-us/our-tequilas/blanco","title":"Casamigos Blanco U.S. product page","supports":"U.S. 750 mL unaged Blanco page specifies 40% ABV only; proof is the unchanged catalog reference."}),
 "casamigos-reposado":Object.freeze({"name":"Casamigos Reposado","family":"Spirit","abv":40,"proof":80,"numericScope":"abv-only","url":"https://www.casamigos.com/en-us/our-tequilas/reposado","title":"Casamigos Reposado U.S. product page","supports":"U.S. 750 mL Reposado page specifies 40% ABV only; proof is the unchanged catalog reference."}),
 "casamigos-anejo":Object.freeze({"name":"Casamigos Añejo","family":"Spirit","abv":40,"proof":80,"numericScope":"abv-only","url":"https://www.casamigos.com/en-us/our-tequilas/anejo","title":"Casamigos Añejo U.S. product page","supports":"U.S. 750 mL Añejo page specifies 40% ABV only; proof is the unchanged catalog reference."}),
 "don-julio-blanco":Object.freeze({"name":"Don Julio Blanco","family":"Spirit","abv":40,"proof":80,"numericScope":"abv-only","url":"https://www.donjulio.com/our-tequilas/don-julio-blanco-tequila","title":"Don Julio Blanco 40% product page","supports":"Retrieved specific Blanco product page specifies 40% ABV only; proof is the unchanged catalog reference. Not a claim for every market."}),
 "don-julio-reposado":Object.freeze({"name":"Don Julio Reposado","family":"Spirit","abv":40,"proof":80,"numericScope":"abv-only","url":"https://www.donjulio.com/our-tequilas/don-julio-reposado-tequila","title":"Don Julio Reposado 40% product page","supports":"Retrieved specific Reposado product page specifies 40% ABV only; proof is the unchanged catalog reference. Not a claim for every market."}),
 "don-julio-70-cristalino":Object.freeze({"name":"Don Julio 70 Cristalino","family":"Spirit","abv":40,"proof":80,"numericScope":"abv-only","url":"https://www.donjulio.com/our-tequilas/don-julio-70-cristalino-tequila","title":"Don Julio 70 Cristalino 40% product page","supports":"This specific product page lists 40% ABV only; the separate international English page lists 38–40%, so do not generalize across markets. Proof is the unchanged catalog reference."}),
 "don-julio-1942":Object.freeze({"name":"Don Julio 1942","family":"Spirit","abv":40,"proof":80,"numericScope":"abv-only","url":"https://www.donjulio.com/our-tequilas/don-julio-1942-tequila","title":"Don Julio 1942 40% product page","supports":"Retrieved specific 1942 product page specifies 40% ABV only; proof is the unchanged catalog reference. Not a claim for every market."}),
 "patron-silver":Object.freeze({"name":"PATRÓN Silver","family":"Spirit","abv":40,"proof":80,"numericScope":"abv-only","url":"https://www.patrontequila.com/products/patron-silver.html","title":"PATRÓN Silver standard product detail","supports":"Exact standard Silver product card lists 40% ABV only, not the separately listed high-proof PATRÓN 100 or Ahumado. Proof is the unchanged catalog reference."}),
 "patron-extra-anejo":Object.freeze({"name":"PATRÓN Extra Añejo","family":"Spirit","abv":40,"proof":80,"numericScope":"abv-only","url":"https://www.patrontequila.com/products/patron-extra-anejo.html","title":"PATRÓN Extra Añejo standard product detail","supports":"Exact standard Extra Añejo product card lists 40% ABV only, separate from other special aged or high-proof releases. Proof is the unchanged catalog reference."}),
 "espolon-blanco":Object.freeze({"name":"Espolòn Blanco","family":"Spirit","abv":40,"proof":80,"numericScope":"abv-and-proof","url":"https://www.espolontequila.com/en-us/our-tequilas/tequila-blanco/","title":"Espolòn Blanco U.S. producer product page","supports":"The U.S. Blanco product page carries the U.S. Espolòn tequila strength footer, 40% ABV and 80 proof. Scoped to this named standard expression."}),
 "funky-buddha-floridian":Object.freeze({"name":"Funky Buddha Floridian","family":"Beer","abv":5.2,"numericScope":"abv-only","url":"https://funkybuddha.com/beer/floridian/","title":"Funky Buddha classic Floridian producer page","supports":"The named year-round Floridian wheat ale has a 5.2% ABV field; not a flavored or tropical variant.","type":"producer product-strength reference"}),
 "funky-buddha-hop-gun":Object.freeze({"name":"Funky Buddha Hop Gun","family":"Beer","abv":7,"numericScope":"abv-only","url":"https://funkybuddha.com/beer/hop-gun-ipa/","title":"Funky Buddha Hop Gun IPA producer page","supports":"The named year-round Hop Gun IPA has a 7% ABV field.","type":"producer product-strength reference"}),
 "abita-andygator":Object.freeze({"name":"Abita AndyGator","family":"Beer","abv":8,"numericScope":"abv-only","url":"https://abita.com/brew/andygator/","title":"Abita AndyGator producer page","supports":"The named AndyGator Helles Doppelbock has a stated 8% ABV, distinct from the other Gator products.","type":"producer product-strength reference"}),
 "la-fin-du-monde":Object.freeze({"name":"La Fin du Monde","family":"Beer","abv":9,"numericScope":"abv-only","url":"https://www.unibroue.com/en-ca/beers/classics/la-fin-du-monde","title":"Unibroue La Fin du Monde Canadian product page","supports":"The classic La Fin du Monde tripel is specified at 9% alc./vol. on the Canadian producer page.","type":"producer product-strength reference"}),
 "michelob-ultra":Object.freeze({"name":"Michelob ULTRA","family":"Beer","abv":4.2,"numericScope":"abv-only","url":"https://www.abdraught.com/assets/pdf/BEER_BRAND_PROFILES_4-16-2024_003.pdf#page=3","title":"Anheuser-Busch dated draught product sheet · Michelob ULTRA","supports":"The named Michelob ULTRA Superior Light Beer product information section specifies 4.2% ABV; not neighboring brands or other variants.","type":"producer technical product-strength reference"}),
 "eagle-rare-10-year":Object.freeze({"name":"Eagle Rare 10 Year","family":"Whiskey","abv":45,"proof":90,"numericScope":"abv-and-proof","url":"https://www.buffalotracedistillery.com/our-brands/eagle-rare/eagle-rare-10/","title":"Eagle Rare Aged 10 Years producer profile","supports":"The explicitly named product reference specifies 45% ABV and 90 proof; not evidence for another release or venue bottle."}),
 "wl-weller-antique-107":Object.freeze({"name":"W.L. Weller Antique 107","family":"Whiskey","abv":53.5,"proof":107,"numericScope":"abv-and-proof","url":"https://www.buffalotracedistillery.com/our-brands/w-l-weller/w-l-weller-antique-107/","title":"W.L. Weller Antique 107 producer profile","supports":"The explicitly named product reference specifies 53.5% ABV and 107 proof; not evidence for another release or venue bottle."}),
 "wl-weller-special-reserve":Object.freeze({"name":"W.L. Weller Special Reserve","family":"Whiskey","abv":45,"proof":90,"numericScope":"abv-and-proof","url":"https://www.buffalotracedistillery.com/our-brands/w-l-weller/w-l-weller-special-reserve/","title":"W.L. Weller Special Reserve producer profile","supports":"The explicitly named product reference specifies 45% ABV and 90 proof; not evidence for another release or venue bottle."}),
 "colonel-eh-taylor-jr-small-batch":Object.freeze({"name":"Colonel E.H. Taylor, Jr. Small Batch","family":"Whiskey","abv":50,"proof":100,"numericScope":"abv-and-proof","url":"https://www.buffalotracedistillery.com/our-brands/e-h-taylor-jr/e-h-taylor-jr-small-batch/","title":"E.H. Taylor, Jr. Small Batch producer profile","supports":"The explicitly named product reference specifies 50% ABV and 100 proof; not evidence for another release or venue bottle."}),
 "colonel-eh-taylor-jr-single-barrel":Object.freeze({"name":"Colonel E.H. Taylor, Jr. Single Barrel","family":"Whiskey","abv":50,"proof":100,"numericScope":"abv-and-proof","url":"https://www.buffalotracedistillery.com/our-brands/e-h-taylor-jr/e-h-taylor-jr-single-barrel/","title":"E.H. Taylor, Jr. Single Barrel producer profile","supports":"The explicitly named product reference specifies 50% ABV and 100 proof; not evidence for another release or venue bottle."}),
 "old-charter-oak-chinkapin-oak":Object.freeze({"name":"Old Charter Oak Chinkapin Oak","family":"Whiskey","abv":46.5,"proof":93,"numericScope":"abv-and-proof","url":"https://www.buffalotracedistillery.com/our-brands/old-charter-oak/old-charter-chinkapin-oak/","title":"Old Charter Chinkapin Oak producer profile","supports":"The explicitly named product reference specifies 46.5% ABV and 93 proof; not evidence for another release or venue bottle."}),
 "blantons-gold-edition":Object.freeze({"name":"Blanton's Gold Edition","family":"Whiskey","abv":51.5,"proof":103,"numericScope":"abv-and-proof","url":"https://www.buffalotracedistillery.com/our-brands/blantons-single-barrel/blantons-gold-edition/","title":"Blanton’s Gold Edition producer profile","supports":"The explicitly named product reference specifies 51.5% ABV and 103 proof; not evidence for another release or venue bottle."}),
 "wheatley-vodka":Object.freeze({"name":"Wheatley Vodka","family":"Spirit","abv":41,"proof":82,"numericScope":"abv-and-proof","url":"https://www.wheatleyvodka.com/","title":"Wheatley American Vodka producer FAQ and footer","supports":"The explicitly named product reference specifies 41% ABV and 82 proof; not evidence for another release or venue bottle."}),
 "bernheim-original-wheat-whiskey":Object.freeze({"name":"Bernheim Original Wheat Whiskey","family":"Whiskey","abv":45,"proof":90,"numericScope":"proof-only","url":"https://heavenhilldistillery.com/bernheim-straight-wheat-whiskey.php","title":"Bernheim Original seven-year producer page","supports":"The named product page explicitly states 90 proof only in the named product field; ABV is the unchanged recorded catalog reference."}),
 "mellow-corn":Object.freeze({"name":"Mellow Corn","family":"Whiskey","abv":50,"proof":100,"numericScope":"proof-only","url":"https://heavenhilldistillery.com/mellow-corn.php","title":"Mellow Corn producer page","supports":"The named product page explicitly states 100 proof only in the named product field; ABV is the unchanged recorded catalog reference."}),
 "heaven-hill-bottled-in-bond-7-year":Object.freeze({"name":"Heaven Hill Bottled-in-Bond 7 Year","family":"Whiskey","abv":50,"proof":100,"numericScope":"proof-only","url":"https://heavenhilldistillery.com/hh-bottled-in-bond.php","title":"Heaven Hill seven-year Bottled-in-Bond producer page","supports":"The named product page explicitly states 100 proof only in the named product field; ABV is the unchanged recorded catalog reference."}),
 "elijah-craig-small-batch":Object.freeze({"name":"Elijah Craig Small Batch","family":"Whiskey","abv":47,"proof":94,"numericScope":"proof-only","url":"https://elijahcraig.com/small-batch","title":"Elijah Craig named Small Batch producer proof field","supports":"The named product page explicitly states 94 proof only in the named product field; ABV is the unchanged recorded catalog reference."}),
 "elijah-craig-toasted-barrel":Object.freeze({"name":"Elijah Craig Toasted Barrel","family":"Whiskey","abv":47,"proof":94,"numericScope":"proof-only","url":"https://elijahcraig.com/toasted-barrel","title":"Elijah Craig named Toasted Barrel producer proof field","supports":"The named product page explicitly states 94 proof only in the named product field; ABV is the unchanged recorded catalog reference."}),
 "evan-williams-1783-small-batch":Object.freeze({"name":"Evan Williams 1783 Small Batch","family":"Whiskey","abv":45,"proof":90,"numericScope":"proof-only","url":"https://evanwilliams.com/ew_bourbon?cta=ew-1783","title":"Evan Williams 1783 named producer proof field","supports":"The named product page explicitly states 90 proof only in the named product field; ABV is the unchanged recorded catalog reference."}),
 "evan-williams-bottled-in-bond-100-proof":Object.freeze({"name":"Evan Williams Bottled-in-Bond 100 Proof","family":"Whiskey","abv":50,"proof":100,"numericScope":"proof-only","url":"https://www.evanwilliams.com/family-of-bourbons?bottle=bottledinbond","title":"Evan Williams white-label Bottled-in-Bond producer section","supports":"The named product page explicitly states 100 proof only in the named product field; ABV is the unchanged recorded catalog reference."}),
 "evan-williams-black-label":Object.freeze({"name":"Evan Williams Black Label","family":"Whiskey","abv":43,"proof":86,"numericScope":"abv-and-proof","url":"https://evanwilliams.com/ew-blacklabel?page=black-label","title":"Evan Williams standard Black Label product page","supports":"The named product page explicitly states 86 proof and the matching Black Label footer states 43% ABV."}),
 "nikka-coffey-grain-whisky":Object.freeze({"name":"Nikka Coffey Grain Whisky","family":"Whiskey","abv":45,"proof":90,"numericScope":"abv-only","url":"https://www.nikka.com/en/brands/coffey-grain-malt/","title":"Nikka Coffey Grain named producer field","supports":"The separately named Coffey Grain field states 45% ABV for 700 mL and U.S. 750 mL; proof remains the recorded catalog reference."}),
 "nikka-yoichi-single-malt":Object.freeze({"name":"Nikka Yoichi Single Malt","family":"Whiskey","abv":45,"proof":90,"numericScope":"abv-only","url":"https://www.nikka.com/en/brands/yoichi_miyagikyo/products/","title":"Nikka standard Yoichi Single Malt named product field","supports":"The standard no-age-statement Yoichi Single Malt field explicitly states 45% ABV, not the separately listed 10-year expression; proof remains the recorded catalog reference."}),
 "nikka-miyagikyo-single-malt":Object.freeze({"name":"Nikka Miyagikyo Single Malt","family":"Whiskey","abv":45,"proof":90,"numericScope":"abv-only","url":"https://www.nikka.com/en/brands/yoichi_miyagikyo/products/","title":"Nikka standard Miyagikyo Single Malt named product field","supports":"The standard Miyagikyo Single Malt field explicitly states 45% ABV, not the separately listed 10-year expression; proof remains the recorded catalog reference."}),
 "nikka-taketsuru-pure-malt":Object.freeze({"name":"Nikka Taketsuru Pure Malt","family":"Whiskey","abv":43,"proof":86,"numericScope":"abv-only","url":"https://www.nikka.com/en/story/awards/wwa/2023/","title":"Nikka 2023 Taketsuru Pure Malt award profile","supports":"The named standard Taketsuru Pure Malt 2023 producer award reference specifies 43% alcohol for 700 mL and U.S. 750 mL; proof remains the recorded catalog reference."}),
 "hakushu-12-year":Object.freeze({"name":"Hakushu 12 Year","family":"Whiskey","abv":43,"proof":86,"numericScope":"abv-only","url":"https://www.suntory.co.jp/whisky/hakushu//lineup/?ke=hd","title":"Suntory Japan Hakushu 12 Years Old named lineup field","supports":"The distinct Hakushu 12 Years Old Japan-market 700 mL field lists 43% alcohol; not the non-age, 18-year or 25-year product field; proof remains the recorded catalog reference."}),
 "hibiki-21-year":Object.freeze({"name":"Hibiki 21 Year","family":"Whiskey","abv":43,"proof":86,"numericScope":"abv-only","url":"https://house.suntory.com/hibiki-whisky/hibiki-21-years-old","title":"House of Suntory Hibiki 21 Years Old product page","supports":"The named Hibiki 21 product reference lists 43% ABV for 70 cl; proof remains the recorded catalog reference."}),
 "suntory-toki":Object.freeze({"name":"Suntory Toki","family":"Whiskey","abv":43,"proof":86,"numericScope":"abv-only","url":"https://www.suntoryglobalspirits.com/news/house-suntory-whisky-announces-introduction-suntory-whisky-toki","title":"Suntory global spirits 2016 U.S. Toki release","supports":"The June 2016 U.S. launch reference specifies standard Suntory Whisky Toki 43% ABV for 750 mL; proof remains the recorded catalog reference; no statement about Toki Black."}),
 "jameson-black-barrel":Object.freeze({"name":"Jameson Black Barrel","family":"Whiskey","abv":40,"proof":80,"numericScope":"abv-only","url":"https://www.jamesonwhiskey.com/uk-ua/nutritional-information/","title":"Jameson regional product-information table, Black Barrel row","supports":"The regional /uk-ua table separately names standard Jameson Black Barrel at 40% ABV; not cask strength. Proof remains the recorded catalog reference."}),
 "jameson-caskmates-ipa-edition":Object.freeze({"name":"Jameson Caskmates IPA Edition","family":"Whiskey","abv":40,"proof":80,"numericScope":"abv-only","url":"https://www.jamesonwhiskey.com/uk-ua/nutritional-information/","title":"Jameson regional product-information table, Caskmates IPA row","supports":"The regional /uk-ua table separately names Jameson Caskmates IPA Edition at 40% ABV; not Stout or any beer. Proof remains the recorded catalog reference."}),
 "jameson-caskmates-stout-edition":Object.freeze({"name":"Jameson Caskmates Stout Edition","family":"Whiskey","abv":40,"proof":80,"numericScope":"abv-only","url":"https://www.jamesonwhiskey.com/uk-ua/nutritional-information/","title":"Jameson regional product-information table, Caskmates Stout row","supports":"The regional /uk-ua table separately names Jameson Caskmates Stout Edition at 40% ABV; not IPA or any beer. Proof remains the recorded catalog reference."}),
 "redbreast-12-year":Object.freeze({"name":"Redbreast 12 Year","family":"Whiskey","abv":40,"proof":80,"numericScope":"abv-and-proof","url":"https://www.redbreastwhiskey.com/en-us/whiskey-collections/redbreast-12-year-old/","title":"Redbreast U.S. standard 12 Year Old product page","supports":"The named U.S. standard 12 Year Old states both 40% ABV and 80 proof; not the separate cask-strength release."}),
 "redbreast-15-year":Object.freeze({"name":"Redbreast 15 Year","family":"Whiskey","abv":46,"proof":92,"numericScope":"abv-and-proof","url":"https://www.redbreastwhiskey.com/en-us/whiskey-collections/redbreast-15-year-old/","title":"Redbreast U.S. 15 Year Old product page","supports":"The named U.S. 15 Year Old states both 46% ABV and 92 proof."}),
 "green-spot":Object.freeze({"name":"Green Spot","family":"Whiskey","abv":40,"proof":80,"numericScope":"abv-only","url":"https://www.pernod-ricard.com/sites/default/files/2026-01/PRA_Produktbroschuere-2025_205x290_DNA9068_v11.pdf#page=14","title":"Pernod Ricard Austria 2025 product brochure, Green Spot field (printed p. 27)","supports":"The 2025 Pernod Ricard Austria brochure specifies standard Green Spot 40% ABV for 70 cL, not Yellow Spot or wine-cask editions. Proof remains the recorded catalog reference."}),
 "st-george-terroir-gin":Object.freeze({"name":"St. George Terroir Gin","family":"Spirit","abv":45,"proof":90,"numericScope":"abv-only","url":"https://stgeorgespirits.com/uploads/tradeSupport/SGS-Family-Sell-Sheet-2026.pdf#page=4","title":"St. George 2026 family sell sheet, named Terroir section","supports":"The 2026 Terroir section explicitly states 45% ABV for 750/200 mL; proof remains the recorded catalog reference."}),
 "st-george-botanivore":Object.freeze({"name":"St. George Botanivore","family":"Spirit","abv":45,"proof":90,"numericScope":"abv-only","url":"https://stgeorgespirits.com/uploads/tradeSupport/SGS-Family-Sell-Sheet-2026.pdf#page=4","title":"St. George 2026 family sell sheet, named Botanivore section","supports":"The 2026 Botanivore section explicitly states 45% ABV for 750/200 mL; proof remains the recorded catalog reference."}),
 "the-botanist-islay-dry-gin":Object.freeze({"name":"The Botanist Islay Dry Gin","family":"Spirit","abv":46,"proof":92,"numericScope":"abv-and-proof","url":"https://www.thebotanist.com/en-us/products/the-botanist-islay-dry-gin-750ml","title":"The Botanist U.S. standard Islay Dry Gin 750 mL product page","supports":"The named standard U.S. 750 mL Islay Dry Gin product FAQ states 46% ABV and 92 proof, not the separate Distiller Strength expression."}),
 "aviation-american-gin":Object.freeze({"name":"Aviation American Gin","family":"Spirit","abv":42,"proof":84,"numericScope":"abv-and-proof","url":"https://www.aviationgin.com/","title":"Aviation American Gin, final bottling step and product footer","supports":"The named standard gin final bottling step states 84 proof and the product footer 42% ABV; the 142-proof heart cut is an intermediate distillation value."}),
 "sipsmith-london-dry-gin":Object.freeze({"name":"Sipsmith London Dry Gin","family":"Spirit","abv":41.6,"proof":83.2,"numericScope":"abv-only","url":"https://sipsmith.com/us/product/london-dry-gin/","title":"Sipsmith U.S. standard London Dry Gin 750 mL product information","supports":"The named U.S. standard 750 mL London Dry Gin states 41.6% ABV; proof remains the recorded catalog reference."}),
 "monkey-47-schwarzwald-dry-gin":Object.freeze({"name":"Monkey 47 Schwarzwald Dry Gin","family":"Spirit","abv":47,"proof":94,"numericScope":"abv-only","url":"https://monkey47.com/nutritional-information","title":"Monkey 47 named Schwarzwald Dry Gin regional product table","supports":"The combined table explicitly includes standard Schwarzwald Dry Gin at 47% ABV; the separate Sloe Gin entry is not this expression. Proof remains the recorded catalog reference."}),
 "gray-whale-gin":Object.freeze({"name":"Gray Whale Gin","family":"Spirit","abv":43,"proof":86,"numericScope":"abv-and-proof","url":"https://graywhalespirits.com/pages/gin","title":"Gray Whale Gin named product and FAQ","supports":"The named gin heading and FAQ specify 43% ABV and 86 proof."}),
 "appleton-estate-12-year-old-rare-casks":Object.freeze({"name":"Appleton Estate 12 Year Old Rare Casks","family":"Spirit","abv":43,"proof":86,"numericScope":"abv-only","url":"https://www.appletonestate.com/en-us/rums/12-year-old/","title":"Appleton Estate U.S. 12 Year Old Rare Casks product details","supports":"The named U.S. 12-Year-Old Rare Casks product field lists 43% ABV, not another age; proof remains the recorded catalog reference."}),
 "captain-morgan-original-spiced-rum":Object.freeze({"name":"Captain Morgan Original Spiced Rum","family":"Spirit","abv":35,"proof":70,"numericScope":"abv-only","url":"https://www.captainmorgan.com/en-us/products/captain-morgan-original-spiced-rum","title":"Captain Morgan U.S. Original Spiced Rum product page","supports":"The named U.S. Original Spiced Rum declaration lists 35% ABV, not the nearby 100 Proof recipe ingredient or other expressions. Proof remains the recorded catalog reference."}),
 "diplomatico-reserva-exclusiva":Object.freeze({"name":"Diplomático Reserva Exclusiva","family":"Spirit","abv":40,"proof":80,"numericScope":"abv-only","url":"https://www.rondiplomatico.com/product/reserva-exclusiva/","title":"Diplomático named Reserva Exclusiva product page","supports":"The named Reserva Exclusiva product states 40% alcohol by volume; proof remains the recorded catalog reference."}),
 "goslings-black-seal-rum":Object.freeze({"name":"Goslings Black Seal Rum","family":"Spirit","abv":40,"proof":80,"numericScope":"abv-and-proof","url":"https://goslings.com/wp-content/uploads/2023/07/Black-Seal-Rum_v2.webp","title":"Goslings official named Black Seal bottle photograph","supports":"The named Black Seal 750 mL label pictured by the producer shows 40% ABV and 80 proof; not the separate 151-proof expression."}),
 "wray-nephew-white-overproof-rum":Object.freeze({"name":"Wray & Nephew White Overproof Rum","family":"Spirit","abv":63,"proof":126,"numericScope":"abv-only","url":"https://www.camparigroup.info/usa/wray-nephew/white-overproof-rum/","title":"Campari U.S. Wray & Nephew White Overproof product declaration","supports":"The named U.S. White Overproof Rum declaration states 63% ABV; proof remains the recorded catalog reference."}),
 "santa-teresa-1796":Object.freeze({"name":"Santa Teresa 1796","family":"Spirit","abv":40,"proof":80,"numericScope":"abv-only","url":"https://www.santateresarum.com/faq/","title":"Santa Teresa 1796 named product FAQ","supports":"The 1796-specific drinking experience FAQ explicitly states 40% ABV, not merely the denomination minimum. Proof remains the recorded catalog reference."}),
 "the-real-mccoy-5-year-aged-rum":Object.freeze({"name":"The Real McCoy 5 Year Aged Rum","family":"Spirit","abv":40,"proof":80,"numericScope":"proof-only","url":"https://therealmccoyrum.com/products/5-year-aged-premium-rum","title":"The Real McCoy named 5 Year Aged Premium Rum product information","supports":"The named 5 Year product serving-facts heading explicitly identifies 80 proof; ABV remains the recorded catalog reference."}),
 "belvedere-organic-vodka":Object.freeze({"name":"Belvedere Organic Vodka","family":"Spirit","abv":40,"proof":80,"numericScope":"abv-only","url":"https://www.belvederevodka.com/en-us/nutrition-information","title":"Belvedere U.S. named Organic Vodka product table","supports":"The separate Belvedere Organic Vodka heading states 40% ABV, not other Belvedere expressions. Proof remains the recorded catalog reference."}),
 "ketel-one-vodka":Object.freeze({"name":"Ketel One Vodka","family":"Spirit","abv":40,"proof":80,"numericScope":"abv-only","url":"https://www.ketelone.com/vodkas/ketel-one-vodka","title":"Ketel One U.S. standard vodka product declaration","supports":"The U.S. standard named Ketel One Vodka product declaration states 40% ABV, not flavored vodka or Botanical. Proof remains the recorded catalog reference."}),
 "skyy-vodka":Object.freeze({"name":"SKYY Vodka","family":"Spirit","abv":40,"proof":80,"numericScope":"abv-only","url":"https://www.camparigroup.info/usa/skyy-vodka/skyy-vodka-3/","title":"Campari U.S. named SKYY VODKA declaration","supports":"The U.S. named standard SKYY VODKA product declaration states 40% ABV, not Infusions or ready-to-drink variants. Proof remains the recorded catalog reference."}),
 "amaro-di-angostura":Object.freeze({"name":"Amaro di ANGOSTURA","family":"Spirit","abv":35,"proof":70,"numericScope":"abv-only","url":"https://www.prnewswire.com/news-releases/award-winning-makers-of-aromatic-bitters-and-rum-house-of-angostura-announces-amaro-di-angostura-in-celebration-of-190th-anniversary-267682751.html","title":"House of Angostura July 2014 U.S. Amaro launch release","supports":"The 2014 U.S. Amaro di Angostura launch release supplied by the House of Angostura states 35% ABV for the named liqueur, not the separate aromatic bitters. Proof remains the recorded catalog reference."}),
 "amaro-montenegro":Object.freeze({"name":"Amaro Montenegro","family":"Spirit","abv":23,"proof":46,"numericScope":"abv-only","url":"https://www.montenegro.it/valori-nutrizionali","title":"Montenegro Italian named product declaration","supports":"The Italian Amaro Montenegro product declaration specifies 23% alcohol by volume, not the category minimum. Proof remains the recorded catalog reference."}),
 "cointreau-lunique":Object.freeze({"name":"Cointreau L’Unique","family":"Spirit","abv":40,"proof":80,"numericScope":"abv-only","url":"https://www.remy-cointreau.com/app/uploads/2018/10/Cointreau-Press-Kit-min.pdf#page=15","title":"Rémy Cointreau 2018 archived press kit, named L’Unique label on p15","supports":"The archived 2018 press kit photograph on page 15 shows the L’Unique label and 700 mL 40% ABV; not Cointreau Noir or a concentrate. Proof remains the recorded catalog reference."}),
 "fernet-branca":Object.freeze({"name":"Fernet-Branca","family":"Spirit","abv":39,"proof":78,"numericScope":"abv-only","url":"https://us.fernetbranca.com/","title":"Branca U.S. named Fernet-Branca Amaro declaration","supports":"The U.S. site expressly identifies Fernet-Branca Amaro at 39% alcohol by volume; not Branca Menta. Proof remains the recorded catalog reference."}),
 "grand-marnier-cordon-rouge":Object.freeze({"name":"Grand Marnier Cordon Rouge","family":"Spirit","abv":40,"proof":80,"numericScope":"abv-only","url":"https://www.camparigroup.info/usa/grand-marnier/cordon-rouge-3/","title":"Campari U.S. named Grand Marnier Cordon Rouge declaration","supports":"The named U.S. Cordon Rouge product declaration specifies 40% ABV; no strength inferred for other Grand Marnier cuvées. Proof remains the recorded catalog reference."}),
 "luxardo-maraschino-originale":Object.freeze({"name":"Luxardo Maraschino Originale","family":"Spirit","abv":32,"proof":64,"numericScope":"abv-only","url":"https://www.luxardo.it/liqueurs-and-distillates/maraschino-originale/","title":"Luxardo named Maraschino Originale product page","supports":"The named Maraschino Originale heading specifies 32% alcohol by volume, not Maraschino Perla Dry or cherries. Proof remains the recorded catalog reference."}),
 "pimms-no-1-cup":Object.freeze({"name":"Pimm’s No. 1 Cup","family":"Spirit","abv":25,"proof":50,"numericScope":"abv-only","url":"https://www.thebar.com/en-us/products/pimms-no1-cup-750-ml","title":"Diageo The Bar U.S. Pimm’s No.1 Cup 750 mL product declaration","supports":"The named U.S. 750 mL Pimm’s No.1 liqueur declaration specifies 25% ABV, not a prepared Pimm’s Cup cocktail. Proof remains the recorded catalog reference."}),
 "wild-turkey-rare-breed":Object.freeze({"name":"Wild Turkey Rare Breed","family":"Whiskey","abv":58.4,"proof":116.8,"numericScope":"proof-only","url":"https://www.wildturkeybourbon.com/en-us/products/rare-breed/","title":"Wild Turkey US named Rare Breed bourbon product page","supports":"The named Rare Breed bourbon process specification gives 116.8 barrel proof, for the described bottling and not every batch or Rare Breed Rye. ABV remains the recorded catalog reference."}),
 "russells-reserve-10-year-old-bourbon":Object.freeze({"name":"Russell's Reserve 10 Year Old Bourbon","family":"Whiskey","abv":45,"proof":90,"numericScope":"proof-only","url":"https://www.russellsreserve.com/en-us/our-products/10-year-old-bourbon/","title":"Russell’s Reserve US 10 Year Old Bourbon","supports":"The named standard 10 Year Old Bourbon description gives bottling strength of 90 proof, distinct from the single-barrel expression. ABV remains the recorded catalog reference."}),
 "russells-reserve-single-barrel-bourbon":Object.freeze({"name":"Russell's Reserve Single Barrel Bourbon","family":"Whiskey","abv":55,"proof":110,"numericScope":"proof-only","url":"https://www.russellsreserve.com/en-us/our-products/single-barrel-bourbon/","title":"Russell’s Reserve US Single Barrel Bourbon","supports":"The named Single Barrel Bourbon product specifies individual barrels bottled at 110 proof, not private selection or rye. ABV remains the recorded catalog reference."}),
 "four-roses-small-batch":Object.freeze({"name":"Four Roses Small Batch","family":"Whiskey","abv":45,"proof":90,"numericScope":"abv-and-proof","url":"https://checkout.fourrosesbourbon.com/products/four-roses-small-batch-bourbon","title":"Four Roses named Small Batch Bourbon product declaration","supports":"The named Four Roses Small Batch Bourbon description states 90 proof and 45% alcohol by volume, not Small Batch Select or single barrel."}),
 "michters-us1-small-batch-bourbon":Object.freeze({"name":"Michter's US*1 Small Batch Bourbon","family":"Whiskey","abv":45.7,"proof":91.4,"numericScope":"abv-and-proof","url":"https://michters.com/kentucky-straight-bourbon/","title":"Michter’s US★1 Kentucky Straight Bourbon bottling specification","supports":"The named US★1 Kentucky Straight Bourbon page specifies small batch production and bottling strength 91.4 proof (45.7% ABV), not the rye or barrel-strength bourbon."}),
 "rabbit-hole-cavehill-bourbon":Object.freeze({"name":"Rabbit Hole Cavehill Bourbon","family":"Whiskey","abv":47.5,"proof":95,"numericScope":"abv-and-proof","url":"https://www.rabbitholedistillery.com/collections/all-products/products/cavehill-kentucky-straight-bourbon-whiskey","title":"Rabbit Hole named Cavehill Bourbon bottling specification","supports":"The named Cavehill Kentucky Straight Bourbon page states 95 proof (47.5% ABV), not Heigold or Dareringer."}),
 "old-forester-1870-original-batch":Object.freeze({"name":"Old Forester 1870 Original Batch","family":"Whiskey","abv":45,"proof":90,"numericScope":"proof-only","url":"https://www.oldforester.com/georges-bar-menu/","title":"Old Forester distillery George’s Bar named 1870 Original Batch listing","supports":"The distillery’s own George’s Bar listing specifically identifies 1870 Original Batch at 90 proof, not the historic year or another Whisky Row expression. ABV remains the recorded catalog reference."}),
 "garrison-brothers-small-batch-bourbon":Object.freeze({"name":"Garrison Brothers Small Batch Bourbon","family":"Whiskey","abv":47,"proof":94,"numericScope":"proof-only","url":"https://www.garrisonbros.com/our-babies/small-batch/","title":"Garrison Brothers flagship Small Batch Bourbon product page","supports":"The named flagship Small Batch product description specifies 94 proof, not HoneyDew or the separate Single Barrel release. ABV remains the recorded catalog reference."}),
 "yellowstone-select":Object.freeze({"name":"Yellowstone Select","family":"Whiskey","abv":46.5,"proof":93,"numericScope":"abv-and-proof","url":"https://yellowstonebourbon.com/select-bourbon/","title":"Yellowstone Select Bourbon product specification","supports":"The named Select Bourbon page states 93 proof and 46.5% ABV, not the limited edition or single barrel selection."}),
 "the-glenlivet-12-year":Object.freeze({"name":"The Glenlivet 12 Year","family":"Whiskey","abv":40,"proof":80,"numericScope":"abv-only","url":"https://www.theglenlivet.com/en-us/whisky/12-year-old/","title":"The Glenlivet US 12 Year Old double-oak product page","supports":"The current US named 12 Year Old double-oak page specifies 40% ABV, not the travel-exclusive rum cask or another age. Proof remains the recorded catalog reference."}),
 "the-glenlivet-14-year-cognac-cask-selection":Object.freeze({"name":"The Glenlivet 14 Year Cognac Cask Selection","family":"Whiskey","abv":40,"proof":80,"numericScope":"abv-only","url":"https://www.theglenlivet.com/en-us/whisky/14-year-old-single-malt-scotch/","title":"The Glenlivet US 14 Year Old cognac cask product page","supports":"The US 14 Year Old page specifies 40% ABV for the expression partially finished in ex-cognac casks, not the separately described Cask Master’s 14 Year Old. Proof remains the recorded catalog reference."}),
 "the-glenlivet-18-year":Object.freeze({"name":"The Glenlivet 18 Year","family":"Whiskey","abv":40,"proof":80,"numericScope":"abv-only","url":"https://www.theglenlivet.com/en-us/whisky/18-year-old-single-malt-scotch/","title":"The Glenlivet US 18 Year Old product page","supports":"The current US named 18 Year Old page specifies 40% ABV for the described bottling, not other ages or historical market strengths. Proof remains the recorded catalog reference."}),
 "compass-box-peat-monster":Object.freeze({"name":"Compass Box Peat Monster","family":"Whiskey","abv":46,"proof":92,"numericScope":"abv-only","url":"https://www.compassboxwhisky.com/en-us/products/the-peat-monster","title":"Compass Box US named The Peat Monster product declaration","supports":"The current US named The Peat Monster product declaration states 46% ABV for the core blend, not the separate limited releases. Proof remains the recorded catalog reference."}),
 "lagavulin-16-year":Object.freeze({"name":"Lagavulin 16 Year","family":"Whiskey","abv":43,"proof":86,"numericScope":"abv-only","url":"https://www.malts.com/en-us/products/lagavulin-16-year-old-single-malt-scotch-whisky-750ml","title":"Diageo Malts US Lagavulin 16 Year 750 mL product declaration","supports":"The exact US named Lagavulin 16 Year Old single malt 750 mL listing explicitly states 43% alcohol by volume, not the 8-year or Distillers Edition. Proof remains the recorded catalog reference."}),
 "fortaleza-reposado":Object.freeze({"name":"Fortaleza Reposado","family":"Spirit","abv":40,"proof":80,"numericScope":"abv-and-proof","url":"https://tequilafortaleza.com/tequila-fortaleza-reposado/","title":"Fortaleza named Reposado product specification","supports":"The named standard Reposado page expressly states 80 proof and 40% ABV, not a special lot or still-strength bottling."}),
 "fortaleza-anejo":Object.freeze({"name":"Fortaleza Añejo","family":"Spirit","abv":40,"proof":80,"numericScope":"abv-and-proof","url":"https://tequilafortaleza.com/tequila-fortaleza-anejo/","title":"Fortaleza named Añejo product specification","supports":"The named standard Añejo product page expressly states 80 proof and 40% ABV, not the Reposado or special release."}),
 "casamigos-mezcal-joven":Object.freeze({"name":"Casamigos Mezcal Joven","family":"Spirit","abv":40,"proof":80,"numericScope":"abv-only","url":"https://www.casamigos.com/en-us/our-tequilas/mezcal","title":"Casamigos US named Mezcal Joven 750 mL product declaration","supports":"The US named unaged Mezcal Joven listing specifies 40% ABV for 750 mL, not Casamigos tequila. Proof remains the recorded catalog reference."}),
 "del-maguey-tobala":Object.freeze({"name":"Del Maguey Tobalá","family":"Spirit","abv":45,"proof":90,"numericScope":"abv-only","url":"https://delmaguey.com/wp-content/uploads/2024/01/Tobala_NewBA_Sell_sheet_Del_Maguey.pdf#page=1","title":"Del Maguey named Tobalá producer technical sheet","supports":"The named Rogelio Martinez Cruz Tobalá technical sheet and label specify 45% alcohol by volume for the described expression, not every lot or other varietal. Proof remains recorded."}),
 "1792-small-batch":Object.freeze({"name":"1792 Small Batch","family":"Whiskey","abv":46.85,"proof":93.7,"numericScope":"abv-and-proof","url":"https://1792bourbon.com/Cocktails-Crafted-With-1792-Bourbon.pdf#page=4","title":"1792 producer 2019 cocktail booklet named Small Batch label on page 4","supports":"The 2019 producer booklet page 4 photo visibly identifies Small Batch 1792 Kentucky Straight Bourbon at 46.85% alcohol by volume and 93.7 proof, for that depicted bottling, not other 1792 expressions."}),
 "breckenridge-bourbon-whiskey":Object.freeze({"name":"Breckenridge Bourbon Whiskey","family":"Whiskey","abv":43,"proof":86,"numericScope":"abv-and-proof","url":"https://breckenridgedistillery.com/spirits/breckenridge-bourbon/","title":"Breckenridge named Bourbon Whiskey product specification","supports":"The named standard Breckenridge Bourbon Whiskey product page explicitly states 43% alcohol by volume and 86 proof, not the reserve blend or limited collaboration."}),
 "widow-jane-10-year":Object.freeze({"name":"Widow Jane 10 Year","family":"Whiskey","abv":45.5,"proof":91,"numericScope":"abv-and-proof","url":"https://widowjane.com/whiskey/10-year-bourbon/","title":"Widow Jane named signature 10 Year Bourbon","supports":"The producer’s named signature 10 Year Old bourbon page specifies 91 proof and 45.5% alcohol by volume, not the single-barrel release, Decadence or other age."}),
 "redemption-rye":Object.freeze({"name":"Redemption Rye","family":"Whiskey","abv":46,"proof":92,"numericScope":"abv-and-proof","url":"https://www.redemptionwhiskey.com/whiskeys/rye/","title":"Redemption named signature Rye product specification","supports":"The named core Redemption Rye page expressly states 46% ABV and 92 proof, not the 10-year barrel-proof or 18-year rye."}),
 "sagamore-spirit-double-oak-rye":Object.freeze({"name":"Sagamore Spirit Double Oak Rye","family":"Whiskey","abv":48.3,"proof":96.6,"numericScope":"abv-and-proof","url":"https://sagamorewhiskey.com/spirits/double-oak-rye-whiskey/","title":"Sagamore named Double Oak Rye product specification","supports":"The named Double Oak Rye product page gives proof 96.6 (48.3% ABV), not the separate signature rye or cask-strength expression."}),
 "smooth-ambler-contradiction-bourbon":Object.freeze({"name":"Smooth Ambler Contradiction Bourbon","family":"Whiskey","abv":46,"proof":92,"numericScope":"proof-only","url":"https://smoothambler.com/contradiction-bourbon-whiskey/","title":"Smooth Ambler named Contradiction Bourbon product page","supports":"The named Contradiction Bourbon page explicitly states 92 proof for the described blend, not every previous release or other Contradiction whiskies. ABV remains the recorded catalog reference."}),
 "milam-greene-triple-cask-straight-bourbon-whiskey":Object.freeze({"name":"Milam & Greene Triple Cask Straight Bourbon Whiskey","family":"Whiskey","abv":47,"proof":94,"numericScope":"abv-and-proof","url":"https://milamandgreenewhiskey.com/pages/triple-cask-bourbon","title":"Milam & Greene named Triple Cask Bourbon specification","supports":"The named Triple Cask Bourbon blend product page specifies 47% ABV and 94 proof, not the Cask Strength or Single Barrel release."}),
 "crown-royal-deluxe":Object.freeze({"name":"Crown Royal Deluxe","family":"Whiskey","abv":40,"proof":80,"numericScope":"abv-only","url":"https://www.crownroyal.com/canadian-whisky/crown-royal-deluxe","title":"Crown Royal US Fine De Luxe product declaration","supports":"The US named Fine De Luxe blended Canadian whisky page explicitly states 40% alcohol by volume, not a flavored or master-series expression. Proof remains the recorded catalog reference."}),
 "empress-1908-indigo-gin":Object.freeze({"name":"Empress 1908 Indigo Gin","family":"Spirit","abv":42.5,"proof":85,"numericScope":"abv-only","type":"independent judged sample strength reference","url":"https://www.tastings.com/Spirits-Review/Empress-1908-Indigo-Gin-Canada-85-Proof-04-01-2024.aspx","title":"Beverage Testing Institute Empress 1908 Indigo Gin, March 18, 2024","supports":"The independently judged Canadian Indigo Gin sample tasted March 18, 2024 reports 42.5% alcohol. This is a dated sample, not another Empress expression or a venue bottle. Proof remains the recorded catalog reference."}),
 "don-fulano-blanco":Object.freeze({"name":"Don Fulano Blanco","family":"Spirit","abv":40,"proof":80,"numericScope":"abv-only","type":"independent judged sample strength reference","url":"https://www.tastings.com/Spirits-Review/Don-Fulano-Blanco-Tequila-Mexico-06-17-2026.aspx","title":"Beverage Testing Institute Don Fulano Blanco, March 25, 2026","supports":"The independently judged Don Fulano Blanco sample tasted March 25, 2026 reports 40% alcohol. This is the separately named dated sample and not a different age or Fuerte expression. Proof remains the recorded catalog reference."}),
 "don-fulano-reposado":Object.freeze({"name":"Don Fulano Reposado","family":"Spirit","abv":40,"proof":80,"numericScope":"abv-only","type":"independent judged sample strength reference","url":"https://www.tastings.com/Spirits-Review/Don-Fulano-Reposado-Tequila-Mexico-06-17-2026.aspx","title":"Beverage Testing Institute Don Fulano Reposado, May 28, 2026","supports":"The independently judged Don Fulano Reposado sample tasted May 28, 2026 reports 40% alcohol. This is the separately named dated sample and not a different age or Fuerte expression. Proof remains the recorded catalog reference."}),
 "don-fulano-anejo":Object.freeze({"name":"Don Fulano Añejo","family":"Spirit","abv":40,"proof":80,"numericScope":"abv-only","type":"independent judged sample strength reference","url":"https://www.tastings.com/Spirits-Review/Don-Fulano-Anejo-Tequila-Mexico-06-17-2026.aspx","title":"Beverage Testing Institute Don Fulano Añejo, May 18, 2026","supports":"The independently judged Don Fulano Añejo sample tasted May 18, 2026 reports 40% alcohol. This is the separately named dated sample and not a different age or Fuerte expression. Proof remains the recorded catalog reference."}),
 "chivas-regal-12-year":Object.freeze({"name":"Chivas Regal 12 Year","family":"Whiskey","abv":40,"proof":80,"numericScope":"abv-only","type":"independent judged sample strength reference","url":"https://www.tastings.com/Spirits-Review/Chivas-Regal-Blended-Scotch-Whisky-Aged-12-Years-Scotland-07-03-2026.aspx?Id=WS","title":"Beverage Testing Institute Chivas Regal 12 Year, June 18, 2026","supports":"The independently judged 12-year blended Scotch sample tasted June 18, 2026 reports 40% alcohol, not an age-18, age-16 or XV release. Proof remains the recorded catalog reference."}),
 "the-sexton":Object.freeze({"name":"The Sexton","family":"Whiskey","abv":40,"proof":80,"numericScope":"abv-and-proof","type":"state control authority product-strength reference","url":"https://www.abc.virginia.gov/products/irish-whiskey/the-sexton-irish-whiskey?productSize=0","title":"Virginia ABC named The Sexton Irish Whiskey product specification","supports":"The Virginia ABC listing identifies the named Irish single malt and explicitly reports 40% alcohol by volume and 80 proof for the listed product, not a confirmation of the venue bottle or stock."}),
 "tullamore-dew-original":Object.freeze({"name":"Tullamore D.E.W. Original","family":"Whiskey","abv":40,"proof":80,"numericScope":"abv-and-proof","type":"state control authority product-strength reference","url":"https://www.abc.virginia.gov/products/irish-whiskey/tullamore-dew-irish-whiskey?productSize=4","title":"Virginia ABC named Tullamore D.E.W. original blend specification","supports":"The listing explicitly identifies the original blend and reports 40% alcohol by volume and 80 proof, not the age-12 or honey expression. Scope is the listed reference, not a verified venue bottle."}),
 "oban-14-year":Object.freeze({"name":"Oban 14 Year","family":"Whiskey","abv":43,"proof":86,"numericScope":"abv-and-proof","type":"state control authority product-strength reference","url":"https://www.abc.virginia.gov/products/scotch/oban-14-year-scotch","title":"Virginia ABC Oban 14 Year named product specification","supports":"The named 14 Year Scotch listing explicitly reports 43% alcohol by volume and 86 proof, not another age or special edition. Scope is the listed product, not a verified venue bottle."}),
 "laphroaig-10-year":Object.freeze({"name":"Laphroaig 10 Year","family":"Whiskey","abv":43,"proof":86,"numericScope":"abv-and-proof","type":"state control authority product-strength reference","url":"https://www.abc.virginia.gov/products/scotch/laphroaig-single-malt-scotch?productSize=0","title":"Virginia ABC original Laphroaig 10 Year product specification","supports":"The named original 10 Year Old single malt description and image caption explicitly identify the expression; the listing reports 43% alcohol by volume and 86 proof, not the separate cask-strength or sherry-cask variants. Scope is the listed product, not a verified venue bottle."}),
 "angels-envy-kentucky-straight-bourbon-finished-in-port-wine-barrels":Object.freeze({"name":"Angel's Envy Kentucky Straight Bourbon Finished in Port Wine Barrels","family":"Whiskey","abv":43.3,"proof":86.6,"url":"https://www.abc.virginia.gov/products/bourbon/angels-envy-port-barrel-bourbon","title":"Virginia ABC Angel's Envy Port Barrel Bourbon","numericScope":"abv-and-proof","type":"state control authority product-strength reference","supports":"Virginia ABC’s named Angel's Envy Kentucky Straight Bourbon Finished in Port Wine Barrels listing explicitly records 43.3% alcohol by volume and 86.6 proof. This is the exact state-market product listing, not a verified venue bottle, serving size, current stock or other expression."}),
 "angels-envy-finished-rye":Object.freeze({"name":"Angel's Envy Finished Rye","family":"Whiskey","abv":50,"proof":100,"url":"https://www.abc.virginia.gov/products/rye/angels-envy-rye-whiskey?productSize=0","title":"Virginia ABC Angel's Envy rum-cask finished rye","numericScope":"abv-and-proof","type":"state control authority product-strength reference","supports":"Virginia ABC’s named Angel's Envy Finished Rye listing explicitly records 50% alcohol by volume and 100 proof. This is the exact state-market product listing, not a verified venue bottle, serving size, current stock or other expression."}),
 "yellow-spot-12-year":Object.freeze({"name":"Yellow Spot 12 Year","family":"Whiskey","abv":46,"proof":92,"url":"https://www.abc.virginia.gov/products/irish-whiskey/yellow-spot-irish-whiskey?productSize=0","title":"Virginia ABC Yellow Spot 12 Year Irish Whiskey","numericScope":"abv-and-proof","type":"state control authority product-strength reference","supports":"Virginia ABC’s named Yellow Spot 12 Year listing explicitly records 46% alcohol by volume and 92 proof. This is the exact state-market product listing, not a verified venue bottle, serving size, current stock or other expression."}),
 "teremana-reposado":Object.freeze({"name":"Teremana Reposado","family":"Spirit","abv":40,"proof":80,"url":"https://www.abc.virginia.gov/products/tequila/teremana-reposado-tequila","title":"Virginia ABC Teremana Reposado Tequila","numericScope":"abv-and-proof","type":"state control authority product-strength reference","supports":"Virginia ABC’s named Teremana Reposado listing explicitly records 40% alcohol by volume and 80 proof. This is the exact state-market product listing, not a verified venue bottle, serving size, current stock or other expression."}),
 "herradura-anejo":Object.freeze({"name":"Herradura Añejo","family":"Spirit","abv":40,"proof":80,"url":"https://www.abc.virginia.gov/products/tequila/herradura-anejo-tequila","title":"Virginia ABC Herradura Añejo Tequila","numericScope":"abv-and-proof","type":"state control authority product-strength reference","supports":"Virginia ABC’s named Herradura Añejo listing explicitly records 40% alcohol by volume and 80 proof. This is the exact state-market product listing, not a verified venue bottle, serving size, current stock or other expression."}),
 "herradura-reposado":Object.freeze({"name":"Herradura Reposado","family":"Spirit","abv":40,"proof":80,"url":"https://www.abc.virginia.gov/products/tequila/herradura-reposado-tequila?productSize=0","title":"Virginia ABC Herradura Reposado Tequila","numericScope":"abv-and-proof","type":"state control authority product-strength reference","supports":"Virginia ABC’s named Herradura Reposado listing explicitly records 40% alcohol by volume and 80 proof. This is the exact state-market product listing, not a verified venue bottle, serving size, current stock or other expression."}),
 "teremana-blanco":Object.freeze({"name":"Teremana Blanco","family":"Spirit","abv":40,"proof":80,"url":"https://www.abc.virginia.gov/products/tequila/teremana-blanco-tequila?productSize=2","title":"Virginia ABC Teremana Blanco Tequila","numericScope":"abv-and-proof","type":"state control authority product-strength reference","supports":"Virginia ABC’s named Teremana Blanco listing explicitly records 40% alcohol by volume and 80 proof. This is the exact state-market product listing, not a verified venue bottle, serving size, current stock or other expression."}),
 "clase-azul-tequila-reposado":Object.freeze({"name":"Clase Azul Tequila Reposado","family":"Spirit","abv":40,"proof":80,"url":"https://www.abc.virginia.gov/products/tequila/clase-azul-tequila-reposado","title":"Virginia ABC Clase Azul Tequila Reposado","numericScope":"abv-and-proof","type":"state control authority product-strength reference","supports":"Virginia ABC’s named Clase Azul Tequila Reposado listing explicitly records 40% alcohol by volume and 80 proof. This is the exact state-market product listing, not a verified venue bottle, serving size, stock or other expression."}),
 "clase-azul-tequila-plata":Object.freeze({"name":"Clase Azul Tequila Plata","family":"Spirit","abv":40,"proof":80,"url":"https://www.abc.virginia.gov/products/tequila/clase-azul-plata-tequila?productSize=0","title":"Virginia ABC Clase Azul Plata Tequila","numericScope":"abv-and-proof","type":"state control authority product-strength reference","supports":"Virginia ABC’s named Clase Azul Tequila Plata listing explicitly records 40% alcohol by volume and 80 proof. This is the exact state-market product listing, not a verified venue bottle, serving size, stock or other expression."}),
 "tequila-avion-reserva-44":Object.freeze({"name":"Tequila Avión Reserva 44","family":"Spirit","abv":40,"proof":80,"url":"https://www.abc.virginia.gov/products/tequila/avion-reserva-44-tequila","title":"Virginia ABC Avión Reserva 44 Tequila","numericScope":"abv-and-proof","type":"state control authority product-strength reference","supports":"Virginia ABC’s named Tequila Avión Reserva 44 listing explicitly records 40% alcohol by volume and 80 proof. This is the exact state-market product listing, not a verified venue bottle, serving size, stock or other expression. The producer identifies Reserva 44; do not rely on the state listing’s aging description for this expression."}),
 "proper-no-twelve":Object.freeze({"name":"Proper No. Twelve","family":"Whiskey","abv":40,"proof":80,"url":"https://www.abc.virginia.gov/products/virginia-spirits/proper-no-twelve-irish-whiskey?productSize=0","title":"Virginia ABC Proper No. Twelve Irish Whiskey","numericScope":"abv-and-proof","type":"state control authority product-strength reference","supports":"Virginia ABC’s named Proper No. Twelve Whiskey listing explicitly records 40% alcohol by volume and 80 proof. This is the exact state-market product listing, not a verified venue bottle, serving size, stock or other expression."}),
 "sailor-jerry-spiced-rum":Object.freeze({"name":"Sailor Jerry Spiced Rum","family":"Spirit","abv":46,"proof":92,"url":"https://www.abc.virginia.gov/products/rum/sailor-jerry-spiced-rum?productSize=2","title":"Virginia ABC Sailor Jerry Spiced Rum","numericScope":"abv-and-proof","type":"state control authority product-strength reference","supports":"Virginia ABC’s named Sailor Jerry Spiced Rum listing explicitly records 46% alcohol by volume and 92 proof. This is the exact state-market product listing, not a verified venue bottle, serving size, stock or other expression. This explicit named numeric listing is separate from generic producer-site footer wording; it does not establish strength across markets."}),
 "garrison-brothers-honeydew-bourbon":Object.freeze({"name":"Garrison Brothers HoneyDew Bourbon","family":"Whiskey","abv":40,"proof":80,"url":"https://www.garrisonbros.com/collection/permanent-collection/","title":"Garrison Brothers permanent collection, named HoneyDew entry","numericScope":"abv-and-proof","type":"producer product-strength reference","supports":"The named HoneyDew entry in the producer permanent collection explicitly declares 40% alcohol by volume and 80 proof. This is a product listing, not a verified venue bottle, serving size, stock or other expression."}),
 "belle-meade-sour-mash-straight-bourbon-whiskey":Object.freeze({"name":"Belle Meade Sour Mash Straight Bourbon Whiskey","family":"Whiskey","abv":45.2,"proof":90.4,"url":"https://www.tastings.com/Spirits-Review/Belle-Meade-Sour-Mash-Straight-Bourbon-Whiskey-USA-90-4-Proof-08-02-2026.aspx","title":"BTI July 22, 2026 Belle Meade judged sample","numericScope":"abv-only","type":"independent judged sample strength reference","supports":"2026-07-22 judged sample states 45.2% alcohol. Proof remains the recorded equivalent, not explicitly verified by this sample field. This is the exact reviewed expression or sample, not a verified venue bottle, serving size, current stock, or other release."}),
 "rock-hill-farms-single-barrel-bourbon":Object.freeze({"name":"Rock Hill Farms Single Barrel Bourbon","family":"Whiskey","abv":50,"proof":100,"url":"https://bourbonveach.com/2017/11/08/tasting-notes-rock-hill-farms/","title":"Michael R. Veach November 8, 2017 Rock Hill Farms review","numericScope":"proof-only","type":"dated independent published review strength reference","supports":"2017-11-08 review explicitly identifies 100 proof; ABV is the recorded equivalent, and the review distinguishes this from bonded whiskey. This is the exact reviewed expression or sample, not a verified venue bottle, serving size, current stock, or other release."}),
 "straight-edge-bourbon":Object.freeze({"name":"Straight Edge Bourbon","family":"Whiskey","abv":42,"proof":84,"url":"https://bourbonblog.com/2015/02/06/straight-edge-bourbon-review/","title":"BourbonBlog February 6, 2015 Straight Edge review","numericScope":"proof-only","type":"dated independent published review strength reference","supports":"2015-02-06 launch-era review explicitly identifies the 84-proof Mercury Head wine-barrel finished bourbon. ABV is the recorded equivalent. This is the exact reviewed expression or sample, not a verified venue bottle, serving size, current stock, or other release."}),
 "auchentoshan-12-year":Object.freeze({"name":"Auchentoshan 12 Year","family":"Whiskey","abv":40,"proof":80,"url":"https://iwsc.net/results/detail/171615/double-cask-12-yo-single-malt-scotch-whisky","title":"IWSC 2026 Auchentoshan Double Cask 12 judged sample","numericScope":"abv-only","type":"independent judged sample strength reference","supports":"2026 IWSC named Double Cask 12 Year 700 mL judged sample explicitly states 40% alcohol level; proof remains recorded. This is the exact reviewed expression or sample, not a verified venue bottle, serving size, current stock, or other release."}),
 "auchentoshan-18-year":Object.freeze({"name":"Auchentoshan 18 Year","family":"Whiskey","abv":43,"proof":86,"url":"https://www.iwsc.net/results/detail/149828/auchentoshan-18yo-single-malt-scotch-whisky","title":"IWSC 2024 Auchentoshan 18 judged sample","numericScope":"abv-only","type":"independent judged sample strength reference","supports":"2024 IWSC named 18 Year 750 mL judged sample explicitly states 43% alcohol level; proof remains recorded. This is the exact reviewed expression or sample, not a verified venue bottle, serving size, current stock, or other release."}),
 "akashi-white-oak-blended-whisky":Object.freeze({"name":"Akashi White Oak Blended Whisky","family":"Whiskey","abv":40,"proof":80,"url":"https://modernthirst.com/2018/12/01/japanese-whisky-advent-calendar-2018-updated-daily/","title":"ModernThirst December 11, 2018 Akashi White Oak blended tasting","numericScope":"abv-only","type":"dated independent published review strength reference","supports":"2018-12-11 named standard White Oak Akashi tasting lists 40% alcohol, consistent with the named Shin Group listing; proof remains recorded. This is the exact reviewed expression or sample, not a verified venue bottle, serving size, current stock, or other release."}),
 "hibiki-17-year":Object.freeze({"name":"Hibiki 17 Year","family":"Whiskey","abv":43,"proof":86,"url":"https://whiskycast.com/ratings/hibiki-17/","title":"WhiskyCast May 2014 Hibiki 17 tasting","numericScope":"abv-only","type":"dated independent published review strength reference","supports":"May 2014 named Hibiki 17 tasting explicitly states 43% ABV; proof remains recorded, no present production inference. This is the exact reviewed expression or sample, not a verified venue bottle, serving size, current stock, or other release."}),
 "duke-kentucky-straight-bourbon":Object.freeze({"name":"Duke Kentucky Straight Bourbon","family":"Whiskey","abv":44,"proof":88,"url":"https://www.wineenthusiast.com/buying-guide/duke-kentucky-straight-bourbon-whiskey/","title":"Wine Enthusiast July 1, 2015 Duke blind review","numericScope":"abv-only","type":"independent judged sample strength reference","supports":"2015-07-01 Buying Guide issue names Duke Kentucky straight bourbon at 44% alcohol, 750 mL; proof remains recorded. This is the exact reviewed expression or sample, not a verified venue bottle, serving size, current stock, or other release."}),
 "jim-beam-bonded":Object.freeze({"name":"Jim Beam Bonded","family":"Whiskey","abv":50,"proof":100,"url":"https://www.wineenthusiast.com/buying-guide/jim-beam-bonded/","title":"Wine Enthusiast July 1, 2015 Jim Beam Bonded blind review","numericScope":"abv-and-proof","type":"independent judged sample strength reference","supports":"2015-07-01 Buying Guide issue states 50% alcohol and identifies the product as 100 proof in the review; four-year bonded sample only. This is the exact reviewed expression or sample, not a verified venue bottle, serving size, current stock, or other release."}),
 "cruzan-black-strap-rum":Object.freeze({"name":"Cruzan Black Strap Rum","family":"Spirit","abv":40,"proof":80,"numericScope":"abv-only","type":"independent named product review strength reference","url":"https://thefatrumpirate.com/cruzan-black-strap-rum-2","title":"The Fat Rum Pirate Cruzan Black Strap review","supports":"Named Black Strap review retrieved December 27, 2026 explicitly lists 40% ABV; publication and tasting dates not stated. Proof remains recorded. Exact reviewed reference, not a verified venue bottle, serving size, stock or other Cruzan expression."}),
 "siete-leguas-blanco":Object.freeze({"name":"Siete Leguas Blanco","family":"Spirit","abv":40,"proof":80,"numericScope":"abv-only","type":"dated independent published review strength reference","url":"https://www.tequilareport.com/p/siete-leguas-blanco-tequila-review","title":"The Tequila Report December 23, 2025 Siete Leguas Blanco review","supports":"2025-12-23 review explicitly lists 40% ABV for the standard Blanco, not Blanco 47 or another expression. Proof remains recorded. Exact reviewed reference, not a verified venue bottle, serving size or stock."}),
 "tapatio-reposado":Object.freeze({"name":"Tapatio Reposado","family":"Spirit","abv":40,"proof":80,"numericScope":"abv-only","type":"dated independent published review strength reference","url":"https://www.tequilareport.com/p/tapatio-reposado-tequila-review","title":"The Tequila Report June 17, 2026 Tapatio Reposado review","supports":"2026-06-17 review explicitly lists 40% ABV for standard Reposado. Proof remains recorded. Exact reviewed reference, not a verified venue bottle, serving size, stock or other expression."}),
 "voodoo-ranger":Object.freeze({"name":"Voodoo Ranger Juicy Haze IPA","family":"Beer","abv":7.5,"numericScope":"abv-only","type":"producer product-strength reference","url":"https://www.newbelgium.com/beer/voodoo-ranger-juicy-haze-ipa","title":"New Belgium Voodoo Ranger Juicy Haze exact brewer product page","supports":"Named Juicy Haze brewer page explicitly lists 7.5% ABV, not original IPA, Juice Force or a generic hazy IPA. No proof is recorded. Product listing, not a verified venue package, serving or stock."}),
 "singin-in-havana":Object.freeze({"name":"Single in Havana","family":"Beer","abv":4.5,"numericScope":"abv-only","type":"producer product-strength reference","url":"https://shop.barrelofmonks.com/products/single-in-havana-keg","title":"Barrel of Monks named Single in Havana keg listing","supports":"Named brewery Single in Havana keg listing explicitly states 4.5% ABV; the producer four-pack listing corroborates the same named product. The canonical catalog name matches despite its legacy identifier. No proof is recorded. Product-package reference, not a verified venue keg, can, serving size, or stock."})
});
export function getProductStrengthReference(entry){
 if(!entry||entry.duplicateOf||entry.menu?.status!=='listed'||!Object.hasOwn(PRODUCT_STRENGTH_REFERENCES,entry.id))return null;
 const ref=PRODUCT_STRENGTH_REFERENCES[entry.id];
 if(entry.name!==ref.name||entry.family!==ref.family||entry.strength?.abv!==ref.abv||entry.strength?.proof!==ref.proof||
 !['reference-bottling','menu-and-secondary-reference'].includes(entry.strength?.confirmation))return null;
 return {type:'producer product-strength reference',...ref,accessed:ref.accessed||'2026-12-27',accessStatus:'retrieved',separateStrengthReference:true};
}


// Separately scoped market or review-sample evidence; never a matching recorded reference or
// a confirmed venue bottling. Require the exact previously recorded identity.
const ALTERNATE_STRENGTH_REFERENCES=Object.freeze({
 "buffalo-trace-bourbon":Object.freeze({"scopeLabel":"Sweden Systembolaget 700 mL","kind":"market","name":"Buffalo Trace Bourbon","family":"Whiskey","recordedAbv":45,"recordedProof":90,"abv":40,"url":"https://www.systembolaget.se/produkt/sprit/buffalo-trace-59501/","title":"Systembolaget named Buffalo Trace Kentucky bourbon 700 mL","type":"Swedish state retail alternate-market product listing","supports":"The named Kentucky bourbon listing, product 59501, states 40% alcohol for the 700 mL bottle. Alternate proof is not explicitly stated. The stored 45% ABV / 90 proof reference remains unchanged; neither identifies the venue bottle.","accessed":"2026-12-28","accessStatus":"retrieved"}),
 "jack-daniels-single-barrel-select":Object.freeze({"scopeLabel":"Finland Alko 700 mL","kind":"market","name":"Jack Daniel's Single Barrel Select","family":"Whiskey","recordedAbv":47,"recordedProof":94,"abv":45,"url":"https://www.alko.fi/en/products/174167/jack-daniels-single-barrel-select","title":"Alko named Jack Daniel’s Single Barrel Select 700 mL","type":"Finnish state retail alternate-market product listing","supports":"The Finnish listing, product 174167, specifically identifies Single Barrel Select from Jack Daniel Distillery with 45% ABV in a 700 mL bottle. It is not Barrel Proof or Single Barrel Rye. Alternate proof is not explicitly stated. The recorded 47% ABV / 94 proof reference remains unchanged; neither identifies the venue bottle.","accessed":"2026-12-28","accessStatus":"retrieved"}),
 "sagamore-spirit-rye-whiskey":Object.freeze({"scopeLabel":"2024 Maryland Small Batch","kind":"version","name":"Sagamore Spirit Rye Whiskey","family":"Whiskey","recordedAbv":41.5,"recordedProof":83,"abv":46.5,"proof":93,"url":"https://www.prweb.com/releases/sagamore-spirit-unveils-its-first-100-maryland-distilled-rye-whiskey-available-worldwide-marking-a-milestone-for-the-baltimore-based-brand-302145418.html","title":"Sagamore’s May 15, 2024 Small Batch launch announcement","type":"Producer dated release announcement","supports":"The producer announced the separate Maryland-distilled Small Batch flagship on May 15, 2024 with 46.5% ABV and 93 proof. The recorded earlier Signature reference remains 41.5% ABV / 83 proof; these are distinct versions, not a verified venue bottle or a tasting substitution.","accessed":"2026-12-28","accessStatus":"retrieved"}),
 "four-roses-bourbon-formerly-yellow-label":Object.freeze({"scopeLabel":"Virginia ABC 100-proof version","kind":"version","name":"Four Roses Bourbon (formerly Yellow Label)","family":"Whiskey","recordedAbv":40,"recordedProof":80,"abv":50,"proof":100,"url":"https://www.abc.virginia.gov/products/bourbon/four-roses-bourbon-100-proof","title":"Virginia ABC separately named Four Roses Bourbon 100 Proof","type":"State control authority alternate offered version","supports":"The separately named 100-proof standard bourbon listing explicitly shows 50% ABV and 100 proof. The producer lists both 80- and 100-proof variants of core Four Roses Bourbon; this is not Single Barrel. The stored Yellow Label reference remains 40% ABV / 80 proof, not a verified venue bottle.","accessed":"2026-12-28","accessStatus":"retrieved"}),
  "don-julio-blanco":Object.freeze({scopeLabel:"Mexico producer","kind":"market","name":"Don Julio Blanco","family":"Spirit","recordedAbv":40,"recordedProof":80,"abv":38,"url":"https://www.donjulio.com/es-mx/nuestros-tequilas/don-julio-blanco-tequila","title":"Don Julio Mexico Blanco product page","type":"Producer alternate-market product-strength reference","supports":"The Mexico-localized exact Blanco listing prints 38% alcohol by volume, not Serrano or another expression. Alternate proof not explicitly stated. Recorded reference remains 40% ABV / 80 proof; neither reference confirms the venue bottle or serving.","accessed":"2026-12-28","accessStatus":"retrieved"}),
  "don-julio-reposado":Object.freeze({scopeLabel:"Mexico producer","kind":"market","name":"Don Julio Reposado","family":"Spirit","recordedAbv":40,"recordedProof":80,"abv":38,"url":"https://www.donjulio.com/es-mx/nuestros-tequilas/don-julio-reposado-tequila","title":"Don Julio Mexico Reposado product page","type":"Producer alternate-market product-strength reference","supports":"The Mexico-localized exact Reposado listing prints 38% alcohol by volume. Alternate proof not explicitly stated. Recorded reference remains 40% ABV / 80 proof; neither reference confirms the venue bottle or serving.","accessed":"2026-12-28","accessStatus":"retrieved"}),
  "don-julio-70-cristalino":Object.freeze({scopeLabel:"Mexico producer","kind":"market","name":"Don Julio 70 Cristalino","family":"Spirit","recordedAbv":40,"recordedProof":80,"abv":35,"url":"https://www.donjulio.com/es-mx/nuestros-tequilas/don-julio-70-cristalino-tequila","title":"Don Julio Mexico 70 Cristalino product page","type":"Producer alternate-market product-strength reference","supports":"The Mexico-localized exact 70 Cristalino listing prints 35% alcohol by volume; this is not an inferred endpoint of the international range. Alternate proof not explicitly stated. Recorded reference remains 40% ABV / 80 proof; neither reference confirms the venue bottle or serving.","accessed":"2026-12-28","accessStatus":"retrieved"}),
  "don-julio-1942":Object.freeze({scopeLabel:"Mexico producer","kind":"market","name":"Don Julio 1942","family":"Spirit","recordedAbv":40,"recordedProof":80,"abv":38,"url":"https://www.donjulio.com/es-mx/nuestros-tequilas/don-julio-1942-tequila","title":"Don Julio Mexico 1942 product page","type":"Producer alternate-market product-strength reference","supports":"The Mexico-localized exact 1942 listing prints 38% alcohol by volume. Alternate proof not explicitly stated. Recorded reference remains 40% ABV / 80 proof; neither reference confirms the venue bottle or serving.","accessed":"2026-12-28","accessStatus":"retrieved"}),
  "patron-silver":Object.freeze({scopeLabel:"Mexico producer 700 mL","kind":"market","name":"PATRÓN Silver","family":"Spirit","recordedAbv":40,"recordedProof":80,"abv":35,"url":"https://www.patrontequila.com/es-mx/products/patron-silver.html","title":"PATRÓN Mexico Silver named 700 mL listing","type":"Producer alternate-market product-strength reference","supports":"The Mexico-localized named standard Silver listing explicitly states 700 mL and 35% alcohol, not Reposado, Extra Añejo or a high-proof expression. Alternate proof not explicitly stated. Recorded reference remains 40% ABV / 80 proof; neither reference confirms the venue bottle or serving.","accessed":"2026-12-28","accessStatus":"retrieved"}),
  "laphroaig-10-year":Object.freeze({scopeLabel:"2025 IWSC 700 mL","kind":"sample","name":"Laphroaig 10 Year","family":"Whiskey","recordedAbv":43,"recordedProof":86,"abv":40,"url":"https://www.iwsc.net/results/detail/164794/10-yo-single-malt-scotch-whisky","title":"IWSC 2025 Laphroaig 10 YO judged 700 mL sample","type":"Dated independent alternate-sample strength reference","supports":"The 2025 named 10-year Islay sample is 700 mL at 40% alcohol; not Cask Strength or Sherry Oak Finish. Alternate proof not explicitly stated. Recorded reference remains 43% ABV / 86 proof; neither reference confirms the venue bottle or serving.","accessed":"2026-12-28","accessStatus":"retrieved"}),
  "the-glenlivet-18-year":Object.freeze({scopeLabel:"2017 IWSC","kind":"sample","name":"The Glenlivet 18 Year","family":"Whiskey","recordedAbv":40,"recordedProof":80,"abv":43,"url":"https://iwsc.net/results/detail/81161/the-glenlivet-18-year-old","title":"IWSC 2017 The Glenlivet 18 Year Old judged sample","type":"Dated independent alternate-sample strength reference","supports":"The 2017 exact 18-year named adjudicated sample states 43% alcohol; do not generalize to current batch, another age or market. Alternate proof not explicitly stated. Recorded reference remains 40% ABV / 80 proof; neither reference confirms the venue bottle or serving.","accessed":"2026-12-28","accessStatus":"retrieved"}),
  'woodford-reserve-kentucky-straight-bourbon-whiskey':Object.freeze({scopeLabel:"France producer",kind:'market',name:'Woodford Reserve Kentucky Straight Bourbon Whiskey',family:'Whiskey',recordedAbv:45.2,recordedProof:90.4,abv:43.2,url:'https://www.woodfordreserve.com/fr/whiskey/straight-bourbon-whiskey/',title:'Woodford Reserve France straight bourbon product strength',type:'Producer alternate-market product-strength reference',supports:'The French producer page gives 43.2% alcohol for the named Kentucky Straight Bourbon Whiskey in its explicit alcohol-content field, not the separate Double Oaked or Rye. The alternate listing does not state proof. The US reference remains 45.2% ABV and 90.4 proof; neither reference confirms the venue bottle.',accessed:'2026-12-28',accessStatus:'retrieved'}),
  'sailor-jerry-spiced-rum':Object.freeze({scopeLabel:"2025 IWSC 700 mL",kind:'sample',name:'Sailor Jerry Spiced Rum',family:'Spirit',recordedAbv:46,recordedProof:92,abv:40,url:'https://www.iwsc.net/results/detail/162058/sailor-jerry-spiced-rum',title:'IWSC 2025 Sailor Jerry Spiced Rum judged 700 mL sample',type:'Dated independent alternate-sample strength reference',supports:'The 2025 IWSC named 700 mL sample lists 40% alcohol level, not a proof field. The exact Virginia ABC reference is separately listed at 46% ABV and 92 proof. Neither reference confirms the venue bottle or serving; check the actual label.',accessed:'2026-12-28',accessStatus:'retrieved'}),
  'monkey-shoulder':Object.freeze({scopeLabel:"Virginia ABC",kind:'market',name:'Monkey Shoulder',family:'Whiskey',recordedAbv:40,recordedProof:80,abv:43,proof:86,url:'https://www.abc.virginia.gov/products/scotch/monkey-shoulder-scotch',title:'Virginia ABC Monkey Shoulder Scotch product listing',type:'State control authority alternate-market reference',supports:'Virginia ABC lists 43% ABV and 86 proof, differing from this catalog’s 40% ABV and 80 proof reference. Check the actual served bottle; neither listing confirms the venue strength.',accessed:'2026-12-27',accessStatus:'retrieved'}),
 "ichiros-malt-grain-world-blended-whisky":Object.freeze({scopeLabel:"May 2018 WhiskyCast","kind":"sample","name":"Ichiro's Malt & Grain World Blended Whisky","family":"Whiskey","recordedAbv":46,"recordedProof":92,"abv":46.5,"url":"https://whiskycast.com/ratings/ichiros-malt-grain/","title":"WhiskyCast May 2018 Ichiro’s Malt & Grain reviewed sample","type":"Dated independent alternate-sample strength reference","supports":"The May 2018 review explicitly states 46.5% ABV for the reviewed Malt & Grain world blend, differing from the recorded 46% ABV / 92 proof reference. The review does not explicitly state proof. Check the actual served bottle; neither reference confirms venue strength.","accessed":"2026-12-27","accessStatus":"retrieved"}),
 "james-e-pepper-1776-rye-finished-in-sherry-casks":Object.freeze({scopeLabel:"April 2018 PXI","kind":"sample","name":"James E. Pepper 1776 Rye Finished in Sherry Casks","family":"Whiskey","recordedAbv":50,"recordedProof":100,"abv":46,"proof":92,"url":"https://modernthirst.com/2018/04/05/james-e-pepper-1776-sherry-finished-rye/","title":"ModernThirst April 5, 2018 James E. Pepper 1776 PXI review","type":"Dated independent alternate-sample strength reference","supports":"The April 5, 2018 PXI batch review explicitly states 92 proof / 46% ABV and names Pedro Ximenez and Oloroso finishing casks. This specific reviewed batch differs from the recorded 50% ABV / 100 proof. Check actual served bottle and batch; neither reference confirms venue strength.","accessed":"2026-12-27","accessStatus":"retrieved"}),
 "herradura-blanco":Object.freeze({scopeLabel:"producer Blanco 700 mL","kind":"label","name":"Herradura Blanco","family":"Spirit","recordedAbv":40,"recordedProof":80,"abv":46,"url":"https://www.herradura.com/wp-content/uploads/2024/08/Product-Blanco.png","title":"Herradura producer Blanco 700 mL bottle photograph","type":"Producer exact bottle-label strength reference","supports":"The exact Blanco Original 700 mL producer bottle image visibly shows 46% Alc. Vol. This is a producer label reference, not Silver, not generic footer strength, and not a verified venue bottle or serving. The pictured label does not explicitly state proof. Check actual served bottle and market before quoting.","accessed":"2026-12-27","accessStatus":"retrieved"})
});
export function getAlternateStrengthReference(entry){
  if(!entry||entry.duplicateOf||entry.menu?.status!=='listed'||!Object.hasOwn(ALTERNATE_STRENGTH_REFERENCES,entry.id))return null;
  const ref=ALTERNATE_STRENGTH_REFERENCES[entry.id];
  return entry.name===ref.name&&entry.family===ref.family&&entry.strength?.abv===ref.recordedAbv&&entry.strength?.proof===ref.recordedProof&&['reference-bottling','menu-and-secondary-reference'].includes(entry.strength?.confirmation)?ref:null;
}

export function getAlternateMarketStrengthReference(entry){
  const ref=getAlternateStrengthReference(entry);return ref?.kind==='market'?ref:null;
}

// Exact location-linked menu listing qualifiers, not current stock.
// Dated HTML evidence is separate from reference bottling identity.
const WHISKEY_MENU_AVAILABILITY=Object.freeze({
  "blantons-single-barrel-voodoo-private-barrel-selection":Object.freeze({"name":"Blanton's Single Barrel - Voodoo private barrel selection","kind":"limited","section":"Allocated Bourbons","menuRow":"Blanton’s (Voodoo Barrel)"}),
  "blantons-gold-edition":Object.freeze({"name":"Blanton's Gold Edition","kind":"limited","section":"Allocated Bourbons","menuRow":"Blanton’s Gold"}),
  "colonel-eh-taylor-jr-barrel-proof":Object.freeze({"name":"Colonel E.H. Taylor, Jr. Barrel Proof","kind":"limited","section":"Allocated Bourbons","menuRow":"Colonel E.H. Taylor – Barrel Proof"}),
  "colonel-eh-taylor-jr-small-batch":Object.freeze({"name":"Colonel E.H. Taylor, Jr. Small Batch","kind":"limited","section":"Allocated Bourbons","menuRow":"Colonel E.H. Taylor – Small Batch"}),
  "colonel-eh-taylor-jr-single-barrel":Object.freeze({"name":"Colonel E.H. Taylor, Jr. Single Barrel","kind":"limited","section":"Allocated Bourbons","menuRow":"Colonel E.H. Taylor – Single Barrel"}),
  "eagle-rare-10-year":Object.freeze({"name":"Eagle Rare 10 Year","kind":"limited","section":"Allocated Bourbons","menuRow":"Eagle Rare 10yr"}),
  "george-t-stagg":Object.freeze({"name":"George T. Stagg","kind":"limited","section":"Allocated Bourbons","menuRow":"George T. Stagg"}),
  "stagg-formerly-stagg-jr":Object.freeze({"name":"Stagg (formerly Stagg Jr.)","kind":"limited","section":"Allocated Bourbons","menuRow":"Stagg Jr."}),
  "straight-edge-bourbon":Object.freeze({"name":"Straight Edge Bourbon","kind":"limited","section":"Allocated Bourbons","menuRow":"Straight Edge"}),
  "wild-turkey-rare-breed":Object.freeze({"name":"Wild Turkey Rare Breed","kind":"limited","section":"Allocated Bourbons","menuRow":"Wild Turkey Rare Breed"}),
  "1792-small-batch":Object.freeze({"name":"1792 Small Batch","kind":"limited","section":"Kentucky Bourbons","menuRow":"1792 Bourbon – Small Batch"}),
  "bookers-bourbon":Object.freeze({"name":"Booker's Bourbon","kind":"limited","section":"Kentucky Bourbons","menuRow":"Booker’s"}),
  "old-fitzgerald-bottled-in-bond-19-year":Object.freeze({"name":"Old Fitzgerald Bottled-in-Bond 19 Year","kind":"limited","section":"Kentucky Bourbons","menuRow":"Old Fitzgerald 19yr"}),
  "auchentoshan-12-year":Object.freeze({"name":"Auchentoshan 12 Year","kind":"limited","section":"Canadian, Irish & Scotch Whiskey","menuRow":"Auchentoshan 12yr"}),
  "auchentoshan-18-year":Object.freeze({"name":"Auchentoshan 18 Year","kind":"limited","section":"Canadian, Irish & Scotch Whiskey","menuRow":"Auchentoshan 18yr"}),
  "proper-no-twelve":Object.freeze({"name":"Proper No. Twelve","kind":"limited","section":"Canadian, Irish & Scotch Whiskey","menuRow":"Proper 12"}),
  "elijah-craig-straight-rye":Object.freeze({"name":"Elijah Craig Straight Rye","kind":"limited","section":"Rye Whiskey","menuRow":"Elijah Craig Rye"}),
  "sazerac-18-year-rye":Object.freeze({"name":"Sazerac 18 Year Rye","kind":"limited","section":"Rye Whiskey","menuRow":"Sazerac 18 yr"}),
  "very-olde-st-nick-summer-rye":Object.freeze({"name":"Very Olde St. Nick Summer Rye","kind":"limited","section":"Rye Whiskey","menuRow":"Very Old St. Nick – Summer Rye"}),
  "very-olde-st-nick-8-year-rye":Object.freeze({"name":"Very Olde St. Nick 8 Year Rye","kind":"limited","section":"Rye Whiskey","menuRow":"Very Old St. Nick 8YR"}),
  "hakushu-12-year":Object.freeze({"name":"Hakushu 12 Year","kind":"limited","section":"Japanese Whiskey","menuRow":"Hakushu 12yr"}),
  "hibiki-17-year":Object.freeze({"name":"Hibiki 17 Year","kind":"limited","section":"Japanese Whiskey","menuRow":"Hibiki 17yr"}),
  "hibiki-21-year":Object.freeze({"name":"Hibiki 21 Year","kind":"limited","section":"Japanese Whiskey","menuRow":"Hibiki 21yr"}),
  "ichiros-malt-grain-world-blended-whisky":Object.freeze({"name":"Ichiro's Malt & Grain World Blended Whisky","kind":"limited","section":"Japanese Whiskey","menuRow":"Ichiro’s Malt & Grain"}),
  "nikka-taketsuru-pure-malt":Object.freeze({"name":"Nikka Taketsuru Pure Malt","kind":"limited","section":"Japanese Whiskey","menuRow":"Nikka – Taketsuru Pure Malt"}),
  "wl-weller-special-reserve":Object.freeze({"name":"W.L. Weller Special Reserve","kind":"supplies-last","section":"Pappy’s Stash","menuRow":"Weller Special Reserve"}),
  "wl-weller-antique-107":Object.freeze({"name":"W.L. Weller Antique 107","kind":"supplies-last","section":"Pappy’s Stash","menuRow":"Weller Antique 107"}),
  "old-rip-van-winkle-10-year":Object.freeze({"name":"Old Rip Van Winkle 10 Year","kind":"supplies-last","section":"Pappy’s Stash","menuRow":"Old Rip Van Winkle 10yr"}),
  "van-winkle-special-reserve-12-year-lot-b":Object.freeze({"name":"Van Winkle Special Reserve 12 Year Lot B","kind":"supplies-last","section":"Pappy’s Stash","menuRow":"Van Winkle 12yr – Lot B"}),
  "van-winkle-family-reserve-rye-13-year":Object.freeze({"name":"Van Winkle Family Reserve Rye 13 Year","kind":"supplies-last","section":"Pappy’s Stash","menuRow":"Van Winkle 13yr – Rye"}),
  "pappy-van-winkle-family-reserve-15-year":Object.freeze({"name":"Pappy Van Winkle Family Reserve 15 Year","kind":"supplies-last","section":"Pappy’s Stash","menuRow":"Pappy Van Winkle 15yr"}),
  "pappy-van-winkle-family-reserve-20-year":Object.freeze({"name":"Pappy Van Winkle Family Reserve 20 Year","kind":"supplies-last","section":"Pappy’s Stash","menuRow":"Pappy Van Winkle 20yr"}),
  "pappy-van-winkle-family-reserve-23-year":Object.freeze({"name":"Pappy Van Winkle Family Reserve 23 Year","kind":"supplies-last","section":"Pappy’s Stash","menuRow":"Pappy Van Winkle 23yr"}),
});
export function getWhiskeyMenuAvailabilityQualifier(entry){
  const row=entry&&Object.hasOwn(WHISKEY_MENU_AVAILABILITY,entry.id)?WHISKEY_MENU_AVAILABILITY[entry.id]:null;
  if(!row||entry.name!==row.name||entry.family!=='Whiskey'||entry.duplicateOf||entry.menu?.status!=='listed'||entry.menu?.sourceUrl!=='https://voodoobayou.com/menu/'||String(entry.menu.checkedAt||'')>'2026-12-27')return null;
  return {...row,checkedAt:'2026-12-27',sourceUrl:'https://voodoobayou.com/menu/'};
}

// Dec 29 location-linked HTML listing recheck; not identity, recipe, bottle, price or stock confirmation.
const BEVERAGE_LISTING_RECHECK=Object.freeze({
  "stella":Object.freeze({"name":"Stella Artois","family":"Beer","section":"Drafts","menuLabel":"Stella"}),
  "singin-in-havana":Object.freeze({"name":"Single in Havana","family":"Beer","section":"Drafts","menuLabel":"Single in Havana"}),
  "funky-buddha-floridian":Object.freeze({"name":"Funky Buddha Floridian","family":"Beer","section":"Drafts","menuLabel":"Funky Buddha Floridian"}),
  "abita-purple-haze":Object.freeze({"name":"Abita Purple Haze","family":"Beer","section":"Drafts","menuLabel":"Abita Purple Haze"}),
  "funky-buddha-hop-gun":Object.freeze({"name":"Funky Buddha Hop Gun","family":"Beer","section":"Drafts","menuLabel":"Funky Buddha Hop Gun"}),
  "spearfish-amber":Object.freeze({"name":"Spearfish Amber","family":"Beer","section":"Drafts","menuLabel":"Spearfish Amber"}),
  "la-fin-du-monde":Object.freeze({"name":"La Fin du Monde","family":"Beer","section":"Drafts","menuLabel":"La Fin du Monde"}),
  "voodoo-ranger":Object.freeze({"name":"Voodoo Ranger Juicy Haze IPA","family":"Beer","section":"Drafts","menuLabel":"Voodoo Ranger Juicy Haze IPA"}),
  "bud-light":Object.freeze({"name":"Bud Light","family":"Beer","section":"Bottles & Cans","menuLabel":"Bud Light"}),
  "michelob-ultra":Object.freeze({"name":"Michelob ULTRA","family":"Beer","section":"Bottles & Cans","menuLabel":"Michelob ULTRA"}),
  "corona-light":Object.freeze({"name":"Corona Light","family":"Beer","section":"Bottles & Cans","menuLabel":"Corona Light"}),
  "victory-golden-monkey":Object.freeze({"name":"Victory Golden Monkey","family":"Beer","section":"Bottles & Cans","menuLabel":"Victory Golden Monkey"}),
  "abita-andygator":Object.freeze({"name":"Abita AndyGator","family":"Beer","section":"Bottles & Cans","menuLabel":"Abita AndyGator"}),
  "high-noon-black-cherry":Object.freeze({"name":"High Noon Black Cherry Vodka Seltzer","family":"RTD","section":"Bottles & Cans","menuLabel":"High Noon Black Cherry"}),
  "vicki-vallencourt":Object.freeze({"name":"Vicki Vallencourt","family":"Mocktail","section":"Mocktails","menuLabel":"Vicki Vallencourt"}),
  "blackberry-lemonade":Object.freeze({"name":"Blackberry Lemonade","family":"Mocktail","section":"Mocktails","menuLabel":"Blackberry Lemonade"}),
  "iced-tea":Object.freeze({"name":"Iced Tea","family":"Soft Drink","section":"Non-Alcoholic","menuLabel":"Iced Tea / Southern Sweet Tea"}),
  "southern-sweet-tea":Object.freeze({"name":"Southern Sweet Tea","family":"Soft Drink","section":"Non-Alcoholic","menuLabel":"Iced Tea / Southern Sweet Tea"}),
  "bottled-coca-cola":Object.freeze({"name":"Coca-Cola Original Taste (bottled service)","family":"Soft Drink","section":"Non-Alcoholic","menuLabel":"Bottled Coca-Cola"}),
  "abita-root-beer":Object.freeze({"name":"Abita Root Beer","family":"Soft Drink","section":"Non-Alcoholic","menuLabel":"Abita Root Beer"}),
  "aqua-panna":Object.freeze({"name":"Acqua Panna Natural Spring Water","family":"Water","section":"Non-Alcoholic","menuLabel":"Acqua Panna"}),
  "san-pellegrino":Object.freeze({"name":"S.Pellegrino Sparkling Natural Mineral Water","family":"Water","section":"Non-Alcoholic","menuLabel":"San Pellegrino"}),
  "red-bull":Object.freeze({"name":"Red Bull Energy Drink","family":"Soft Drink","section":"Non-Alcoholic","menuLabel":"Red Bull"}),
  "sugar-free-red-bull":Object.freeze({"name":"Red Bull Sugarfree","family":"Soft Drink","section":"Non-Alcoholic","menuLabel":"Sugar-free Red Bull"}),
  "red-bull-watermelon":Object.freeze({"name":"Red Bull Watermelon","family":"Soft Drink","section":"Non-Alcoholic","menuLabel":"Red Bull Watermelon"}),
  "beeker":Object.freeze({"name":"The Seeker Pinot Noir","family":"Wine","section":"Wine List · Reds","menuLabel":"Seeker Pinot Noir"}),
  "meiomi":Object.freeze({"name":"Meiomi Pinot Noir","family":"Wine","section":"Wine List · Reds","menuLabel":"Meiomi Pinot Noir"}),
  "eric-louis-pinot-noir":Object.freeze({"name":"Eric Louis Pinot Noir","family":"Wine","section":"Wine List · Reds","menuLabel":"Eric Louis Pinot Noir"}),
  "belle-glos-clark-telephone":Object.freeze({"name":"Belle Glos Clark & Telephone Pinot Noir","family":"Wine","section":"Wine List · Reds","menuLabel":"Belle Glos Clark & Telephone"}),
  "sterling-vintners":Object.freeze({"name":"Sterling Vintner's Collection Merlot","family":"Wine","section":"Wine List · Reds","menuLabel":"Sterling Vintners Merlot"}),
  "terrazas":Object.freeze({"name":"Terrazas de los Andes Altos del Plata Malbec","family":"Wine","section":"Wine List · Reds","menuLabel":"Terrazas Altos del Plata Malbec"}),
  "boneshaker":Object.freeze({"name":"Boneshaker Old Vine Zinfandel","family":"Wine","section":"Wine List · Reds","menuLabel":"Boneshaker Zinfandel"}),
  "8-years-in-the-desert":Object.freeze({"name":"Orin Swift 8 Years in the Desert","family":"Wine","section":"Wine List · Reds","menuLabel":"8 Years in the Desert"}),
  "abstract":Object.freeze({"name":"Orin Swift Abstract","family":"Wine","section":"Wine List · Reds","menuLabel":"Abstract red blend"}),
  "3-finger-jack":Object.freeze({"name":"Three Finger Jack East Side Ridge Cabernet Sauvignon","family":"Wine","section":"Wine List · Reds","menuLabel":"3 Finger Jack Cabernet"}),
  "josh-cellars":Object.freeze({"name":"Josh Cellars Cabernet Sauvignon","family":"Wine","section":"Wine List · Reds","menuLabel":"Josh Cellars Cabernet"}),
  "martin-ray":Object.freeze({"name":"Martin Ray Cabernet Sauvignon","family":"Wine","section":"Wine List · Reds","menuLabel":"Martin Ray Cabernet"}),
  "mise-en-place":Object.freeze({"name":"Textbook 'Mise en Place' Oakville Cabernet Sauvignon","family":"Wine","section":"Wine List · Reds","menuLabel":"Mise en Place Cabernet"}),
  "silver-oak":Object.freeze({"name":"Silver Oak Alexander Valley Cabernet Sauvignon","family":"Wine","section":"Wine List · Reds","menuLabel":"Silver Oak Alexander Valley Cabernet"}),
  "caymus":Object.freeze({"name":"Caymus Napa Valley Cabernet Sauvignon","family":"Wine","section":"Wine List · Reds","menuLabel":"Caymus Napa Valley Cabernet"}),
  "darioush":Object.freeze({"name":"Darioush Signature Cabernet Sauvignon","family":"Wine","section":"Wine List · Reds","menuLabel":"Darioush Napa Valley Cabernet"}),
  "thomas-schmitt":Object.freeze({"name":"Thomas Schmitt Riesling","family":"Wine","section":"Wine List · Whites","menuLabel":"Thomas Schmitt Riesling"}),
  "fleurs-de-prairie":Object.freeze({"name":"Fleurs de Prairie Rose","family":"Wine","section":"Wine List · Whites","menuLabel":"Fleurs de Prairie Rosé"}),
  "whispering-angel":Object.freeze({"name":"Whispering Angel Rose","family":"Wine","section":"Wine List · Whites","menuLabel":"Whispering Angel Rosé"}),
  "cave-de-lugny-les-charmes":Object.freeze({"name":"Cave de Lugny Macon-Lugny 'Les Charmes' Chardonnay","family":"Wine","section":"Wine List · Whites","menuLabel":"Cave de Lugny Les Charmes"}),
  "proverb":Object.freeze({"name":"Proverb Chardonnay California","family":"Wine","section":"Wine List · Whites","menuLabel":"Proverb Chardonnay"}),
  "chalk-hill":Object.freeze({"name":"Chalk Hill Chardonnay","family":"Wine","section":"Wine List · Whites","menuLabel":"Chalk Hill Chardonnay"}),
  "barone-fini":Object.freeze({"name":"Barone Fini Pinot Grigio","family":"Wine","section":"Wine List · Whites","menuLabel":"Barone Fini Pinot Grigio"}),
  "santa-margherita":Object.freeze({"name":"Santa Margherita Pinot Grigio","family":"Wine","section":"Wine List · Whites","menuLabel":"Santa Margherita Pinot Grigio"}),
  "kim-crawford":Object.freeze({"name":"Kim Crawford Sauvignon Blanc","family":"Wine","section":"Wine List · Whites","menuLabel":"Kim Crawford Sauvignon Blanc"}),
  "wither-hills":Object.freeze({"name":"Wither Hills Sauvignon Blanc","family":"Wine","section":"Wine List · Whites","menuLabel":"Wither Hills Sauvignon Blanc"}),
  "far-niente":Object.freeze({"name":"Far Niente Chardonnay","family":"Wine","section":"Wine List · Whites","menuLabel":"Far Niente Chardonnay"}),
  "mannequin":Object.freeze({"name":"Orin Swift Mannequin Chardonnay","family":"Wine","section":"Wine List · Whites","menuLabel":"Mannequin white blend"}),
  "laurent-perrier-brut-champagne":Object.freeze({"name":"Laurent-Perrier La Cuvee Brut Champagne NV","family":"Wine","section":"Wine List · Bubbles","menuLabel":"Laurent-Perrier Brut Champagne"}),
  "opera-prima":Object.freeze({"name":"Opera Prima Brut Sparkling Wine","family":"Wine","section":"Wine List · Bubbles","menuLabel":"Opera Prima sparkling wine"}),
  "perrier-jouet":Object.freeze({"name":"Perrier-Jouet Grand Brut Champagne NV","family":"Wine","section":"Wine List · Bubbles","menuLabel":"Perrier-Jouët Brut Champagne"}),
  "taittinger":Object.freeze({"name":"Taittinger Brut Reserve Champagne NV","family":"Wine","section":"Wine List · Bubbles","menuLabel":"Taittinger Brut Champagne"}),
  "veuve-clicquot-yellow-label":Object.freeze({"name":"Veuve Clicquot Yellow Label Brut Champagne NV","family":"Wine","section":"Wine List · Bubbles","menuLabel":"Veuve Clicquot Yellow Label"}),
  "veuve-clicquot-rose":Object.freeze({"name":"Veuve Clicquot Rose Brut Champagne NV","family":"Wine","section":"Wine List · Bubbles","menuLabel":"Veuve Clicquot Rosé"}),
  "laurent-perrier-rose-brut":Object.freeze({"name":"Laurent-Perrier Cuvee Rose Brut Champagne NV","family":"Wine","section":"Wine List · Bubbles","menuLabel":"Laurent-Perrier Rosé Brut"}),
  "moet-chandon":Object.freeze({"name":"Moet & Chandon Imperial Brut Champagne NV","family":"Wine","section":"Wine List · Bubbles","menuLabel":"Moët & Chandon Brut Champagne"}),
  "black-magic-lemonade":Object.freeze({"name":"Black Magic Lemonade","family":"Cocktail","section":"Cocktails","menuLabel":"Black Magic Lemonade"}),
  "saint-vallencourt":Object.freeze({"name":"Saint Vallencourt","family":"Cocktail","section":"Cocktails","menuLabel":"Saint Vallencourt"}),
  "verdita":Object.freeze({"name":"Verdita","family":"Cocktail","section":"Cocktails","menuLabel":"Verdita"}),
  "gris-gris-rita":Object.freeze({"name":"Gris-Gris Rita","family":"Cocktail","section":"Cocktails","menuLabel":"Gris-Gris Rita"}),
  "jameoretto-sour":Object.freeze({"name":"Jameo’retto Sour","family":"Cocktail","section":"Cocktails","menuLabel":"Jameo’retto Sour"}),
  "snake-oil-saloon":Object.freeze({"name":"Snake Oil Salesman","family":"Cocktail","section":"Cocktails","menuLabel":"Snake Oil Salesman"}),
  "blanche-devereaux-vol-3":Object.freeze({"name":"Blanche Devereaux Vol. 3","family":"Cocktail","section":"Cocktails","menuLabel":"Blanche Devereaux Vol. 3"}),
  "lavender-love":Object.freeze({"name":"Lavender Love Spell","family":"Cocktail","section":"Cocktails","menuLabel":"Lavender Love Spell"}),
  "bourbon-peach-tea":Object.freeze({"name":"Bourbon Peach Tea","family":"Cocktail","section":"Cocktails","menuLabel":"Bourbon Peach Tea"}),
  "the-mixtress":Object.freeze({"name":"The Mistress","family":"Cocktail","section":"Cocktails","menuLabel":"The Mistress"}),
  "turbo-lover-espresso-martini":Object.freeze({"name":"Turbo Lover Espresso Martini","family":"Cocktail","section":"Cocktails / After-Dinner Drinks","menuLabel":"Turbo Lover Espresso Martini"}),
  "the-grinch":Object.freeze({"name":"The Grinch","family":"Cocktail","section":"Cocktails · Seasonal","menuLabel":"The Grinch (holiday listing)"}),
  "voodoo-smoked-old-fashioned":Object.freeze({"name":"Voodoo Smoked Old Fashioned","family":"Cocktail","section":"Spirit Forward","menuLabel":"Voodoo Smoked Old Fashioned"}),
  "espresso-old-fashioned":Object.freeze({"name":"Espresso Old Fashioned","family":"Cocktail","section":"Spirit Forward","menuLabel":"Espresso Old Fashioned"}),
  "fortunate-son":Object.freeze({"name":"Fortunate Son","family":"Cocktail","section":"Spirit Forward","menuLabel":"Fortunate Son"}),
  "blantons-private-barrel-old-fashioned":Object.freeze({"name":"Voodoo Private Barrel Old Fashioned","family":"Cocktail","section":"Spirit Forward","menuLabel":"Voodoo Private Barrel Old Fashioned"}),
  "frozen-bourbon-milk-punch":Object.freeze({"name":"Frozen Bourbon Milk Punch","family":"Cocktail","section":"Frozen Cocktails / After-Dinner Drinks","menuLabel":"Frozen Bourbon Milk Punch"}),
  "frozen-hurricane":Object.freeze({"name":"Frozen Hurricane","family":"Cocktail","section":"Frozen Cocktails","menuLabel":"Frozen Hurricane"}),
  "the-big-lebowski":Object.freeze({"name":"The Big Lebowski","family":"Cocktail","section":"After-Dinner Drinks","menuLabel":"The Big Lebowski"}),
  "grasshopper":Object.freeze({"name":"Grasshopper","family":"Cocktail","section":"After-Dinner Drinks","menuLabel":"Grasshopper"}),
  "hooo-lawd":Object.freeze({"name":"Hooo Lawd","family":"Cocktail","section":"After-Dinner Drinks","menuLabel":"Hooo Lawd"}),
  "shakeys-cajun-bloody-mary":Object.freeze({"name":"Shakey's Cajun Bloody Mary","family":"Cocktail","section":"Brunch · Cocktails","menuLabel":"Shakey's Cajun Bloody Mary"}),
  "breakfast-old-fashioned":Object.freeze({"name":"Breakfast Old Fashioned","family":"Cocktail","section":"Brunch · Cocktails","menuLabel":"Breakfast Old Fashioned"}),
  "bottomless-mimosa":Object.freeze({"name":"Mimosa","family":"Cocktail","section":"Brunch · Bottomless","menuLabel":"Bottomless Mimosas"}),
  "boujie-mimosa":Object.freeze({"name":"Boujie Mimosa","family":"Cocktail","section":"Brunch · Bottomless","menuLabel":"Boujie Bottomless"}),
  "endless-bloody-mary":Object.freeze({"name":"Endless Bloody Mary","family":"Cocktail","section":"Brunch · Bottomless","menuLabel":"Endless Bloody Marys"}),
  "bellini":Object.freeze({"name":"Bellini","family":"Cocktail","section":"Brunch · Bubbles","menuLabel":"Bellini"}),
  "aperol-spritz":Object.freeze({"name":"Aperol Spritz","family":"Cocktail","section":"Brunch · Bubbles","menuLabel":"Aperol Spritz"}),
  "happy-hour-margarita":Object.freeze({"name":"Happy Hour Margarita","family":"Cocktail","section":"Happy Hour only · Cocktails","menuLabel":"Happy Hour Margarita"}),
  "house-old-fashioned":Object.freeze({"name":"Old Fashioned","family":"Cocktail","section":"Happy Hour only · Old Fashioneds","menuLabel":"Old Fashioned"}),
  "belvedere-organic-vodka":Object.freeze({"name":"Belvedere Organic Vodka","family":"Spirit","category":"Vodka","section":"Spirits · Vodka","menuLabel":"Belvedere"}),
  "chopin-potato-vodka":Object.freeze({"name":"Chopin Potato Vodka","family":"Spirit","category":"Vodka","section":"Spirits · Vodka","menuLabel":"Chopin"}),
  "grey-goose-vodka":Object.freeze({"name":"Grey Goose Vodka","family":"Spirit","category":"Vodka","section":"Spirits · Vodka","menuLabel":"Grey Goose"}),
  "svedka-vodka":Object.freeze({"name":"SVEDKA Vodka","family":"Spirit","category":"Vodka","section":"Spirits · Vodka","menuLabel":"Svedka"}),
  "ketel-one-vodka":Object.freeze({"name":"Ketel One Vodka","family":"Spirit","category":"Vodka","section":"Spirits · Vodka","menuLabel":"Ketel One"}),
  "skyy-vodka":Object.freeze({"name":"SKYY Vodka","family":"Spirit","category":"Vodka","section":"Spirits · Vodka","menuLabel":"Skyy"}),
  "elit-vodka-by-stoli":Object.freeze({"name":"elit Vodka by Stoli","family":"Spirit","category":"Vodka","section":"Spirits · Vodka","menuLabel":"Stoli Elite"}),
  "stoli-vanil":Object.freeze({"name":"Stoli Vanil","family":"Spirit","category":"Vodka","section":"Spirits · Vodka","menuLabel":"Stoli Vanilla"}),
  "titos-handmade-vodka":Object.freeze({"name":"Tito's Handmade Vodka","family":"Spirit","category":"Vodka","section":"Spirits · Vodka","menuLabel":"Tito's Handmade"}),
  "wheatley-vodka":Object.freeze({"name":"Wheatley Vodka","family":"Spirit","category":"Vodka","section":"Spirits · Vodka","menuLabel":"Wheatley"}),
  "aviation-american-gin":Object.freeze({"name":"Aviation American Gin","family":"Spirit","category":"Gin","section":"Spirits · Gin","menuLabel":"Aviation"}),
  "beefeater-london-dry-gin":Object.freeze({"name":"Beefeater London Dry Gin","family":"Spirit","category":"Gin","section":"Spirits · Gin","menuLabel":"Beefeater"}),
  "empress-1908-indigo-gin":Object.freeze({"name":"Empress 1908 Indigo Gin","family":"Spirit","category":"Gin","section":"Spirits · Gin","menuLabel":"Empress"}),
  "gray-whale-gin":Object.freeze({"name":"Gray Whale Gin","family":"Spirit","category":"Gin","section":"Spirits · Gin","menuLabel":"Gray Whale Gin"}),
  "hendricks-gin":Object.freeze({"name":"Hendrick's Gin","family":"Spirit","category":"Gin","section":"Spirits · Gin","menuLabel":"Hendrick's"}),
  "monkey-47-schwarzwald-dry-gin":Object.freeze({"name":"Monkey 47 Schwarzwald Dry Gin","family":"Spirit","category":"Gin","section":"Spirits · Gin","menuLabel":"Monkey 47"}),
  "sipsmith-london-dry-gin":Object.freeze({"name":"Sipsmith London Dry Gin","family":"Spirit","category":"Gin","section":"Spirits · Gin","menuLabel":"Sipsmith"}),
  "st-george-botanivore":Object.freeze({"name":"St. George Botanivore","family":"Spirit","category":"Gin","section":"Spirits · Gin","menuLabel":"St. George Botanivore"}),
  "st-george-terroir-gin":Object.freeze({"name":"St. George Terroir Gin","family":"Spirit","category":"Gin","section":"Spirits · Gin","menuLabel":"St. George Terroir"}),
  "the-botanist-islay-dry-gin":Object.freeze({"name":"The Botanist Islay Dry Gin","family":"Spirit","category":"Gin","section":"Spirits · Gin","menuLabel":"The Botanist"}),
  "tequila-avion-reserva-44":Object.freeze({"name":"Tequila Avión Reserva 44","family":"Spirit","category":"Tequila","section":"Spirits · Tequila","menuLabel":"Avión 44"}),
  "casamigos-blanco":Object.freeze({"name":"Casamigos Blanco","family":"Spirit","category":"Tequila","section":"Spirits · Tequila","menuLabel":"Casamigos Silver"}),
  "casamigos-reposado":Object.freeze({"name":"Casamigos Reposado","family":"Spirit","category":"Tequila","section":"Spirits · Tequila","menuLabel":"Casamigos Reposado"}),
  "casamigos-anejo":Object.freeze({"name":"Casamigos Añejo","family":"Spirit","category":"Tequila","section":"Spirits · Tequila","menuLabel":"Casamigos Añejo"}),
  "clase-azul-tequila-reposado":Object.freeze({"name":"Clase Azul Tequila Reposado","family":"Spirit","category":"Tequila","section":"Spirits · Tequila","menuLabel":"Clase Azul Reposado"}),
  "clase-azul-tequila-plata":Object.freeze({"name":"Clase Azul Tequila Plata","family":"Spirit","category":"Tequila","section":"Spirits · Tequila","menuLabel":"Clase Azul Plata"}),
  "corazon-tequila-blanco":Object.freeze({"name":"Corazón Tequila Blanco","family":"Spirit","category":"Tequila","section":"Spirits · Tequila","menuLabel":"Corazon Silver"}),
  "don-fulano-blanco":Object.freeze({"name":"Don Fulano Blanco","family":"Spirit","category":"Tequila","section":"Spirits · Tequila","menuLabel":"Don Fulano Blanco"}),
  "don-fulano-reposado":Object.freeze({"name":"Don Fulano Reposado","family":"Spirit","category":"Tequila","section":"Spirits · Tequila","menuLabel":"Don Fulano Reposado"}),
  "don-fulano-anejo":Object.freeze({"name":"Don Fulano Añejo","family":"Spirit","category":"Tequila","section":"Spirits · Tequila","menuLabel":"Don Fulano Añejo"}),
  "don-julio-blanco":Object.freeze({"name":"Don Julio Blanco","family":"Spirit","category":"Tequila","section":"Spirits · Tequila","menuLabel":"Don Julio Blanco"}),
  "don-julio-reposado":Object.freeze({"name":"Don Julio Reposado","family":"Spirit","category":"Tequila","section":"Spirits · Tequila","menuLabel":"Don Julio Reposado"}),
  "don-julio-70-cristalino":Object.freeze({"name":"Don Julio 70 Cristalino","family":"Spirit","category":"Tequila","section":"Spirits · Tequila","menuLabel":"Don Julio 70 Cristalino"}),
  "don-julio-1942":Object.freeze({"name":"Don Julio 1942","family":"Spirit","category":"Tequila","section":"Spirits · Tequila","menuLabel":"Don Julio 1942"}),
  "espolon-blanco":Object.freeze({"name":"Espolòn Blanco","family":"Spirit","category":"Tequila","section":"Spirits · Tequila","menuLabel":"Espolòn"}),
  "fortaleza-blanco":Object.freeze({"name":"Fortaleza Blanco","family":"Spirit","category":"Tequila","section":"Spirits · Tequila","menuLabel":"Fortaleza Silver"}),
  "fortaleza-reposado":Object.freeze({"name":"Fortaleza Reposado","family":"Spirit","category":"Tequila","section":"Spirits · Tequila","menuLabel":"Fortaleza Reposado"}),
  "fortaleza-anejo":Object.freeze({"name":"Fortaleza Añejo","family":"Spirit","category":"Tequila","section":"Spirits · Tequila","menuLabel":"Fortaleza Añejo"}),
  "ghost-blanco-tequila":Object.freeze({"name":"Ghost Tequila — expression unconfirmed","family":"Spirit","category":"Tequila","section":"Spirits · Tequila","menuLabel":"Ghost Tequila"}),
  "herradura-blanco":Object.freeze({"name":"Herradura Blanco","family":"Spirit","category":"Tequila","section":"Spirits · Tequila","menuLabel":"Herradura Blanco"}),
  "herradura-reposado":Object.freeze({"name":"Herradura Reposado","family":"Spirit","category":"Tequila","section":"Spirits · Tequila","menuLabel":"Herradura Reposado"}),
  "herradura-anejo":Object.freeze({"name":"Herradura Añejo","family":"Spirit","category":"Tequila","section":"Spirits · Tequila","menuLabel":"Herradura Añejo"}),
  "patron-silver":Object.freeze({"name":"PATRÓN Silver","family":"Spirit","category":"Tequila","section":"Spirits · Tequila","menuLabel":"Patrón Silver"}),
  "patron-extra-anejo":Object.freeze({"name":"PATRÓN Extra Añejo","family":"Spirit","category":"Tequila","section":"Spirits · Tequila","menuLabel":"Patrón Extra Añejo"}),
  "siete-leguas-blanco":Object.freeze({"name":"Siete Leguas Blanco","family":"Spirit","category":"Tequila","section":"Spirits · Tequila","menuLabel":"Siete Leguas Silver"}),
  "siete-leguas-reposado":Object.freeze({"name":"Siete Leguas Reposado","family":"Spirit","category":"Tequila","section":"Spirits · Tequila","menuLabel":"Siete Leguas Reposado"}),
  "siete-leguas-anejo":Object.freeze({"name":"Siete Leguas Añejo","family":"Spirit","category":"Tequila","section":"Spirits · Tequila","menuLabel":"Siete Leguas Añejo"}),
  "tapatio-reposado":Object.freeze({"name":"Tapatio Reposado","family":"Spirit","category":"Tequila","section":"Spirits · Tequila","menuLabel":"Tapatio Reposado"}),
  "teremana-blanco":Object.freeze({"name":"Teremana Blanco","family":"Spirit","category":"Tequila","section":"Spirits · Tequila","menuLabel":"Teremana Blanco"}),
  "teremana-reposado":Object.freeze({"name":"Teremana Reposado","family":"Spirit","category":"Tequila","section":"Spirits · Tequila","menuLabel":"Teremana Reposado"}),
  "casa-san-matias-gran-reserva-extra-anejo":Object.freeze({"name":"Casa San Matías Gran Reserva Extra Añejo","family":"Spirit","category":"Tequila","section":"Spirits · Tequila","menuLabel":"San Matias Extra Añejo"}),
  "casamigos-mezcal-joven":Object.freeze({"name":"Casamigos Mezcal Joven","family":"Spirit","category":"Mezcal","section":"Spirits · Mezcal","menuLabel":"Casamigos"}),
  "del-maguey-chichicapa":Object.freeze({"name":"Del Maguey Chichicapa","family":"Spirit","category":"Mezcal","section":"Spirits · Mezcal","menuLabel":"Del Maguey Chichicapa"}),
  "del-maguey-tobala":Object.freeze({"name":"Del Maguey Tobalá","family":"Spirit","category":"Mezcal","section":"Spirits · Mezcal","menuLabel":"Del Maguey Tobala"}),
  "del-maguey-vida":Object.freeze({"name":"Del Maguey Vida","family":"Spirit","category":"Mezcal","section":"Spirits · Mezcal","menuLabel":"Del Maguey Vida"}),
  "los-vecinos-del-campo-espadin":Object.freeze({"name":"Los Vecinos del Campo Espadín","family":"Spirit","category":"Mezcal","section":"Spirits · Mezcal","menuLabel":"Los Vecinos"}),
  "appleton-estate-12-year-old-rare-casks":Object.freeze({"name":"Appleton Estate 12 Year Old Rare Casks","family":"Spirit","category":"Rum","section":"Spirits · Rum","menuLabel":"Appleton Reserve 12"}),
  "bacardi-superior-rum":Object.freeze({"name":"BACARDÍ Superior Rum","family":"Spirit","category":"Rum","section":"Spirits · Rum","menuLabel":"Bacardi"}),
  "brugal-anejo":Object.freeze({"name":"Brugal Añejo","family":"Spirit","category":"Rum","section":"Spirits · Rum","menuLabel":"Brugal"}),
  "captain-morgan-original-spiced-rum":Object.freeze({"name":"Captain Morgan Original Spiced Rum","family":"Spirit","category":"Rum","section":"Spirits · Rum","menuLabel":"Captain Morgan"}),
  "rhum-clement-canne-bleue":Object.freeze({"name":"Rhum Clément Canne Bleue","family":"Spirit","category":"Rum","section":"Spirits · Rum","menuLabel":"Clement Canne Bleue"}),
  "cruzan-black-strap-rum":Object.freeze({"name":"Cruzan Black Strap Rum","family":"Spirit","category":"Rum","section":"Spirits · Rum","menuLabel":"Cruzan Black Strap"}),
  "diplomatico-reserva-exclusiva":Object.freeze({"name":"Diplomático Reserva Exclusiva","family":"Spirit","category":"Rum","section":"Spirits · Rum","menuLabel":"Diplomático Reserva Exclusiva"}),
  "goslings-black-seal-rum":Object.freeze({"name":"Goslings Black Seal Rum","family":"Spirit","category":"Rum","section":"Spirits · Rum","menuLabel":"Goslings Black Seal"}),
  "planteray-3-stars":Object.freeze({"name":"Planteray 3 Stars","family":"Spirit","category":"Rum","section":"Spirits · Rum","menuLabel":"Plantation 3 Star"}),
  "planteray-original-dark":Object.freeze({"name":"Planteray Original Dark","family":"Spirit","category":"Rum","section":"Spirits · Rum","menuLabel":"Plantation Original Dark"}),
  "planteray-stiggins-fancy-pineapple":Object.freeze({"name":"Planteray Stiggins’ Fancy Pineapple","family":"Spirit","category":"Rum","section":"Spirits · Rum","menuLabel":"Plantation Pineapple"}),
  "the-real-mccoy-5-year-aged-rum":Object.freeze({"name":"The Real McCoy 5 Year Aged Rum","family":"Spirit","category":"Rum","section":"Spirits · Rum","menuLabel":"Real McCoy 5 yr"}),
  "ron-zacapa-no-23":Object.freeze({"name":"Ron Zacapa No. 23","family":"Spirit","category":"Rum","section":"Spirits · Rum","menuLabel":"Ron Zacapa Centenario"}),
  "santa-teresa-1796":Object.freeze({"name":"Santa Teresa 1796","family":"Spirit","category":"Rum","section":"Spirits · Rum","menuLabel":"Santa Teresa 1796"}),
  "sailor-jerry-spiced-rum":Object.freeze({"name":"Sailor Jerry Spiced Rum","family":"Spirit","category":"Rum","section":"Spirits · Rum","menuLabel":"Sailor Jerry’s"}),
  "wray-nephew-white-overproof-rum":Object.freeze({"name":"Wray & Nephew White Overproof Rum","family":"Spirit","category":"Rum","section":"Spirits · Rum","menuLabel":"Wray & Nephew Overproof"}),
  "amaro-di-angostura":Object.freeze({"name":"Amaro di ANGOSTURA","family":"Spirit","category":"Aperitif","section":"Spirits · Aperitifs","menuLabel":"Amaro di Angostura"}),
  "amaro-montenegro":Object.freeze({"name":"Amaro Montenegro","family":"Spirit","category":"Aperitif","section":"Spirits · Aperitifs","menuLabel":"Amaro Montenegro"}),
  "amaro-nonino-quintessentia":Object.freeze({"name":"Amaro Nonino Quintessentia","family":"Spirit","category":"Aperitif","section":"Spirits · Aperitifs","menuLabel":"Amaro Nonino"}),
  "aperol":Object.freeze({"name":"Aperol","family":"Spirit","category":"Aperitif","section":"Spirits · Aperitifs","menuLabel":"Aperol"}),
  "campari":Object.freeze({"name":"Campari","family":"Spirit","category":"Aperitif","section":"Spirits · Aperitifs","menuLabel":"Campari"}),
  "green-chartreuse":Object.freeze({"name":"Green Chartreuse","family":"Spirit","category":"Aperitif","section":"Spirits · Aperitifs","menuLabel":"Chartreuse Green"}),
  "yellow-chartreuse":Object.freeze({"name":"Yellow Chartreuse","family":"Spirit","category":"Aperitif","section":"Spirits · Aperitifs","menuLabel":"Chartreuse Yellow"}),
  "cointreau-lunique":Object.freeze({"name":"Cointreau L’Unique","family":"Spirit","category":"Aperitif","section":"Spirits · Aperitifs","menuLabel":"Cointreau"}),
  "cynar-70-proof":Object.freeze({"name":"Cynar 70 Proof","family":"Spirit","category":"Aperitif","section":"Spirits · Aperitifs","menuLabel":"Cynar 70"}),
  "fernet-branca":Object.freeze({"name":"Fernet-Branca","family":"Spirit","category":"Aperitif","section":"Spirits · Aperitifs","menuLabel":"Fernet-Branca"}),
  "branca-menta":Object.freeze({"name":"Branca Menta","family":"Spirit","category":"Aperitif","section":"Spirits · Aperitifs","menuLabel":"Fernet-Menta"}),
  "grand-marnier-cordon-rouge":Object.freeze({"name":"Grand Marnier Cordon Rouge","family":"Spirit","category":"Aperitif","section":"Spirits · Aperitifs","menuLabel":"Grand Marnier"}),
  "licor-43-original":Object.freeze({"name":"Licor 43 Original","family":"Spirit","category":"Aperitif","section":"Spirits · Aperitifs","menuLabel":"Licor 43"}),
  "luxardo-amaretto-di-saschira":Object.freeze({"name":"Luxardo Amaretto di Saschira","family":"Spirit","category":"Aperitif","section":"Spirits · Aperitifs","menuLabel":"Luxardo Amaretto"}),
  "luxardo-maraschino-originale":Object.freeze({"name":"Luxardo Maraschino Originale","family":"Spirit","category":"Aperitif","section":"Spirits · Aperitifs","menuLabel":"Luxardo Maraschino"}),
  "pernod-absinthe-superieure":Object.freeze({"name":"Pernod Absinthe Supérieure","family":"Spirit","category":"Aperitif","section":"Spirits · Aperitifs","menuLabel":"Pernod Absinthe"}),
  "pimms-no-1-cup":Object.freeze({"name":"Pimm’s No. 1 Cup","family":"Spirit","category":"Aperitif","section":"Spirits · Aperitifs","menuLabel":"Pimm’s No. 1"}),
  "stgermain-elderflower-liqueur":Object.freeze({"name":"St‑Germain Elderflower Liqueur","family":"Spirit","category":"Aperitif","section":"Spirits · Aperitifs","menuLabel":"St-Germain Elderflower"}),
  "auchentoshan-12-year":Object.freeze({"name":"Auchentoshan 12 Year","family":"Whiskey","category":"Scotch whisky","section":"Canadian, Irish & Scotch Whiskey","menuLabel":"Auchentoshan 12yr","menuMarker":"limited"}),
  "auchentoshan-18-year":Object.freeze({"name":"Auchentoshan 18 Year","family":"Whiskey","category":"Scotch whisky","section":"Canadian, Irish & Scotch Whiskey","menuLabel":"Auchentoshan 18yr","menuMarker":"limited"}),
  "chivas-regal-12-year":Object.freeze({"name":"Chivas Regal 12 Year","family":"Whiskey","category":"Scotch whisky","section":"Canadian, Irish & Scotch Whiskey","menuLabel":"Chivas 12yr"}),
  "compass-box-peat-monster":Object.freeze({"name":"Compass Box Peat Monster","family":"Whiskey","category":"Scotch whisky","section":"Canadian, Irish & Scotch Whiskey","menuLabel":"Compass Box Peat Monster"}),
  "crown-royal-deluxe":Object.freeze({"name":"Crown Royal Deluxe","family":"Whiskey","category":"Canadian whisky","section":"Canadian, Irish & Scotch Whiskey","menuLabel":"Crown Royal"}),
  "the-glenlivet-12-year":Object.freeze({"name":"The Glenlivet 12 Year","family":"Whiskey","category":"Scotch whisky","section":"Canadian, Irish & Scotch Whiskey","menuLabel":"Glenlivet 12yr"}),
  "the-glenlivet-14-year-cognac-cask-selection":Object.freeze({"name":"The Glenlivet 14 Year Cognac Cask Selection","family":"Whiskey","category":"Scotch whisky","section":"Canadian, Irish & Scotch Whiskey","menuLabel":"Glenlivet 14yr"}),
  "the-glenlivet-18-year":Object.freeze({"name":"The Glenlivet 18 Year","family":"Whiskey","category":"Scotch whisky","section":"Canadian, Irish & Scotch Whiskey","menuLabel":"Glenlivet 18yr"}),
  "green-spot":Object.freeze({"name":"Green Spot","family":"Whiskey","category":"Irish whiskey","section":"Canadian, Irish & Scotch Whiskey","menuLabel":"Green Spot"}),
  "jameson-black-barrel":Object.freeze({"name":"Jameson Black Barrel","family":"Whiskey","category":"Irish whiskey","section":"Canadian, Irish & Scotch Whiskey","menuLabel":"Jameson – Black Barrel"}),
  "jameson-caskmates-ipa-edition":Object.freeze({"name":"Jameson Caskmates IPA Edition","family":"Whiskey","category":"Irish whiskey","section":"Canadian, Irish & Scotch Whiskey","menuLabel":"Jameson – Caskmates IPA"}),
  "jameson-caskmates-stout-edition":Object.freeze({"name":"Jameson Caskmates Stout Edition","family":"Whiskey","category":"Irish whiskey","section":"Canadian, Irish & Scotch Whiskey","menuLabel":"Jameson – Caskmates Stout"}),
  "lagavulin-16-year":Object.freeze({"name":"Lagavulin 16 Year","family":"Whiskey","category":"Scotch whisky","section":"Canadian, Irish & Scotch Whiskey","menuLabel":"Lagavulin 16yr"}),
  "laphroaig-10-year":Object.freeze({"name":"Laphroaig 10 Year","family":"Whiskey","category":"Scotch whisky","section":"Canadian, Irish & Scotch Whiskey","menuLabel":"Laphroaig 10yr"}),
  "the-macallan-12-year":Object.freeze({"name":"The Macallan 12 Year","family":"Whiskey","category":"Scotch whisky","section":"Canadian, Irish & Scotch Whiskey","menuLabel":"Macallan 12yr"}),
  "monkey-shoulder":Object.freeze({"name":"Monkey Shoulder","family":"Whiskey","category":"Scotch whisky","section":"Canadian, Irish & Scotch Whiskey","menuLabel":"Monkey Shoulder"}),
  "oban-14-year":Object.freeze({"name":"Oban 14 Year","family":"Whiskey","category":"Scotch whisky","section":"Canadian, Irish & Scotch Whiskey","menuLabel":"Oban 14yr"}),
  "proper-no-twelve":Object.freeze({"name":"Proper No. Twelve","family":"Whiskey","category":"Irish whiskey","section":"Canadian, Irish & Scotch Whiskey","menuLabel":"Proper 12","menuMarker":"limited"}),
  "redbreast-12-year":Object.freeze({"name":"Redbreast 12 Year","family":"Whiskey","category":"Irish whiskey","section":"Canadian, Irish & Scotch Whiskey","menuLabel":"Redbreast 12yr"}),
  "redbreast-15-year":Object.freeze({"name":"Redbreast 15 Year","family":"Whiskey","category":"Irish whiskey","section":"Canadian, Irish & Scotch Whiskey","menuLabel":"Redbreast 15yr"}),
  "the-sexton":Object.freeze({"name":"The Sexton","family":"Whiskey","category":"Irish whiskey","section":"Canadian, Irish & Scotch Whiskey","menuLabel":"Sexton"}),
  "tullamore-dew-original":Object.freeze({"name":"Tullamore D.E.W. Original","family":"Whiskey","category":"Irish whiskey","section":"Canadian, Irish & Scotch Whiskey","menuLabel":"Tullamore Dew"}),
  "yellow-spot-12-year":Object.freeze({"name":"Yellow Spot 12 Year","family":"Whiskey","category":"Irish whiskey","section":"Canadian, Irish & Scotch Whiskey","menuLabel":"Yellow Spot"}),
  "akashi-white-oak-blended-whisky":Object.freeze({"name":"Akashi White Oak Blended Whisky","family":"Whiskey","category":"Japanese whisky","section":"Japanese Whiskey","menuLabel":"Akashi White Oak"}),
  "hakushu-12-year":Object.freeze({"name":"Hakushu 12 Year","family":"Whiskey","category":"Japanese whisky","section":"Japanese Whiskey","menuLabel":"Hakushu 12yr","menuMarker":"limited"}),
  "hibiki-17-year":Object.freeze({"name":"Hibiki 17 Year","family":"Whiskey","category":"Japanese whisky","section":"Japanese Whiskey","menuLabel":"Hibiki 17yr","menuMarker":"limited"}),
  "hibiki-21-year":Object.freeze({"name":"Hibiki 21 Year","family":"Whiskey","category":"Japanese whisky","section":"Japanese Whiskey","menuLabel":"Hibiki 21yr","menuMarker":"limited"}),
  "ichiros-malt-grain-world-blended-whisky":Object.freeze({"name":"Ichiro's Malt & Grain World Blended Whisky","family":"Whiskey","category":"Japanese whisky","section":"Japanese Whiskey","menuLabel":"Ichiro’s Malt & Grain","menuMarker":"limited"}),
  "nikka-coffey-grain-whisky":Object.freeze({"name":"Nikka Coffey Grain Whisky","family":"Whiskey","category":"Japanese whisky","section":"Japanese Whiskey","menuLabel":"Nikka – Coffey Grain"}),
  "nikka-miyagikyo-single-malt":Object.freeze({"name":"Nikka Miyagikyo Single Malt","family":"Whiskey","category":"Japanese whisky","section":"Japanese Whiskey","menuLabel":"Nikka – Miyagikyo"}),
  "nikka-taketsuru-pure-malt":Object.freeze({"name":"Nikka Taketsuru Pure Malt","family":"Whiskey","category":"Japanese whisky","section":"Japanese Whiskey","menuLabel":"Nikka – Taketsuru Pure Malt","menuMarker":"limited"}),
  "nikka-yoichi-single-malt":Object.freeze({"name":"Nikka Yoichi Single Malt","family":"Whiskey","category":"Japanese whisky","section":"Japanese Whiskey","menuLabel":"Nikka – Yoichi"}),
  "suntory-toki":Object.freeze({"name":"Suntory Toki","family":"Whiskey","category":"Japanese whisky","section":"Japanese Whiskey","menuLabel":"Suntory Toki"}),
  "most-likely-hibiki-japanese-harmony-or-a-venue-shorthand-conflating-toki-and-harmony":Object.freeze({"name":"Suntory “Toki Harmony” — label unconfirmed","family":"Whiskey","category":"Japanese whisky","section":"Japanese Whiskey","menuLabel":"Suntory Toki Harmony","menuMarker":"limited-name-only"}),
  "angels-envy-finished-rye":Object.freeze({"name":"Angel's Envy Finished Rye","family":"Whiskey","category":"Rye whiskey","section":"Rye Whiskey","menuLabel":"Angel’s Envy – Rum Cask"}),
  "basil-hayden-dark-rye":Object.freeze({"name":"Basil Hayden Dark Rye","family":"Whiskey","category":"Rye whiskey","section":"Rye Whiskey","menuLabel":"Basil Hayden – Dark Rye"}),
  "buffalo-trace-rye-expression":Object.freeze({"name":"Buffalo Trace rye expression","family":"Whiskey","category":"Whiskey — identity unconfirmed","section":"Rye Whiskey","menuLabel":"Buffalo Trace Rye","menuMarker":"limited-name-only"}),
  "buffalo-trace-straight-rye-whiskey":Object.freeze({"name":"Buffalo Trace straight rye whiskey","family":"Whiskey","category":"Rye whiskey","section":"Rye Whiskey","menuLabel":"Buffalo Trace Straight Rye","menuMarker":"limited-name-only"}),
  "bulleit-95-rye":Object.freeze({"name":"Bulleit 95 Rye","family":"Whiskey","category":"Rye whiskey","section":"Rye Whiskey","menuLabel":"Bulleit – Rye"}),
  "elijah-craig-straight-rye":Object.freeze({"name":"Elijah Craig Straight Rye","family":"Whiskey","category":"Rye whiskey","section":"Rye Whiskey","menuLabel":"Elijah Craig Rye","menuMarker":"limited"}),
  "high-west-double-rye":Object.freeze({"name":"High West Double Rye","family":"Whiskey","category":"Rye whiskey","section":"Rye Whiskey","menuLabel":"High West – Double Rye"}),
  "high-west-rendezvous-rye":Object.freeze({"name":"High West Rendezvous Rye","family":"Whiskey","category":"Rye whiskey","section":"Rye Whiskey","menuLabel":"High West – Rendezvous Rye"}),
  "michters-us1-single-barrel-straight-rye":Object.freeze({"name":"Michter's US*1 Single Barrel Straight Rye","family":"Whiskey","category":"Rye whiskey","section":"Rye Whiskey","menuLabel":"Michter’s Straight"}),
  "james-e-pepper-1776-rye-finished-in-sherry-casks":Object.freeze({"name":"James E. Pepper 1776 Rye Finished in Sherry Casks","family":"Whiskey","category":"Rye whiskey","section":"Rye Whiskey","menuLabel":"James Pepper 1776 – Sherry Cask"}),
  "james-e-pepper-1776-barrel-proof-rye":Object.freeze({"name":"James E. Pepper 1776 Barrel Proof Rye","family":"Whiskey","category":"Rye whiskey","section":"Rye Whiskey","menuLabel":"James Pepper 1776 – Barrel Proof"}),
  "james-e-pepper-1776-straight-rye":Object.freeze({"name":"James E. Pepper 1776 Straight Rye","family":"Whiskey","category":"Rye whiskey","section":"Rye Whiskey","menuLabel":"James Pepper 1776 – Straight Rye"}),
  "knob-creek-rye":Object.freeze({"name":"Knob Creek Rye","family":"Whiskey","category":"Rye whiskey","section":"Rye Whiskey","menuLabel":"Knob Creek – Rye"}),
  "pikesville-straight-rye":Object.freeze({"name":"Pikesville Straight Rye","family":"Whiskey","category":"Rye whiskey","section":"Rye Whiskey","menuLabel":"Pikesville – Rye"}),
  "redemption-rye":Object.freeze({"name":"Redemption Rye","family":"Whiskey","category":"Rye whiskey","section":"Rye Whiskey","menuLabel":"Redemption – Rye"}),
  "rough-rider-the-big-stick-cask-strength-rye":Object.freeze({"name":"Rough Rider The Big Stick Cask Strength Rye","family":"Whiskey","category":"Rye whiskey","section":"Rye Whiskey","menuLabel":"Rough Rider – Big Stick"}),
  "rittenhouse-rye-bottled-in-bond":Object.freeze({"name":"Rittenhouse Rye Bottled-in-Bond","family":"Whiskey","category":"Rye whiskey","section":"Rye Whiskey","menuLabel":"Rittenhouse"}),
  "milam-greene-straight-rye-whiskey":Object.freeze({"name":"Milam & Greene Straight Rye Whiskey","family":"Whiskey","category":"Rye whiskey","section":"Rye Whiskey","menuLabel":"Milam & Greene Straight Rye Port Casks"}),
  "old-forester-rye":Object.freeze({"name":"Old Forester Rye","family":"Whiskey","category":"Rye whiskey","section":"Rye Whiskey","menuLabel":"Old Forester – Rye"}),
  "sagamore-spirit-rye-whiskey":Object.freeze({"name":"Sagamore Spirit Rye Whiskey","family":"Whiskey","category":"Rye whiskey","section":"Rye Whiskey","menuLabel":"Sagamore"}),
  "sagamore-spirit-double-oak-rye":Object.freeze({"name":"Sagamore Spirit Double Oak Rye","family":"Whiskey","category":"Rye whiskey","section":"Rye Whiskey","menuLabel":"Sagamore – Double-Cask"}),
  "sazerac-rye-6-year":Object.freeze({"name":"Sazerac Rye","family":"Whiskey","category":"Rye whiskey","section":"Rye Whiskey","menuLabel":"Sazerac 6 yr","menuMarker":"limited-name-only"}),
  "sazerac-18-year-rye":Object.freeze({"name":"Sazerac 18 Year Rye","family":"Whiskey","category":"Rye whiskey","section":"Rye Whiskey","menuLabel":"Sazerac 18 yr","menuMarker":"limited"}),
  "thomas-h-handy-sazerac-rye":Object.freeze({"name":"Thomas H. Handy Sazerac Rye","family":"Whiskey","category":"Rye whiskey","section":"Rye Whiskey","menuLabel":"Thomas Handy Sazerac Rye"}),
  "very-olde-st-nick-rye-expression":Object.freeze({"name":"Very Olde St. Nick rye expression","family":"Whiskey","category":"Rye whiskey","section":"Rye Whiskey","menuLabel":"Very old St. Nick","menuMarker":"limited-name-only"}),
  "very-olde-st-nick-summer-rye":Object.freeze({"name":"Very Olde St. Nick Summer Rye","family":"Whiskey","category":"Rye whiskey","section":"Rye Whiskey","menuLabel":"Very Old St. Nick – Summer Rye","menuMarker":"limited"}),
  "very-olde-st-nick-8-year-rye":Object.freeze({"name":"Very Olde St. Nick 8 Year Rye","family":"Whiskey","category":"Rye whiskey","section":"Rye Whiskey","menuLabel":"Very Old St. Nick 8yr","menuMarker":"limited"}),
  "whistlepig-piggyback-6-year-rye":Object.freeze({"name":"WhistlePig PiggyBack 6 Year Rye","family":"Whiskey","category":"Rye whiskey","section":"Rye Whiskey","menuLabel":"Whistle Pig 6yr"}),
  "whistlepig-10-year":Object.freeze({"name":"WhistlePig 10 Year","family":"Whiskey","category":"Rye whiskey","section":"Rye Whiskey","menuLabel":"Whistle Pig 10yr"}),
  "whistlepig-12-year-private-barrel-old-world-style-rye-selection":Object.freeze({"name":"WhistlePig 12 Year private barrel / Old World style rye selection","family":"Whiskey","category":"Rye whiskey","section":"Rye Whiskey","menuLabel":"Whistle Pig 12yr – Private Barrel"}),
  "whistlepig-15-year-estate-oak-rye":Object.freeze({"name":"WhistlePig 15 Year Estate Oak Rye","family":"Whiskey","category":"Rye whiskey","section":"Rye Whiskey","menuLabel":"Whistle Pig 15yr"}),
  "whistlepig-18-year-double-malt-rye":Object.freeze({"name":"WhistlePig 18 Year Double Malt Rye","family":"Whiskey","category":"Rye whiskey","section":"Rye Whiskey","menuLabel":"Whistle Pig 18yr"}),
  "whistlepig-farmstock-rye":Object.freeze({"name":"WhistlePig FarmStock Rye","family":"Whiskey","category":"Rye whiskey","section":"Rye Whiskey","menuLabel":"Whistle Pig Farmstock"}),
  "widow-jane-oak-apple-wood-aged-rye":Object.freeze({"name":"Widow Jane Oak & Apple Wood Aged Rye","family":"Whiskey","category":"Rye whiskey","section":"Rye Whiskey","menuLabel":"Widow Jane – Applewood Aged"}),
  "woodford-reserve-rye":Object.freeze({"name":"Woodford Reserve Rye","family":"Whiskey","category":"Rye whiskey","section":"Rye Whiskey","menuLabel":"Woodford Reserve – Rye"}),
  "angels-envy-kentucky-straight-bourbon-finished-in-port-wine-barrels":Object.freeze({"name":"Angel's Envy Kentucky Straight Bourbon Finished in Port Wine Barrels","family":"Whiskey","category":"Bourbon","section":"Allocated Bourbons","menuLabel":"Angel’s Envy – Port Cask"}),
  "balcones-texas-pot-still-bourbon":Object.freeze({"name":"Balcones Texas Pot Still Bourbon","family":"Whiskey","category":"Bourbon","section":"Allocated Bourbons","menuLabel":"Balcones Pot Still Texas Bourbon"}),
  "belle-meade-sour-mash-straight-bourbon-whiskey":Object.freeze({"name":"Belle Meade Sour Mash Straight Bourbon Whiskey","family":"Whiskey","category":"Bourbon","section":"Allocated Bourbons","menuLabel":"Bellemead Sour Mash Bourbon"}),
  "blantons-single-barrel-voodoo-private-barrel-selection":Object.freeze({"name":"Blanton's Single Barrel - Voodoo private barrel selection","family":"Whiskey","category":"Bourbon","section":"Allocated Bourbons","menuLabel":"Blanton’s (Voodoo Barrel)","menuMarker":"limited"}),
  "blantons-gold-edition":Object.freeze({"name":"Blanton's Gold Edition","family":"Whiskey","category":"Bourbon","section":"Allocated Bourbons","menuLabel":"Blanton’s Gold","menuMarker":"limited"}),
  "bernheim-original-wheat-whiskey":Object.freeze({"name":"Bernheim Original Wheat Whiskey","family":"Whiskey","category":"American whiskey","section":"Allocated Bourbons","menuLabel":"Bernheim"}),
  "buffalo-trace-wheated-bourbon-wheat-recipe-bourbon":Object.freeze({"name":"Buffalo Trace wheated bourbon / wheat-recipe bourbon","family":"Whiskey","category":"Bourbon","section":"Allocated Bourbons","menuLabel":"Buffalo Trace Wheated"}),
  "colonel-eh-taylor-jr-barrel-proof":Object.freeze({"name":"Colonel E.H. Taylor, Jr. Barrel Proof","family":"Whiskey","category":"Bourbon","section":"Allocated Bourbons","menuLabel":"Colonel E.H. Taylor – Barrel Proof","menuMarker":"limited"}),
  "colonel-eh-taylor-jr-small-batch":Object.freeze({"name":"Colonel E.H. Taylor, Jr. Small Batch","family":"Whiskey","category":"Bourbon","section":"Allocated Bourbons","menuLabel":"Colonel E.H. Taylor – Small Batch","menuMarker":"limited"}),
  "colonel-eh-taylor-jr-single-barrel":Object.freeze({"name":"Colonel E.H. Taylor, Jr. Single Barrel","family":"Whiskey","category":"Bourbon","section":"Allocated Bourbons","menuLabel":"Colonel E.H. Taylor – Single Barrel","menuMarker":"limited"}),
  "eagle-rare-10-year":Object.freeze({"name":"Eagle Rare 10 Year","family":"Whiskey","category":"Bourbon","section":"Allocated Bourbons","menuLabel":"Eagle Rare 10yr","menuMarker":"limited"}),
  "elijah-craig-small-batch":Object.freeze({"name":"Elijah Craig Small Batch","family":"Whiskey","category":"Bourbon","section":"Allocated Bourbons","menuLabel":"Elijah Craig – Small Batch"}),
  "elijah-craig-barrel-proof":Object.freeze({"name":"Elijah Craig Barrel Proof","family":"Whiskey","category":"Bourbon","section":"Allocated Bourbons","menuLabel":"Elijah Craig Barrel Proof"}),
  "elijah-craig-toasted-barrel":Object.freeze({"name":"Elijah Craig Toasted Barrel","family":"Whiskey","category":"Bourbon","section":"Allocated Bourbons","menuLabel":"Elijah Craig – Toasted Barrel"}),
  "evan-williams-bottled-in-bond-100-proof":Object.freeze({"name":"Evan Williams Bottled-in-Bond 100 Proof","family":"Whiskey","category":"Bourbon","section":"Allocated Bourbons","menuLabel":"Evan Williams 100"}),
  "evan-williams-1783-small-batch":Object.freeze({"name":"Evan Williams 1783 Small Batch","family":"Whiskey","category":"Bourbon","section":"Allocated Bourbons","menuLabel":"Evan Williams 1783"}),
  "evan-williams-black-label":Object.freeze({"name":"Evan Williams Black Label","family":"Whiskey","category":"Bourbon","section":"Allocated Bourbons","menuLabel":"Evan Williams Black Label"}),
  "four-roses-private-selection":Object.freeze({"name":"Four Roses Private Selection","family":"Whiskey","category":"Bourbon","section":"Allocated Bourbons","menuLabel":"Four Roses Private Select"}),
  "george-t-stagg":Object.freeze({"name":"George T. Stagg","family":"Whiskey","category":"Bourbon","section":"Allocated Bourbons","menuLabel":"George T. Stagg","menuMarker":"limited"}),
  "heaven-hill-bottled-in-bond-7-year":Object.freeze({"name":"Heaven Hill Bottled-in-Bond 7 Year","family":"Whiskey","category":"Bourbon","section":"Allocated Bourbons","menuLabel":"Heaven Hill 7yr"}),
  "henry-mckenna-single-barrel-bottled-in-bond-10-year":Object.freeze({"name":"Henry McKenna Single Barrel Bottled-in-Bond 10 Year","family":"Whiskey","category":"Bourbon","section":"Allocated Bourbons","menuLabel":"Henry McKenna – Single Barrel"}),
  "kavalan-solist-bourbon-cask-strength":Object.freeze({"name":"Kavalan Solist Bourbon Cask Strength","family":"Whiskey","category":"World Whiskey","section":"Allocated Bourbons","menuLabel":"Kavalan Bourbon Cask Strength"}),
  "kavalan-ex-bourbon-oak-ex-bourbon-matured-expression":Object.freeze({"name":"Kavalan Ex-Bourbon Oak / ex-bourbon matured expression","family":"Whiskey","category":"World Whiskey","section":"Allocated Bourbons","menuLabel":"Kavalan – Ex-Bourbon"}),
  "mellow-corn":Object.freeze({"name":"Mellow Corn","family":"Whiskey","category":"American whiskey","section":"Allocated Bourbons","menuLabel":"Mellow Corn"}),
  "old-charter-oak-chinkapin-oak":Object.freeze({"name":"Old Charter Oak Chinkapin Oak","family":"Whiskey","category":"Bourbon","section":"Allocated Bourbons","menuLabel":"Old Charter Oak – Chinkapin Oak"}),
  "old-fitzgerald-9-year-bottled-in-bond":Object.freeze({"name":"Old Fitzgerald 9 Year Bottled-in-Bond","family":"Whiskey","category":"Bourbon","section":"Allocated Bourbons","menuLabel":"Old Fitzgerald 9yr"}),
  "rock-hill-farms-single-barrel-bourbon":Object.freeze({"name":"Rock Hill Farms Single Barrel Bourbon","family":"Whiskey","category":"Bourbon","section":"Allocated Bourbons","menuLabel":"Rock Hill Farms"}),
  "stagg-formerly-stagg-jr":Object.freeze({"name":"Stagg (formerly Stagg Jr.)","family":"Whiskey","category":"Bourbon","section":"Allocated Bourbons","menuLabel":"Stagg Jr.","menuMarker":"limited"}),
  "straight-edge-bourbon":Object.freeze({"name":"Straight Edge Bourbon","family":"Whiskey","category":"Bourbon","section":"Allocated Bourbons","menuLabel":"Straight Edge","menuMarker":"limited"}),
  "wild-turkey-rare-breed":Object.freeze({"name":"Wild Turkey Rare Breed","family":"Whiskey","category":"Bourbon","section":"Allocated Bourbons","menuLabel":"Wild Turkey Rare Breed","menuMarker":"limited"}),
  "1792-small-batch":Object.freeze({"name":"1792 Small Batch","family":"Whiskey","category":"Bourbon","section":"Kentucky Bourbons","menuLabel":"1792 Bourbon – Small Batch","menuMarker":"limited"}),
  "amador-double-barrel-bourbon":Object.freeze({"name":"Amador Double Barrel Bourbon","family":"Whiskey","category":"Bourbon","section":"Kentucky Bourbons","menuLabel":"Amador"}),
  "bakers-7-year-single-barrel-bourbon":Object.freeze({"name":"Baker's 7 Year Single Barrel Bourbon","family":"Whiskey","category":"Bourbon","section":"Kentucky Bourbons","menuLabel":"Baker’s"}),
  "basil-hayden":Object.freeze({"name":"Basil Hayden","family":"Whiskey","category":"Bourbon","section":"Kentucky Bourbons","menuLabel":"Basil Hayden"}),
  "bookers-bourbon":Object.freeze({"name":"Booker's Bourbon","family":"Whiskey","category":"Bourbon","section":"Kentucky Bourbons","menuLabel":"Booker’s","menuMarker":"limited"}),
  "buffalo-trace-bourbon":Object.freeze({"name":"Buffalo Trace Bourbon","family":"Whiskey","category":"Bourbon","section":"Kentucky Bourbons","menuLabel":"Buffalo Trace"}),
  "duke-kentucky-straight-bourbon":Object.freeze({"name":"Duke Kentucky Straight Bourbon","family":"Whiskey","category":"Bourbon","section":"Kentucky Bourbons","menuLabel":"Duke"}),
  "four-roses-bourbon-formerly-yellow-label":Object.freeze({"name":"Four Roses Bourbon (formerly Yellow Label)","family":"Whiskey","category":"Bourbon","section":"Kentucky Bourbons","menuLabel":"Four Roses – Yellow Label"}),
  "four-roses-single-barrel":Object.freeze({"name":"Four Roses Single Barrel","family":"Whiskey","category":"Bourbon","section":"Kentucky Bourbons","menuLabel":"Four Roses – Single Barrel"}),
  "four-roses-small-batch":Object.freeze({"name":"Four Roses Small Batch","family":"Whiskey","category":"Bourbon","section":"Kentucky Bourbons","menuLabel":"Four Roses – Small Batch"}),
  "garrison-brothers-cowboy-bourbon":Object.freeze({"name":"Garrison Brothers Cowboy Bourbon","family":"Whiskey","category":"Bourbon","section":"Kentucky Bourbons","menuLabel":"Garrison Brothers Cowboy"}),
  "garrison-brothers-honeydew-bourbon":Object.freeze({"name":"Garrison Brothers HoneyDew Bourbon","family":"Whiskey","category":"Bourbon","section":"Kentucky Bourbons","menuLabel":"Garrison Brothers Honey"}),
  "garrison-brothers-small-batch-bourbon":Object.freeze({"name":"Garrison Brothers Small Batch Bourbon","family":"Whiskey","category":"Bourbon","section":"Kentucky Bourbons","menuLabel":"Garrison Brothers Small"}),
  "heaven-hill-heritage-collection-20-year-bourbon":Object.freeze({"name":"Heaven Hill Heritage Collection 20 Year Corn Whiskey","family":"Whiskey","category":"American Whiskey","section":"Kentucky Bourbons","menuLabel":"Heaven Hill 20yr","menuMarker":"limited-name-only"}),
  "high-west-american-prairie":Object.freeze({"name":"High West American Prairie Bourbon","family":"Whiskey","category":"American Whiskey","section":"Kentucky Bourbons","menuLabel":"High West – American Prairie"}),
  "james-e-pepper-1776-bourbon":Object.freeze({"name":"James E. Pepper 1776 Bourbon","family":"Whiskey","category":"Bourbon","section":"Kentucky Bourbons","menuLabel":"James E. Pepper 1776"}),
  "jeffersons-ocean-aged-at-sea":Object.freeze({"name":"Jefferson's Ocean Aged at Sea","family":"Whiskey","category":"Bourbon","section":"Kentucky Bourbons","menuLabel":"Jefferson Ocean Aged at Sea"}),
  "jeffersons-reserve-very-small-batch":Object.freeze({"name":"Jefferson's Reserve Very Small Batch","family":"Whiskey","category":"Bourbon","section":"Kentucky Bourbons","menuLabel":"Jefferson Reserve"}),
  "jeffersons-reserve-very-old-very-small-batch-style-bottling":Object.freeze({"name":"Jefferson's Reserve Very Old / Very Small Batch style bottling","family":"Whiskey","category":"Bourbon","section":"Kentucky Bourbons","menuLabel":"Jefferson Reserve (V.O)"}),
  "jim-beam-black":Object.freeze({"name":"Jim Beam Black","family":"Whiskey","category":"Bourbon","section":"Kentucky Bourbons","menuLabel":"Jim Beam Black"}),
  "jim-beam-bonded":Object.freeze({"name":"Jim Beam Bonded","family":"Whiskey","category":"Bourbon","section":"Kentucky Bourbons","menuLabel":"Jim Beam Bonded"}),
  "knob-creek-bourbon":Object.freeze({"name":"Knob Creek Bourbon","family":"Whiskey","category":"Bourbon","section":"Kentucky Bourbons","menuLabel":"Knob Creek"}),
  "larceny-small-batch":Object.freeze({"name":"Larceny Small Batch","family":"Whiskey","category":"Bourbon","section":"Kentucky Bourbons","menuLabel":"Larceny Very Small Batch"}),
  "makers-mark":Object.freeze({"name":"Maker's Mark","family":"Whiskey","category":"Bourbon","section":"Kentucky Bourbons","menuLabel":"Maker’s Mark"}),
  "makers-mark-46":Object.freeze({"name":"Maker's Mark 46","family":"Whiskey","category":"Bourbon","section":"Kentucky Bourbons","menuLabel":"Maker’s Mark 46"}),
  "michters-us1-small-batch-bourbon":Object.freeze({"name":"Michter's US*1 Small Batch Bourbon","family":"Whiskey","category":"Bourbon","section":"Kentucky Bourbons","menuLabel":"Michter’s – Small Batch"}),
  "milam-greene-triple-cask-straight-bourbon-whiskey":Object.freeze({"name":"Milam & Greene Triple Cask Straight Bourbon Whiskey","family":"Whiskey","category":"Bourbon","section":"Kentucky Bourbons","menuLabel":"Milam & Greene Triple Cask SWB Blends"}),
  "old-fitzgerald-bottled-in-bond-19-year":Object.freeze({"name":"Old Fitzgerald Bottled-in-Bond 19 Year","family":"Whiskey","category":"Bourbon","section":"Kentucky Bourbons","menuLabel":"Old Fitzgerald 19yr","menuMarker":"limited"}),
  "old-forester-1870-original-batch":Object.freeze({"name":"Old Forester 1870 Original Batch","family":"Whiskey","category":"Bourbon","section":"Kentucky Bourbons","menuLabel":"Old Forrester 1870 Craft OG Batch"}),
  "old-forester-1897-bottled-in-bond":Object.freeze({"name":"Old Forester 1897 Bottled in Bond","family":"Whiskey","category":"Bourbon","section":"Kentucky Bourbons","menuLabel":"Old Forrester 1897 Bottled in Bond"}),
  "old-forester-1910-old-fine-whisky":Object.freeze({"name":"Old Forester 1910 Old Fine Whisky","family":"Whiskey","category":"Bourbon","section":"Kentucky Bourbons","menuLabel":"Old Forrester 1910 Old Fine Whiskey"}),
  "old-forester-1920-prohibition-style":Object.freeze({"name":"Old Forester 1920 Prohibition Style","family":"Whiskey","category":"Bourbon","section":"Kentucky Bourbons","menuLabel":"Old Forrester 1920 Prohibition Style"}),
  "old-forester-house-bourbon":Object.freeze({"name":"Old Forester House Bourbon","family":"Whiskey","category":"Bourbon","section":"Kentucky Bourbons","menuLabel":"Old Forrester (House Bourbon)"}),
  "rabbit-hole-cavehill-bourbon":Object.freeze({"name":"Rabbit Hole Cavehill Bourbon","family":"Whiskey","category":"Bourbon","section":"Kentucky Bourbons","menuLabel":"Rabbit Hole"}),
  "russells-reserve-single-barrel-bourbon":Object.freeze({"name":"Russell's Reserve Single Barrel Bourbon","family":"Whiskey","category":"Bourbon","section":"Kentucky Bourbons","menuLabel":"Russell’s – Single Barrel"}),
  "russells-reserve-10-year-old-bourbon":Object.freeze({"name":"Russell's Reserve 10 Year Old Bourbon","family":"Whiskey","category":"Bourbon","section":"Kentucky Bourbons","menuLabel":"Russell’s 10 yr"}),
  "woodford-reserve-kentucky-straight-bourbon-whiskey":Object.freeze({"name":"Woodford Reserve Kentucky Straight Bourbon Whiskey","family":"Whiskey","category":"Bourbon","section":"Kentucky Bourbons","menuLabel":"Woodford Reserve"}),
  "widow-jane-decadence":Object.freeze({"name":"Widow Jane Decadence","family":"Whiskey","category":"Bourbon","section":"Kentucky Bourbons","menuLabel":"Widow Jane Decadence Bourbon"}),
  "widow-jane-lucky-thirteen":Object.freeze({"name":"Widow Jane Lucky Thirteen","family":"Whiskey","category":"Bourbon","section":"Kentucky Bourbons","menuLabel":"Widow Jane Lucky Thirteen"}),
  "wild-turkey-longbranch":Object.freeze({"name":"Wild Turkey Longbranch","family":"Whiskey","category":"Bourbon","section":"Kentucky Bourbons","menuLabel":"Wild Turkey Long Branch"}),
  "yellowstone-select":Object.freeze({"name":"Yellowstone Select","family":"Whiskey","category":"Bourbon","section":"Kentucky Bourbons","menuLabel":"Yellow Stone Select Bourbon Whiskey"}),
  "wl-weller-special-reserve":Object.freeze({"name":"W.L. Weller Special Reserve","family":"Whiskey","category":"Bourbon","section":"Pappy’s Stash","menuLabel":"Weller Special Reserve","menuMarker":"supplies-last"}),
  "wl-weller-antique-107":Object.freeze({"name":"W.L. Weller Antique 107","family":"Whiskey","category":"Bourbon","section":"Pappy’s Stash","menuLabel":"Weller Antique 107","menuMarker":"supplies-last"}),
  "old-rip-van-winkle-10-year":Object.freeze({"name":"Old Rip Van Winkle 10 Year","family":"Whiskey","category":"Bourbon","section":"Pappy’s Stash","menuLabel":"Old Rip Van Winkle 10yr","menuMarker":"supplies-last"}),
  "van-winkle-special-reserve-12-year-lot-b":Object.freeze({"name":"Van Winkle Special Reserve 12 Year Lot B","family":"Whiskey","category":"Bourbon","section":"Pappy’s Stash","menuLabel":"Van Winkle 12yr – Lot B","menuMarker":"supplies-last"}),
  "van-winkle-family-reserve-rye-13-year":Object.freeze({"name":"Van Winkle Family Reserve Rye 13 Year","family":"Whiskey","category":"Rye whiskey","section":"Pappy’s Stash","menuLabel":"Van Winkle 13yr – Rye","menuMarker":"supplies-last"}),
  "pappy-van-winkle-family-reserve-15-year":Object.freeze({"name":"Pappy Van Winkle Family Reserve 15 Year","family":"Whiskey","category":"Bourbon","section":"Pappy’s Stash","menuLabel":"Pappy Van Winkle 15yr","menuMarker":"supplies-last"}),
  "pappy-van-winkle-family-reserve-20-year":Object.freeze({"name":"Pappy Van Winkle Family Reserve 20 Year","family":"Whiskey","category":"Bourbon","section":"Pappy’s Stash","menuLabel":"Pappy Van Winkle 20yr","menuMarker":"supplies-last"}),
  "pappy-van-winkle-family-reserve-23-year":Object.freeze({"name":"Pappy Van Winkle Family Reserve 23 Year","family":"Whiskey","category":"Bourbon","section":"Pappy’s Stash","menuLabel":"Pappy Van Winkle 23yr","menuMarker":"supplies-last"}),
  "bardstown-bourbon-company-cabernet-finished-bourbon":Object.freeze({"name":"Bardstown Bourbon Company Cabernet-finished bourbon","family":"Whiskey","category":"Bourbon","section":"American Whiskey","menuLabel":"Bardstown – Cabernet Barrel"}),
  "belle-meade-single-barrel-bourbon":Object.freeze({"name":"Belle Meade Single Barrel Bourbon","family":"Whiskey","category":"Bourbon","section":"American Whiskey","menuLabel":"Belle Meade – Single Barrel"}),
  "breckenridge-bourbon-whiskey":Object.freeze({"name":"Breckenridge Bourbon Whiskey","family":"Whiskey","category":"Bourbon","section":"American Whiskey","menuLabel":"Breckenridge"}),
  "smooth-ambler-contradiction-bourbon":Object.freeze({"name":"Smooth Ambler Contradiction Bourbon","family":"Whiskey","category":"American whiskey","section":"American Whiskey","menuLabel":"Contradiction"}),
  "few-straight-bourbon":Object.freeze({"name":"FEW Straight Bourbon","family":"Whiskey","category":"Bourbon","section":"American Whiskey","menuLabel":"Few"}),
  "high-west-bourye":Object.freeze({"name":"High West Bourye","family":"Whiskey","category":"American whiskey","section":"American Whiskey","menuLabel":"High West – Bourye"}),
  "high-west-campfire":Object.freeze({"name":"High West Campfire","family":"Whiskey","category":"American whiskey","section":"American Whiskey","menuLabel":"High West – American Campfire"}),
  "horse-soldier-straight-bourbon-whiskey":Object.freeze({"name":"Horse Soldier Straight Bourbon Whiskey","family":"Whiskey","category":"Bourbon","section":"American Whiskey","menuLabel":"Horse Soldier – Straight"}),
  "horse-soldier-small-batch-bourbon-whiskey":Object.freeze({"name":"Horse Soldier Small Batch Bourbon Whiskey","family":"Whiskey","category":"Bourbon","section":"American Whiskey","menuLabel":"Horse Soldier – Small Batch"}),
  "horse-soldier-barrel-strength-bourbon-whiskey":Object.freeze({"name":"Horse Soldier Barrel Strength Bourbon Whiskey","family":"Whiskey","category":"Bourbon","section":"American Whiskey","menuLabel":"Horse Soldier – Barrel Strength"}),
  "iron-smoke-straight-bourbon-whiskey":Object.freeze({"name":"Iron Smoke Straight Bourbon Whiskey","family":"Whiskey","category":"Bourbon","section":"American Whiskey","menuLabel":"Iron Smoke"}),
  "jack-daniels-old-no-7-tennessee-whiskey":Object.freeze({"name":"Jack Daniel's Old No. 7 Tennessee Whiskey","family":"Whiskey","category":"Tennessee whiskey","section":"American Whiskey","menuLabel":"Jack Daniels"}),
  "jack-daniels-single-barrel-select":Object.freeze({"name":"Jack Daniel's Single Barrel Select","family":"Whiskey","category":"Tennessee whiskey","section":"American Whiskey","menuLabel":"Jack Daniels – Single Barrel"}),
  "redemption-high-rye-bourbon":Object.freeze({"name":"Redemption High Rye Bourbon","family":"Whiskey","category":"Bourbon","section":"American Whiskey","menuLabel":"Redemption"}),
  "rough-rider-bourbon":Object.freeze({"name":"Rough Rider Bourbon","family":"Whiskey","category":"Bourbon","section":"American Whiskey","menuLabel":"Rough Rider"}),
  "rough-rider-happy-warrior-straight-bourbon-cask-strength":Object.freeze({"name":"Rough Rider Happy Warrior Straight Bourbon Cask Strength","family":"Whiskey","category":"Bourbon","section":"American Whiskey","menuLabel":"Rough Rider – Happy Warrior"}),
  "slaughter-house-american-whiskey":Object.freeze({"name":"Slaughter House American Whiskey","family":"Whiskey","category":"American whiskey","section":"American Whiskey","menuLabel":"Slaughterhouse"}),
  "tx-straight-bourbon":Object.freeze({"name":"TX Straight Bourbon","family":"Whiskey","category":"Bourbon","section":"American Whiskey","menuLabel":"TX Bourbon"}),
  "westland-garryana-american-single-malt":Object.freeze({"name":"Westland Garryana American Single Malt","family":"Whiskey","category":"American single malt","section":"American Whiskey","menuLabel":"Westland – Garryana Cask"}),
  "westland-american-single-malt":Object.freeze({"name":"Westland American Single Malt","family":"Whiskey","category":"American single malt","section":"American Whiskey","menuLabel":"Westland – Single Malt"}),
  "membership-flight":Object.freeze({"name":"Membership Flight","family":"Whiskey","category":"Whiskey flight","section":"Whiskey flights","menuLabel":"Membership Flight"}),
  "private-barrel-flight":Object.freeze({"name":"Private Barrel Flight","family":"Whiskey","category":"Whiskey flight","section":"Whiskey flights","menuLabel":"Private Barrel Flight"}),
  "pappy-flight":Object.freeze({"name":"Pappy Flight","family":"Whiskey","category":"Whiskey flight","section":"Whiskey flights","menuLabel":"Pappy Flight"}),
});
export function getBeverageListingRecheck(entry){
  const row=entry&&Object.hasOwn(BEVERAGE_LISTING_RECHECK,entry.id)?BEVERAGE_LISTING_RECHECK[entry.id]:null;
  if(!row||entry.name!==row.name||entry.family!==row.family||row.category&&entry.category!==row.category&&!(entry.family==='Whiskey'&&row.category==='American Whiskey'&&entry.category==='American whiskey'&&entry.recordedCategory==='American Whiskey')||entry.duplicateOf||entry.menu?.status!=='listed'||entry.menu?.sourceUrl!=='https://voodoobayou.com/menu/'||String(entry.menu.checkedAt||'')>'2026-12-29')return null;
  return {...row,scope:'Menu listing only',checkedAt:'2026-12-29',sourceUrl:'https://voodoobayou.com/menu/'};
}

// An unresolved current menu wording discrepancy, not a verified mapping.
// Keep this separate from exact listing and exact availability qualifiers.
export function getBeverageListingDiscrepancy(entry){
  if(entry?.id!=='widow-jane-10-year'||entry.name!=='Widow Jane 10 Year'||entry.family!=='Whiskey'||entry.category!=='Bourbon'||entry.duplicateOf||entry.menu?.status!=='listed'||entry.menu?.sourceUrl!=='https://voodoobayou.com/menu/'||String(entry.menu.checkedAt||'')>'2026-12-29')return null;
  return {menuLabel:'Willow Jane 10YR',section:'Allocated Bourbons',scope:'Unresolved menu wording',checkedAt:'2026-12-29',sourceUrl:'https://voodoobayou.com/menu/'};
}
