import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { root, pause, until, mount } from './app-fixture.mjs';

test('a training-only spirit reference opens its original build and never adds a link to a conflicting menu ingredient',async()=>{
  const ui=await mount('?drink=corazon-tequila-blanco');
  try{
    const reverse=ui.$('#recipeReferences [data-drink-id="snake-oil-saloon"]');
    assert.ok(reverse);
    assert.match(reverse.textContent,/Original training page 11: 1.0 oz Corazon Blanco/);
    assert.doesNotMatch(reverse.textContent,/Recorded: Coraz/);
    assert.equal(reverse.dataset.trainingOnly,'true');
    ui.click('#recipeReferences [data-drink-id="snake-oil-saloon"]');
    assert.equal(ui.$('#profileTitle').textContent,'Snake Oil Salesman');
    assert.match(ui.$('#profileIngredients').textContent,/Corazón Silver Tequila/);
    assert.equal(ui.$('#profileIngredients [data-drink-id="corazon-tequila-blanco"]'),null);
    assert.equal(ui.$('#profileTraining').open,true);
    await until(()=>ui.win.document.activeElement.dataset.referenceSource==='training');
    assert.equal(ui.win.document.activeElement.textContent,'1.0 oz Corazon Blanco');
    assert.equal(ui.win.document.activeElement.dataset.drinkId,'corazon-tequila-blanco');
    assert.match(ui.$('#profileTraining .ingredient-reference-link[data-drink-id="corazon-tequila-blanco"]').textContent,/1.0 oz Corazon Blanco/);
    ui.click('[data-action="previous-profile"]');
    await until(()=>ui.$('#profileTitle').textContent==='Corazón Tequila Blanco');
    await until(()=>ui.win.document.activeElement.dataset.drinkId==='snake-oil-saloon');
  }finally{ui.close();}
});

test('existing strength selector predicts reference ABV bands and excludes menu-designated and unresolved entries',async()=>{
  const ui=await mount('');
  try{
    ui.click('[data-action="toggle-filters"]');
    const select=ui.$('#strengthScopeSelect');
    const getText=key=>select.querySelector('[value="'+key+'"]').textContent;
    assert.match(getText('reference-up-to-15'),/15%.*\(15\)/);
    assert.match(getText('reference-15-to-40'),/40%.*\(78\)/);
    assert.match(getText('reference-over-40'),/40%.*\(130\)/);
    select.value='reference-up-to-15';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.equal(ui.$('#resultCount').textContent,'15 profiles');
    assert.equal(new URL(ui.win.location.href).searchParams.get('strength'),'reference-up-to-15');
    assert.equal(ui.$('#strengthSortNote').hidden,false);
    assert.match(ui.$('#strengthSortNote').textContent,/menu-designated.*unknown.*not.*venue pour/is);
    assert.equal(ui.$('[data-card-id="iced-tea"]'),null);
    assert.equal(ui.$('[data-card-id="aperol"]')!==null,true);
    assert.ok([...ui.win.document.querySelectorAll('.card-strength small')].every(el=>el.textContent==='Reference ABV'));
    assert.match(getText('reference-over-40'),/\(130\)/);
    ui.click('.family-tab[data-family="Wine"]');
    assert.equal(ui.$('#resultCount').textContent,'0 profiles');
    assert.match(getText('reference-up-to-15'),/\(0\)/);
    assert.match(getText('unconfirmed'),/\(36\)/);
    assert.match(ui.$('[data-action="show-unconfirmed-strength"]').textContent,/36.*unconfirmed strength/);
    ui.click('[data-action="show-unconfirmed-strength"]');
    assert.equal(ui.$('#resultCount').textContent,'36 profiles');
    ui.click('[data-filter="strengthScope"]');
    assert.equal(select.value,'');
    assert.equal(new URL(ui.win.location.href).searchParams.get('family'),'Wine');
  }finally{ui.close();}
});

test('compact search-mode group makes broad scope explicit and preserves every remaining restriction',async()=>{
  const ui=await mount('?q=pear&family=Whiskey&dish=roast-chicken');
  try{
    const group=ui.$('.search-mode-buttons');
    assert.ok(group);
    assert.equal(group.getAttribute('role'),'group');
    const modes=()=>[...group.querySelectorAll('button')].map(el=>[el.dataset.action,el.getAttribute('aria-pressed')]);
    assert.deepEqual(modes(),[['broad-search','true'],['ingredient-search','false'],['tasting-search','false'],['training-mode','false']]);
    assert.deepEqual([...group.querySelectorAll('button .search-mode-label')].map(el=>el.textContent),['All text','Ingredients','Tasting','Training (0)']);
    for(const button of group.querySelectorAll('button'))assert.ok(button.getAttribute('aria-label').toLowerCase().includes(button.querySelector('.search-mode-label').textContent.toLowerCase()));
    const broad=ui.$('#resultCount').textContent;
    ui.click('[data-action="tasting-search"]');
    assert.deepEqual(modes(),[['broad-search','false'],['ingredient-search','false'],['tasting-search','true'],['training-mode','false']]);
    const stage=ui.$('#tastingStageSelect');stage.value='Palate';stage.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    ui.click('[data-action="broad-search"]');
    assert.deepEqual(modes(),[['broad-search','true'],['ingredient-search','false'],['tasting-search','false'],['training-mode','false']]);
    const params=new URL(ui.win.location.href).searchParams;
    assert.equal(params.get('q'),'pear');
    assert.equal(params.get('family'),'Whiskey');
    assert.equal(params.get('dish'),'roast-chicken');
    assert.equal(params.has('tasting'),false);
    assert.equal(params.has('tastingStage'),false);
    assert.equal(ui.$('#resultCount').textContent,broad);
    ui.click('[data-action="ingredient-search"]');
    assert.deepEqual(modes(),[['broad-search','false'],['ingredient-search','true'],['tasting-search','false'],['training-mode','false']]);
    ui.click('[data-action="ingredient-search"]');
    assert.equal(ui.$('[data-action="broad-search"]').getAttribute('aria-pressed'),'true');
    assert.equal(ui.$('#resultCount').textContent,broad);
  }finally{ui.close();}
});

test('recipe-only ingredient notes are a compact optional disclosure with separate source lines and unchanged catalog',async()=>{
  const ui=await mount('?drink=turbo-lover-espresso-martini');
  try{
    const notes=ui.$('#profileIngredientNotes');
    assert.ok(notes);
    assert.equal(notes.open,false);
    assert.match(notes.querySelector('summary').textContent,/Ingredient product notes.*2/);
    notes.open=true;
    assert.match(notes.textContent,/not separate menu listings or confirmation of current bottles/i);
    const borghetti=notes.querySelector('[data-product-note="caffe-borghetti"]');
    assert.match(borghetti.textContent,/Recorded ingredient: Borghetti/);
    assert.match(borghetti.textContent,/Original training page 13: 0.5 Borghetti/);
    assert.match(borghetti.textContent,/espresso/i);
    assert.match(borghetti.querySelector('a').href,/brancadistillerie\.com/);
    const cacao=notes.querySelector('[data-product-note="tempus-fugit-cacao"]');
    assert.doesNotMatch(cacao.textContent,/Recorded ingredient:/);
    assert.match(cacao.textContent,/Original training page 13: 0.5 oz Creme de Cacao \(Tempus F\)/);
    assert.equal(ui.$('#profileIngredients [data-drink-id="tempus-fugit-cacao"]'),null);
    assert.equal(ui.$('#profileIngredients [data-drink-id="ketel-one-vodka"]')!==null,true);
    ui.click('#profileIngredients [data-drink-id="ketel-one-vodka"]');
    ui.click('[data-action="previous-profile"]');
    await until(()=>ui.$('#profileTitle').textContent==='Turbo Lover Espresso Martini');
    assert.equal(ui.$('#profileIngredientNotes').open,true);
  }finally{ui.close();}
  const snake=await mount('?drink=snake-oil-saloon');
  try{
    assert.match(snake.$('#profileIngredientNotes').textContent,/Original training page 11: 0.50 oz Ancho Reyes Verde/);
    assert.doesNotMatch(snake.$('#profileIngredientNotes').textContent,/Recorded ingredient: Ancho Reyes/);
    assert.match(snake.$('#profileIngredients').textContent,/Ancho Reyes/);
  }finally{snake.close();}
});

test('training and section chooser jump directly to the single ingredient notes disclosure without changing routes or study content',async()=>{
  const ui=await mount('?drink=grasshopper');
  try{
    const url=ui.win.location.href;
    const disclosure=ui.$('#profileIngredientNotes');
    const chooser=ui.$('#profileSections');chooser.open=true;
    assert.equal(chooser.querySelectorAll('[data-profile-section="profileIngredientNotes"]').length,1);
    ui.click('#profileSections [data-profile-section="profileIngredientNotes"]');
    assert.equal(chooser.open,false);
    assert.equal(disclosure.open,true);
    assert.equal(ui.win.document.activeElement,disclosure);
    assert.equal(ui.win.location.href,url);
    disclosure.open=false;
    const training=ui.$('#profileTraining');training.open=true;
    const direct=training.querySelector('[data-training-field="ingredients"] [data-profile-section="profileIngredientNotes"]');
    assert.ok(direct);
    assert.match(direct.textContent,/2 ingredient product notes/i);
    direct.click();
    assert.equal(disclosure.open,true);
    assert.equal(training.open,true);
    assert.equal(ui.win.document.activeElement,disclosure);
    assert.equal(ui.win.location.href,url);
    assert.equal(ui.win.document.querySelectorAll('#profileIngredientNotes').length,1);
    assert.equal(ui.$('#profileCompare [data-profile-section="profileIngredientNotes"]'),null);
  }finally{ui.close();}
  const unrelated=await mount('?drink=saint-vallencourt');
  try{
    assert.equal(unrelated.$('[data-profile-section="profileIngredientNotes"]'),null);
    assert.equal(unrelated.$('#profileIngredientNotes'),null);
  }finally{unrelated.close();}
});

test('consolidated Brancamenta links use exact original lines and preserve producer/menu context on canonical profile',async()=>{
  const ui=await mount('?drink=hooo-lawd');
  try{
    const notes=ui.$('#profileIngredientNotes');notes.open=true;
    assert.match(notes.querySelector('summary').textContent,/1/);
    assert.equal(notes.querySelector('[data-product-note="brancamenta"]'),null);
    const catalog=ui.$('#profileIngredients [data-drink-id="branca-menta"]');
    assert.match(catalog.textContent,/Brancamenta/);
    ui.$('#profileTraining').open=true;
    const training=ui.$('#profileTraining [data-drink-id="branca-menta"]');
    assert.match(training.textContent,/1 oz Fernet Menta/);
    training.click();
    assert.equal(ui.$('#profileTitle').textContent,'Branca Menta');
    const menta=ui.$('[data-product-note="brancamenta"]');
    assert.match(menta.textContent,/Retrieved menu.*Fernet-Menta/s);
    assert.match(menta.querySelector('a[href="https://voodoobayou.com/menu/"]').textContent,/Menu/);
    assert.match(menta.textContent,/not.*bottle/i);
    assert.match(menta.querySelector('a').href,/brancamenta-en/);
    const reverse=ui.$('#recipeReferences [data-drink-id="hooo-lawd"]');
    assert.match(reverse.textContent,/Recorded: Brancamenta.*Original training page 24: 1 oz Fernet Menta/s);
    ui.click('[data-action="previous-profile"]');
    await until(()=>ui.$('#profileTitle').textContent==='Hooo Lawd');
    await until(()=>ui.win.document.activeElement.dataset.referenceSource==='training');
    assert.equal(ui.win.document.activeElement.dataset.drinkId,'branca-menta');
  }finally{ui.close();}
});

test('supplemental source links have distinct accessible names, preserve exact URLs and roomy wrapping targets',async()=>{
  const ui=await mount('?drink=gris-gris-rita');
  try{
    const note=ui.$('#profileIngredientNotes');assert.equal(note.open,false);note.open=true;
    const product=note.querySelector('[data-product-note="munyons-paw-paw"]');
    const group=product.querySelector('.ingredient-note-links');
    assert.ok(group);
    const links=[...group.querySelectorAll('a')];
    assert.equal(links.length,3);
    assert.equal(links[0].href,'https://www.wineenthusiast.com/buying-guide/munyons-paw-paw-liqueur/');
    assert.match(links[0].getAttribute('aria-label'),/Independent blind review.*Munyon.*new tab/);
    assert.equal(links[1].href,'https://munyonspawpaw.com/our-recipe/');
    assert.match(links[1].getAttribute('aria-label'),/Product details.*new tab/);
    assert.match(links[2].href,/gris-gris-rita\.pdf$/);
    assert.match(links[2].getAttribute('aria-label'),/Original PDF.*Gris-Gris Rita.*new tab/i);
    for(const link of links){
      assert.equal(link.target,'_blank');
      assert.match(link.rel,/noopener/);
      assert.match(link.rel,/noreferrer/);
    }
    assert.match(product.textContent,/checked 2026-12-24/);
    assert.equal(product.querySelectorAll('a').length,3);
    const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
    assert.match(css,/\.ingredient-note-links\s*\{[^}]*flex-wrap:\s*wrap/);
    assert.match(css,/\.ingredient-note-links\s+a\s*\{[^}]*min-height:\s*44px/);
    assert.match(css,/\.ingredient-note-links\s+a\s*\{[^}]*overflow-wrap:\s*anywhere/);
  }finally{ui.close();}
});

test('shared product note shortcuts open the exact destination note and restore the originating control on Previous',async()=>{
  const ui=await mount('?drink=turbo-lover-espresso-martini');
  try{
    ui.$('#profileIngredientNotes').open=true;
    const borghetti=ui.$('[data-product-note="caffe-borghetti"]');
    const links=[...borghetti.querySelectorAll('[data-ingredient-note-jump]')];
    assert.deepEqual(links.map(e=>e.dataset.drinkId).sort(),['hooo-lawd','the-big-lebowski']);
    assert.match(links.find(e=>e.dataset.drinkId==='the-big-lebowski').textContent,/Original training page 23: 1.5 oz Borghetti/);
    assert.match(borghetti.textContent,/not.*current recipe/i);
    const cacao=ui.$('[data-product-note="tempus-fugit-cacao"]');
    assert.deepEqual([...cacao.querySelectorAll('[data-ingredient-note-jump]')].map(e=>e.dataset.drinkId),['grasshopper']);
    ui.$('.profile-scroll').scrollTop=567;
    ui.click('[data-product-note="caffe-borghetti"] [data-drink-id="hooo-lawd"]');
    assert.equal(ui.$('#profileTitle').textContent,'Hooo Lawd');
    assert.equal(ui.$('#profileIngredientNotes').open,true);
    await until(()=>ui.win.document.activeElement.dataset.productNote==='caffe-borghetti');
    assert.match(ui.win.document.activeElement.textContent,/Original training page 24: 1 oz Borghetti/);
    assert.equal(ui.$('[data-product-note="brancamenta"]'),null);
    ui.click('[data-action="previous-profile"]');
    await until(()=>ui.$('#profileTitle').textContent==='Turbo Lover Espresso Martini');
    await until(()=>ui.win.document.activeElement.dataset.ingredientNoteJump==='caffe-borghetti');
    assert.equal(ui.win.document.activeElement.dataset.drinkId,'hooo-lawd');
    assert.equal(ui.$('#profileIngredientNotes').open,true);
    assert.equal(ui.$('.profile-scroll').scrollTop,567);
  }finally{ui.close();}
});

test('full producer name lookup offers separate exact notes and restores its control even with no catalog matches',async()=>{
  const ui=await mount('?q=Caff%C3%A8+Borghetti');
  try{
    const panel=ui.$('#supplementalProductResults');
    assert.equal(panel.hidden,false);
    assert.match(ui.$('#resultCount').textContent,/^0 profiles$/);
    assert.match(panel.textContent,/Caffè Borghetti/);
    assert.match(panel.textContent,/not.*drink profile count/i);
    assert.equal(panel.querySelector('details').open,true);
    const links=[...panel.querySelectorAll('[data-ingredient-note-jump]')];
    assert.equal(links.length,3);
    assert.match(links.find(e=>e.dataset.drinkId==='hooo-lawd').textContent,/Original training page 24: 1 oz Borghetti/);
    ui.click('#supplementalProductResults [data-drink-id="hooo-lawd"]');
    assert.equal(ui.$('#profileTitle').textContent,'Hooo Lawd');
    await until(()=>ui.win.document.activeElement.dataset.productNote==='caffe-borghetti');
    assert.equal(ui.$('#profileIngredientNotes').open,true);
    ui.click('.profile-back');
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
    await until(()=>ui.win.document.activeElement.dataset.ingredientNoteJump==='caffe-borghetti');
    assert.equal(ui.win.document.activeElement.dataset.drinkId,'hooo-lawd');
    assert.equal(new URL(ui.win.location.href).searchParams.get('q'),'Caffè Borghetti');
    ui.click('.family-tab[data-family="Wine"]');
    assert.equal(panel.hidden,true);
  }finally{ui.close();}
});

test('supplemental lookup preserves source corpus and rejects obsolete shortcuts during search debounce',async()=>{
  const ui=await mount('?q=Tempus+Fugit+Cr%C3%A8me+de+Cacao&training=1&trainingField=ingredients');
  try{
    const panel=ui.$('#supplementalProductResults');
    assert.equal(panel.hidden,false);
    assert.equal(ui.$('#resultCount').textContent,'1 profile');
    assert.equal(panel.querySelectorAll('[data-ingredient-note-jump]').length,2);
    panel.querySelector('details').open=true;
    const stale=panel.querySelector('[data-drink-id="grasshopper"]');
    const input=ui.$('#searchInput');input.value='Caffè Borghetti';
    input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    stale.click();
    assert.equal(ui.$('#profileLayer').getAttribute('aria-hidden'),'true');
    assert.equal(panel.querySelectorAll('[data-ingredient-note-jump]').length,3);
    assert.equal(ui.$('#resultCount').textContent,'0 profiles');
    const select=ui.$('#trainingFieldSelect');select.value='ice';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.equal(panel.hidden,true);
  }finally{ui.close();}
});

test('ingredient term explanations reuse existing note disclosure without product or allergen inference',async()=>{
  const ui=await mount('?drink=fortunate-son');
  try{
    const panel=ui.$('#profileIngredientNotes');
    assert.ok(panel);
    assert.match(panel.querySelector('summary').textContent,/Ingredient product notes · 1 · 1 term/);
    panel.open=true;
    const orgeat=panel.querySelector('[data-ingredient-term="orgeat"]');
    assert.ok(orgeat);
    assert.match(orgeat.textContent,/General ingredient term/);
    assert.match(orgeat.textContent,/allerg/i);
    assert.match(orgeat.textContent,/Recorded ingredient: orgeat/);
    assert.match(orgeat.textContent,/Original training page 15: 0.75 oz Almond Orgeat/);
    assert.deepEqual([...panel.querySelectorAll('[data-product-note]')].map(note=>note.dataset.productNote),['angostura-aromatic-bitters']);
    assert.equal(ui.$('#profileIngredients [data-drink-id]'),null);
    ui.$('#profileTraining').open=true;
    ui.click('#profileTraining [data-profile-section="profileIngredientNotes"]');
    assert.equal(ui.win.document.activeElement,panel);
  }finally{ui.close();}
  const mix=await mount('?drink=the-mixtress');
  try{
    const notes=mix.$('#profileIngredientNotes');notes.open=true;
    assert.match(notes.querySelector('summary').textContent,/2.*1 term/);
    assert.equal(notes.querySelectorAll('[data-product-note]').length,2);
    assert.match(notes.querySelector('[data-product-note="chinola-reference"]').textContent,/variant unconfirmed.*not confirmation/is);
    assert.equal(notes.querySelectorAll('[data-ingredient-term]').length,1);
    assert.match(notes.querySelector('[data-ingredient-term="li-hing-mui"]').textContent,/0.25 oz Li Hing Mua/);
    assert.match(notes.querySelector('[data-ingredient-term="li-hing-mui"]').textContent,/preparation/i);
  }finally{mix.close();}
});

test('original build technique vocabulary is optional and keeps field-specific original lines unchanged',async()=>{
  const ui=await mount('?drink=pimp-chalice');
  try{
    const training=ui.$('#profileTraining');training.open=true;
    const notes=ui.$('#profileTrainingTerms');
    assert.ok(notes);
    assert.equal(notes.open,false);
    assert.match(notes.querySelector('summary').textContent,/Technique terms.*3/);
    notes.open=true;
    assert.match(notes.textContent,/General bartending meanings.*not.*current house/i);
    const dry=notes.querySelector('[data-technique-term="dry-shake"]');
    const wet=notes.querySelector('[data-technique-term="wet-shake"]');
    assert.match(dry.textContent,/without ice/i);
    assert.match(wet.textContent,/with ice/i);
    assert.match(dry.textContent,/Original build: Dry Shake, Wet Shake, Strain/);
    assert.match(ui.$('#profileTraining [data-training-field="build"]').textContent,/Dry Shake, Wet Shake, Strain/);
    assert.equal(ui.win.document.querySelectorAll('#profileTrainingTerms').length,1);
    ui.click('#profileIngredients [data-drink-id="gray-whale-gin"]');
    ui.click('[data-action="previous-profile"]');
    await until(()=>ui.$('#profileTitle').textContent==='Pimp Chalice');
    assert.equal(ui.$('#profileTraining').open,true);
    assert.equal(ui.$('#profileTrainingTerms').open,true);
  }finally{ui.close();}
  const other=await mount('?drink=frozen-hurricane');
  try{assert.equal(other.$('#profileTrainingTerms'),null);}finally{other.close();}
});

test('vocabulary study uses source-backed terms from selected profiles with independent pause and resume',async()=>{
  const ui=await mount('?q=Fortunate+Son');
  try{
    const button=ui.$('[data-action="study-start-terms"]');
    assert.ok(button);
    assert.equal(button.hidden,false);assert.match(button.textContent,/Study terms \(4\)/);
    ui.click('[data-action="study-start-terms"]');
    assert.match(ui.$('#studyTitle').textContent,/Ingredient & technique terms/);
    const question=ui.$('#studyQuestion').textContent;
    assert.match(question,/What does/);
    ui.click('[data-action="study-reveal"]');
    assert.match(ui.$('#studyAnswer').textContent,/General education/i);
    assert.match(ui.$('#studyAnswer').textContent,/Fortunate Son/);
    assert.equal(ui.$('[data-action="study-open-profile"]'),null);
    assert.ok(ui.$('#studyAnswer a[href^="https://"]'));
    ui.click('[data-action="study-exit"]');
    assert.match(button.textContent,/Resume terms/);
    assert.equal(ui.win.document.activeElement,button);
    const saved=JSON.parse(ui.win.sessionStorage.getItem('voodoo:study-session:v1'));
    assert.ok(saved.rounds.terms.revealed);
    assert.equal(saved.rounds.terms.cards.length,4);
    ui.click('[data-action="study-start-terms"]');
    assert.equal(ui.$('#studyQuestion').textContent,question);
    assert.ok(ui.$('#studyAnswer'));
    ui.click('[data-action="study-end"]');
    assert.doesNotMatch(button.textContent,/Resume/);
    assert.equal(ui.win.sessionStorage.getItem('voodoo:study-session:v1'),null);
    ui.click('.family-tab[data-family="Wine"]');
    assert.equal(button.hidden,true);
  }finally{ui.close();}
  const home=await mount('');
  try{assert.equal(home.$('[data-action="study-start-terms"]').hidden,true);}finally{home.close();}
});

test('all sixteen vocabulary cards continue without duplicates and recover the exact round after reload',async()=>{
  const first=await mount('?family=Cocktail');
  let checkpoint,question;
  try{
    assert.match(first.$('[data-action="study-start-terms"]').textContent,/\(16\)/);
    first.click('[data-action="study-start-terms"]');
    first.click('[data-action="study-reveal"]');
    question=first.$('#studyQuestion').textContent;
    checkpoint=first.win.sessionStorage.getItem('voodoo:study-session:v1');
  }finally{first.close();}
  const ui=await mount('?family=Cocktail',{sessionStorage:{'voodoo:study-session:v1':checkpoint}});
  try{
    assert.match(ui.$('[data-action="study-start-terms"]').textContent,/Resume terms/);
    ui.click('[data-action="study-start-terms"]');
    assert.equal(ui.$('#studyQuestion').textContent,question);
    assert.ok(ui.$('#studyAnswer'));
    const seen=new Set();
    for(let i=0;i<10;i++){
      seen.add(ui.$('#studyQuestion').textContent);
      if(ui.$('[data-action="study-reveal"]'))ui.click('[data-action="study-reveal"]');
      ui.click('[data-action="study-next"]');
    }
    assert.equal(seen.size,10);
    assert.match(ui.$('[data-action="study-continue"]').textContent,/Next 6 new cards/);
    ui.click('[data-action="study-continue"]');
    for(let i=0;i<6;i++){
      seen.add(ui.$('#studyQuestion').textContent);
      ui.click('[data-action="study-reveal"]');ui.click('[data-action="study-next"]');
    }
    assert.equal(seen.size,16);
    assert.match(ui.$('#studyPanel').textContent,/No new cards remaining/);
    assert.equal(ui.win.sessionStorage.getItem('voodoo:study-session:v1'),null);
  }finally{ui.close();}
});

test('training field technique shortcuts reveal the original field terms directly without duplicate notes',async()=>{
  const ui=await mount('?drink=depeache-mode&training=1&trainingField=ice');
  try{
    const training=ui.$('#profileTraining');
    assert.equal(training.open,true);
    const notes=ui.$('#profileTrainingTerms');
    assert.equal(notes.open,false);
    const ice=training.querySelector('[data-training-field="ice"] [data-profile-section="profileTrainingTerms"]');
    const build=training.querySelector('[data-training-field="build"] [data-profile-section="profileTrainingTerms"]');
    assert.ok(ice);assert.ok(build);
    assert.match(ice.textContent,/1 technique term/);
    assert.match(build.textContent,/2 technique terms/);
    assert.equal(training.querySelector('[data-training-field="presentation"] [data-profile-section="profileTrainingTerms"]'),null);
    ice.click();
    assert.equal(notes.open,true);
    assert.equal(ui.win.document.activeElement,notes);
    assert.match(notes.textContent,/Original ice: Dirty Dump/);
    assert.match(notes.textContent,/Original build: Wet Shake/);
    assert.equal(ui.win.document.querySelectorAll('#profileTrainingTerms').length,1);
    assert.equal(new URL(ui.win.location.href).searchParams.get('trainingField'),'ice');
  }finally{ui.close();}
});

test('stale vocabulary button cannot start a round when a pending search returns to unfiltered home',async()=>{
  const ui=await mount('?q=Fortunate+Son');
  try{
    const button=ui.$('[data-action="study-start-terms"]');
    assert.equal(button.hidden,false);
    const input=ui.$('#searchInput');input.value='';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    button.click();
    assert.equal(button.disabled,true);assert.equal(button.hidden,true);
    assert.equal(ui.$('#studyPanel').hidden,true);
    assert.equal(ui.win.sessionStorage.getItem('voodoo:study-session:v1'),null);
  }finally{ui.close();}
});

test('supplemental note links distinguish listed and historical recipe versions before opening',async()=>{
  const ui=await mount('?q=Corazon+Reposado');
  try{
    const panel=ui.$('#supplementalProductResults');
    assert.equal(panel.hidden,false);
    panel.querySelector('details').open=true;
    const links=[...panel.querySelectorAll('[data-ingredient-note-jump="corazon-reposado"]')];
    assert.deepEqual(links.map(e=>e.dataset.drinkId),['blanche-devereaux-vol-3','blanche-devereaux-vol-2']);
    assert.match(links[0].textContent,/Menu listed/);
    assert.match(links[1].textContent,/Historical reference/);
    assert.match(links[0].getAttribute('aria-label'),/Menu listed/);
    assert.match(links[1].getAttribute('aria-label'),/Historical reference/);
    links[0].click();
    const reverse=ui.$('#profileIngredientNotes [data-ingredient-note-jump="corazon-reposado"][data-drink-id="blanche-devereaux-vol-2"]');
    assert.match(reverse.textContent,/Historical reference/);
    assert.match(reverse.getAttribute('aria-label'),/Historical reference/);
    reverse.click();
    assert.equal(ui.$('#profileTitle').textContent,'Blanche Devereaux Vol. 2');
    const forward=ui.$('#profileIngredientNotes [data-ingredient-note-jump="corazon-reposado"][data-drink-id="blanche-devereaux-vol-3"]');
    assert.match(forward.textContent,/Menu listed/);
    ui.click('[data-action="previous-profile"]');
    await until(()=>ui.$('#profileTitle').textContent==='Blanche Devereaux Vol. 3');
    assert.equal(ui.$('#profileIngredientNotes').open,true);
    await until(()=>ui.win.document.activeElement.dataset.drinkId==='blanche-devereaux-vol-2');
  }finally{ui.close();}
});

test('exact Blanche recipe versions can open their original build comparison directly from the Service brief',async()=>{
  for(const [from,to,pageA,pageB] of [
    ['blanche-devereaux-vol-3','blanche-devereaux-vol-2',4,29],
    ['blanche-devereaux-vol-2','blanche-devereaux-vol-3',29,4],
  ]){
    const ui=await mount('?drink='+from);
    try{
      const url=ui.win.location.href;
      const jump=ui.$('#profileService [data-action="compare-recipe-version"]');
      assert.ok(jump,'missing direct original-version comparison');
      assert.equal(jump.dataset.versionId,to);
      assert.match(jump.textContent,from.endsWith('3')?/Historical reference/:/Menu listed/);
      assert.equal(ui.$('#profileCompare').open,false);
      jump.click();
      assert.equal(ui.$('#profileCompare').open,true);
      assert.equal(ui.$('#compareOutput').dataset.compareId,to);
      assert.equal(ui.$('#compareTraining').open,true);
      assert.equal(ui.win.document.activeElement,ui.$('#compareTraining > summary'));
      assert.equal(ui.win.location.href,url);
      const headers=[...ui.$('#compareTraining').querySelectorAll('.compare-build-sources > div')];
      assert.match(headers[0].textContent,new RegExp('Original training page '+pageA));
      assert.match(headers[1].textContent,new RegExp('Original training page '+pageB));
      assert.match(ui.$('#compareTraining').textContent,/Nut Allergy/);
      assert.match(ui.$('#compareTraining').textContent,/Historical reference/);
      ui.click('[data-action="compare-open-profile"]');
      await until(()=>ui.$('#profileTitle').textContent.includes(from.endsWith('3')?'Vol. 2':'Vol. 3'));
      ui.click('[data-action="previous-profile"]');
      await until(()=>ui.$('#compareTraining')?.open);
      assert.equal(ui.$('#compareOutput').dataset.compareId,to);
    }finally{ui.close();}
  }
  const ui=await mount('?drink=fortunate-son');
  try{assert.equal(ui.$('[data-action="compare-recipe-version"]'),null);}finally{ui.close();}
});

test('Service brief shows source-dated overlapping cocktail menu sections without assigning historical recipes',async()=>{
  const ui=await mount('?drink=frozen-bourbon-milk-punch');
  try{
    const sections=ui.$('#profileMenuSections');
    assert.ok(sections);
    assert.match(sections.textContent,/Frozen.*After-dinner.*Happy hour/s);
    assert.match(sections.textContent,/2026-12-24/);
    assert.match(sections.textContent,/not.*stock|not.*availability/i);
    assert.match(sections.querySelector('a').href,/voodoobayou.com\/menu/);
  }finally{ui.close();}
  const old=await mount('?drink=blanche-devereaux-vol-2');
  try{assert.equal(old.$('#profileMenuSections'),null);}finally{old.close();}
});

test('cocktail menu section filter scopes search, persists across profile return, and clears without losing explicit family',async()=>{
  const ui=await mount('?family=Cocktail&menuSection=after-dinner');
  try{
    const select=ui.$('#menuSectionSelect');
    assert.ok(select);
    assert.equal(select.value,'after-dinner');
    assert.equal(ui.$('#resultCount').textContent,'5 profiles');
    const ids=[...ui.win.document.querySelectorAll('.catalog-card')].map(e=>e.dataset.cardId);
    assert.equal(ids.length,5);
    assert.ok(ids.includes('hooo-lawd')&&ids.includes('frozen-bourbon-milk-punch'));
    assert.ok(ui.$('[data-filter="menuSection"]'));
    ui.click('.card-open[data-drink-id="hooo-lawd"]');
    ui.click('.profile-back');
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
    assert.equal(select.value,'after-dinner');
    assert.equal(new URL(ui.win.location.href).searchParams.get('menuSection'),'after-dinner');
    select.value='brunch';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.equal(ui.$('#resultCount').textContent,'7 profiles');
    ui.click('[data-filter="menuSection"]');
    assert.equal(select.value,'');
    assert.equal(ui.$('#resultCount').textContent,'34 profiles');
    assert.equal(new URL(ui.win.location.href).searchParams.get('family'),'Cocktail');
    assert.equal(new URL(ui.win.location.href).searchParams.has('menuSection'),false);
  }finally{ui.close();}
});

test('direct menu-section browsing returns to the exact origin profile, reading position and prior search',async()=>{
  const ui=await mount('?q=Hooo+Lawd');
  try{
    const first=ui.$('.card-open');first.click();await pause();
    const originURL=ui.win.location.href;
    const target=ui.$('[data-action="browse-menu-section"][data-section="after-dinner"]');
    assert.ok(target);
    ui.$('.profile-scroll').scrollTop=521;
    target.click();
    const ret=ui.$('[data-action="return-pairing-profile"]');
    assert.equal(ret.hidden,false);
    assert.match(ret.textContent,/Hooo Lawd/);
    assert.equal(ui.$('#resultCount').textContent,'5 profiles');
    assert.equal(new URL(ui.win.location.href).searchParams.get('menuSection'),'after-dinner');
    assert.equal(new URL(ui.win.location.href).searchParams.has('q'),false);
    ui.click('.card-open[data-drink-id="grasshopper"]');
    ui.click('.profile-back');
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
    assert.equal(ret.hidden,false);
    ret.click();
    await until(()=>ui.$('#profileTitle').textContent==='Hooo Lawd');
    await until(()=>ui.win.document.activeElement.dataset.action==='browse-menu-section');
    assert.equal(ui.win.document.activeElement.dataset.section,'after-dinner');
    assert.equal(ui.$('.profile-scroll').scrollTop,521);
    assert.equal(ui.win.location.href,originURL);
    ui.click('.profile-back');
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
    assert.equal(ui.$('#searchInput').value,'Hooo Lawd');
    await until(()=>ui.win.document.activeElement.dataset.drinkId==='hooo-lawd');
  }finally{ui.close();}
});

test('menu section exploration validates direct links and clears contextual return when section is changed',async()=>{
  const ui=await mount('?drink=frozen-bourbon-milk-punch');
  try{
    const controls=[...ui.win.document.querySelectorAll('[data-action="browse-menu-section"]')];
    assert.deepEqual(controls.map(e=>e.dataset.section),['frozen','after-dinner','happy-hour']);
    const link=controls[0];link.dataset.section='brunch';link.click();
    assert.equal(ui.$('#profileTitle').textContent,'Frozen Bourbon Milk Punch');
    controls[1].click();
    assert.equal(ui.$('[data-action="return-pairing-profile"]').hidden,false);
    const select=ui.$('#menuSectionSelect');select.value='brunch';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.equal(ui.$('[data-action="return-pairing-profile"]').hidden,true);
    assert.equal(ui.$('#resultCount').textContent,'7 profiles');
  }finally{ui.close();}
});

test('a multi-section profile restores the exact activated menu-section button rather than the first one',async()=>{
  const ui=await mount('?drink=frozen-bourbon-milk-punch');
  try{
    ui.click('[data-action="browse-menu-section"][data-section="happy-hour"]');
    ui.click('[data-action="return-pairing-profile"]');
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='false');
    await until(()=>ui.win.document.activeElement.dataset.action==='browse-menu-section');
    assert.equal(ui.win.document.activeElement.dataset.section,'happy-hour');
  }finally{ui.close();}
});

test('menu-only named product results and source notes do not invent a training page or PDF',async()=>{
  const ui=await mount('?q=Irvine+Vodka');
  try{
    const panel=ui.$('#supplementalProductResults');
    assert.equal(panel.hidden,false);
    panel.querySelector('details').open=true;
    assert.match(panel.textContent,/Recorded menu ingredient: Irvine Vodka/);
    assert.doesNotMatch(panel.textContent,/Original training page/);
    ui.click('#supplementalProductResults [data-ingredient-note-jump="irvines-vodka"]');
    const note=ui.$('[data-product-note="irvines-vodka"]');
    assert.match(note.textContent,/Recorded menu ingredient: Irvine Vodka/);
    assert.doesNotMatch(note.textContent,/Original training page|null|undefined/);
    assert.deepEqual([...note.querySelectorAll('a')].map(a=>a.href),['https://www.irvinespirits.com/spirits','https://boardroomspirits.com/product/irvines-vodka/','https://voodoobayou.com/menu/']);
    assert.equal(note.querySelector('a[href="https://voodoobayou.com/menu/"]')!==null,true);
    assert.equal(note.querySelector('a[href$=".pdf"]'),null);
    assert.equal(ui.$('#profileTraining'),null);
    ui.click('.profile-back');
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
    await until(()=>ui.win.document.activeElement.dataset.ingredientNoteJump==='irvines-vodka');
  }finally{ui.close();}
  const sh=await mount('?q=Charleston&training=1&trainingField=ingredients');
  try{
    assert.equal(sh.$('#supplementalProductResults').hidden,true);
    sh.click('.card-open[data-drink-id="shakeys-cajun-bloody-mary"]');
    assert.ok(sh.$('[data-product-note="charleston-fresh-veggie"]'));
    assert.equal(sh.$('#profileTraining [data-profile-section="profileIngredientNotes"]'),null);
    assert.match(sh.$('#profileTraining').textContent,/Top with Charleston Bloody Mary Mix/);
  }finally{sh.close();}
});

test('exact recorded ingredient names jump to their own in-profile product note without opening a second drink',async()=>{
  const ui=await mount('?drink=endless-bloody-mary');
  try{
    const url=ui.win.location.href;
    const controls=[...ui.$('#profileIngredients').querySelectorAll('[data-profile-note]')];
    assert.deepEqual(controls.map(e=>e.dataset.profileNote),['irvines-vodka','zing-zang-bloody-mary']);
    assert.match(controls[0].textContent,/Irvine Vodka/);
    assert.match(controls[1].textContent,/Zing Zang Bloody Mary Mix/);
    assert.equal(ui.$('#profileIngredientNotes').open,false);
    controls[1].click();
    assert.equal(ui.$('#profileIngredientNotes').open,true);
    assert.equal(ui.win.document.activeElement,ui.$('[data-product-note="zing-zang-bloody-mary"]'));
    assert.equal(ui.win.location.href,url);
    assert.equal(ui.$('#profileTitle').textContent,'Endless Bloody Mary');
    controls[0].click();
    assert.equal(ui.win.document.activeElement,ui.$('[data-product-note="irvines-vodka"]'));
    assert.equal(ui.win.location.href,url);
    assert.equal(ui.$('#profileIngredients [data-drink-id]'),null);
  }finally{ui.close();}
  const sh=await mount('?drink=shakeys-cajun-bloody-mary');
  try{
    assert.ok(sh.$('#profileIngredients [data-drink-id="grey-goose-vodka"]'));
    const button=sh.$('#profileIngredients [data-profile-note="charleston-fresh-veggie"]');
    assert.ok(button);
    button.click();
    assert.equal(sh.win.document.activeElement,sh.$('[data-product-note="charleston-fresh-veggie"]'));
    assert.equal(sh.$('#profileTraining [data-profile-note]'),null);
    assert.match(sh.$('#profileTraining').textContent,/Top with Charleston Bloody Mary Mix/);
  }finally{sh.close();}
});

test('product note practice uses exact selected references, independently pauses and continues bounded unique batches',async()=>{
  const ui=await mount('?q=Endless+Bloody+Mary');
  try{
    const button=ui.$('[data-action="study-start-products"]');
    assert.ok(button);assert.equal(button.hidden,false);assert.match(button.textContent,/Study products \(2\)/);
    button.click();
    const question=ui.$('#studyQuestion').textContent;
    assert.match(question,/Irvine|Zing Zang/);
    ui.click('[data-action="study-reveal"]');
    assert.match(ui.$('#studyAnswer').textContent,/Recorded menu ingredient/);
    assert.match(ui.$('#studyAnswer').textContent,/not.*venue/i);
    assert.doesNotMatch(ui.$('#studyAnswer').textContent,/Original training page/);
    assert.equal(ui.$('[data-action="study-open-profile"]'),null);
    ui.click('[data-action="study-exit"]');
    assert.match(button.textContent,/Resume products/);
    assert.ok(JSON.parse(ui.win.sessionStorage.getItem('voodoo:study-session:v1')).rounds.products.revealed);
    ui.click('[data-action="study-start-products"]');
    assert.equal(ui.$('#studyQuestion').textContent,question);
    ui.click('[data-action="study-end"]');
    assert.equal(ui.win.sessionStorage.getItem('voodoo:study-session:v1'),null);
  }finally{ui.close();}
  const all=await mount('?family=Cocktail');
  try{
    assert.match(all.$('[data-action="study-start-products"]').textContent,/\(22\)/);
    all.click('[data-action="study-start-products"]');
    const seen=new Set();
    for(const length of [10,10,2]){
      for(let i=0;i<length;i++){
        const question=all.$('#studyQuestion').textContent;assert.equal(seen.has(question),false);seen.add(question);
        all.click('[data-action="study-reveal"]');all.click('[data-action="study-next"]');
      }
      if(length===10)all.click('[data-action="study-continue"]');
    }
    assert.equal(seen.size,22);
    assert.equal(all.$('[data-action="study-continue"]'),null);
  }finally{all.close();}
  const home=await mount('');
  try{assert.equal(home.$('[data-action="study-start-products"]').hidden,true);}finally{home.close();}
});

test('multi-membership menu browse lists each section once, with descriptive actions and dated scope',async()=>{
  const ui=await mount('?drink=frozen-bourbon-milk-punch');
  try{
    const section=ui.$('#profileMenuSections');
    for(const label of ['Frozen cocktails','After-dinner drinks','Happy hour cocktails']){
      assert.equal(section.textContent.split(label).length-1,1,label);
    }
    const buttons=[...section.querySelectorAll('[data-action="browse-menu-section"]')];
    assert.equal(buttons.length,3);
    assert.ok(buttons.every(e=>e.getAttribute('aria-label')?.startsWith('Browse ')&&!e.textContent.startsWith('Browse ')));
    assert.match(section.textContent,/2026-12-24/);
    assert.match(section.textContent,/not.*stock/i);
    ui.click('[data-action="browse-menu-section"][data-section="happy-hour"]');
    assert.equal(ui.$('#resultCount').textContent,'8 profiles');
    ui.click('[data-action="return-pairing-profile"]');
    await until(()=>ui.win.document.activeElement.dataset.section==='happy-hour');
  }finally{ui.close();}
});

test('exact product-note searches support targeted practice even without matching ordinary drink profiles',async()=>{
  const ui=await mount('?q=Caff%C3%A8+Borghetti');
  try{
    assert.equal(ui.$('#resultCount').textContent,'0 profiles');
    const button=ui.$('[data-action="study-start-products"]');
    assert.equal(button.hidden,false);
    assert.match(button.textContent,/Study products \(1\)/);
    button.click();
    assert.match(ui.$('#studyQuestion').textContent,/Caffè Borghetti/);
    ui.click('[data-action="study-reveal"]');
    const answer=ui.$('#studyAnswer');
    for(const name of ['Hooo Lawd','The Big Lebowski','Turbo Lover Espresso Martini'])assert.match(answer.textContent,new RegExp(name));
    assert.doesNotMatch(answer.textContent,/Tempus Fugit/);
    ui.click('[data-action="study-end"]');
    ui.click('.family-tab[data-family="Wine"]');
    assert.equal(button.hidden,true);
    assert.equal(ui.$('#supplementalProductResults').hidden,true);
  }finally{ui.close();}
  const named=await mount('?q=Irvine+Vodka');
  try{
    assert.match(named.$('[data-action="study-start-products"]').textContent,/\(1\)/);
    named.click('[data-action="study-start-products"]');
    assert.match(named.$('#studyQuestion').textContent,/Irvine/);
    named.click('[data-action="study-reveal"]');
    assert.doesNotMatch(named.$('#studyAnswer').textContent,/Zing Zang/);
  }finally{named.close();}
});

test('recorded ingredient comparison labels only exact common wording, never ingredient equivalence',async()=>{
  const catalog=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries;
  const ui=await mount('?drink=blanche-devereaux-vol-3');
  try{
    ui.click('#profileSections > summary');ui.click('[data-profile-section="profileCompare"]');
    const field=ui.$('#compareSearch');field.value='Blanche Devereaux';field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    ui.click('[data-compare-id="blanche-devereaux-vol-2"]');
    const row=ui.$('#compareIngredientRow');
    assert.match(row.textContent,/Same wording.*exact.*not.*equivalent/is);
    const columns=row.querySelectorAll('.compare-columns > div');
    for(const [i,id] of ['blanche-devereaux-vol-3','blanche-devereaux-vol-2'].entries()){
      const lines=[...columns[i].querySelectorAll('li')];
      assert.deepEqual(lines.map(li=>li.querySelector('.compare-source-line').textContent),catalog.find(e=>e.id===id).ingredients);
      assert.deepEqual(lines.filter(li=>li.querySelector('.compare-shared-wording')).map(li=>li.querySelector('.compare-source-line').textContent),['grapefruit','cinnamon']);
      assert.ok(lines.filter(li=>li.querySelector('.compare-shared-wording')).every(li=>li.querySelector('.compare-shared-wording').textContent==='Same wording'));
    }
    assert.match(columns[0].textContent,/Nut Allergy/i);
    field.value='Casamigos Blanco';field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    ui.click('[data-compare-id="casamigos-blanco"]');
    assert.equal(ui.$('#compareIngredientRow .compare-shared-wording'),null);
    assert.match(ui.$('#compareIngredientRow').textContent,/No ingredient list recorded/);
    assert.doesNotMatch(ui.$('#compareIngredientRow').textContent,/Same wording/);
  }finally{ui.close();}
});

test('recorded wording never merges different case, measures, punctuation or special characters',async()=>{
  const catalog=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8'));
  const first=['lime','1 oz Lime','Shared <spice>','Shared <spice>','N/A'];
  const second=['Lime','2 oz Lime','Shared <spice>','N/A'];
  catalog.entries.find(e=>e.id==='blanche-devereaux-vol-3').ingredients=first;
  catalog.entries.find(e=>e.id==='blanche-devereaux-vol-2').ingredients=second;
  const ui=await mount('?drink=blanche-devereaux-vol-3',{fetch:async path=>path.includes('drinks')?new Response(JSON.stringify(catalog)):new Response(readFileSync(new URL(path,root),'utf8'))});
  try{
    ui.click('#profileSections > summary');ui.click('[data-profile-section="profileCompare"]');
    const field=ui.$('#compareSearch');field.value='Blanche Devereaux';field.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    ui.click('[data-compare-id="blanche-devereaux-vol-2"]');
    const row=ui.$('#compareIngredientRow');
    const columns=row.querySelectorAll('.compare-columns > div');
    for(const [i,expected] of [first,second].entries()){
      const lines=[...columns[i].querySelectorAll('li')];
      assert.deepEqual(lines.map(li=>li.querySelector('.compare-source-line').textContent),expected);
      assert.deepEqual(lines.filter(li=>li.querySelector('.compare-shared-wording')).map(li=>li.querySelector('.compare-source-line').textContent),expected.filter(line=>line==='Shared <spice>'));
      assert.equal(columns[i].querySelector('spice'),null);
    }
  }finally{ui.close();}
});

test('original build comparison marks literal shared wording only inside the same source field',async()=>{
  const {getBuildSheet}=await import('../js/build-sheets.js');
  const catalog=JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')).entries;
  const ui=await mount('?drink=the-big-lebowski');
  try{
    ui.click('#profileSections > summary');ui.click('[data-profile-section="profileCompare"]');
    const input=ui.$('#compareSearch');input.value='Hooo Lawd';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    ui.click('[data-compare-id="hooo-lawd"]');
    const training=ui.$('#compareTraining');training.open=true;
    assert.match(training.textContent,/Same wording.*exact.*same field/is);
    const expected={ingredients:['1 oz Whipped Cream'],build:['Stirred, Strained with Cream Layered on Top Using Bar Spoon'],ice:[],presentation:[]};
    for(const [key,matching] of Object.entries(expected)){
      const field=training.querySelector('[data-build-field="'+key+'"]');
      for(const [i,id] of ['the-big-lebowski','hooo-lawd'].entries()){
        const lines=[...field.querySelectorAll('.compare-columns > div')[i].querySelectorAll('li')];
        assert.deepEqual(lines.map(li=>li.querySelector('.compare-source-line').textContent),getBuildSheet(catalog.find(e=>e.id===id)).text[key]);
        assert.deepEqual(lines.filter(li=>li.querySelector('.compare-shared-wording')).map(li=>li.querySelector('.compare-source-line').textContent),matching);
      }
    }
    assert.equal(ui.$('#compareIngredientRow .compare-shared-wording'),null);
    assert.match(training.textContent,/not confirmed current house recipes.*Not allergen verification/is);
  }finally{ui.close();}
});

test('identical training wording in different fields is never labelled as a shared line',async()=>{
  const ui=await mount('?drink=fortunate-son');
  try{
    ui.click('#profileSections > summary');ui.click('[data-profile-section="profileCompare"]');
    const input=ui.$('#compareSearch');input.value='Breakfast Old Fashioned';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    ui.click('[data-compare-id="breakfast-old-fashioned"]');
    const training=ui.$('#compareTraining');training.open=true;
    const text='2 Dashes Angostura Bitters';
    for(const [field,column] of [['presentation',0],['ingredients',1]]){
      const lines=[...training.querySelector('[data-build-field="'+field+'"]').querySelectorAll('.compare-columns > div')[column].querySelectorAll('li')];
      const target=lines.find(li=>li.querySelector('.compare-source-line').textContent===text);
      assert.ok(target,field);
      assert.equal(target.querySelector('.compare-shared-wording'),null);
    }
  }finally{ui.close();}
});

test('ordinary drink comparison leads with palate and keeps strength ahead of long recipe references',async()=>{
  const ui=await mount('?drink=the-big-lebowski');
  try{
    ui.click('#profileSections > summary');ui.click('[data-profile-section="profileCompare"]');
    const input=ui.$('#compareSearch');input.value='Hooo Lawd';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    ui.click('[data-compare-id="hooo-lawd"]');
    const rows=[...ui.$('#compareOutput').querySelectorAll('.compare-row')].map(row=>row.querySelector('h4').textContent);
    assert.deepEqual(rows.slice(0,6),['Palate','Aroma','Body','Finish','Strength reference','Recorded ingredients']);
    assert.deepEqual(rows.slice(6),['Food pairing suggestions','Evidence and availability']);
    assert.ok(ui.$('#compareTraining'));
    assert.equal(ui.$('#compareTraining').open,false);
    assert.equal(ui.win.document.activeElement,ui.$('#compareHeading'));
  }finally{ui.close();}
});

test('exact product search in presentation uses the matching original field and one scoped practice example',async()=>{
  const ui=await mount('?q=Angostura+Aromatic+Bitters&training=1&trainingField=presentation');
  try{
    assert.equal(ui.$('#resultCount').textContent,'0 profiles');
    const panel=ui.$('#supplementalProductResults');
    assert.equal(panel.hidden,false);
    assert.match(panel.textContent,/1 product, 1 recipe reference/);
    assert.match(panel.textContent,/Fortunate Son.*Original training page 15 · Glass and garnish: 2 Dashes Angostura Bitters/is);
    assert.doesNotMatch(panel.textContent,/Breakfast Old Fashioned|Private Barrel/i);
    ui.click('[data-action="study-start-products"]');
    assert.match(ui.$('#studyQuestion').textContent,/Angostura Aromatic Bitters/i);
    ui.click('[data-action="study-reveal"]');
    assert.match(ui.$('#studyAnswer').textContent,/Original training page 15 · Glass and garnish/);
    assert.doesNotMatch(ui.$('#studyAnswer').textContent,/Breakfast Old Fashioned|Private Barrel Old Fashioned/i);
    ui.click('[data-action="study-end"]');
    const select=ui.$('#trainingFieldSelect');select.value='ingredients';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.match(panel.textContent,/Breakfast Old Fashioned.*Original training page 22/is);
    assert.doesNotMatch(panel.textContent,/Fortunate Son|Private Barrel/i);
    select.value='ice';select.dispatchEvent(new ui.win.Event('change',{bubbles:true}));
    assert.equal(panel.hidden,true);
    assert.equal(ui.$('[data-action="study-start-products"]').hidden,true);
  }finally{ui.close();}
});

test('original garnish reference opens the named product note without changing field or route',async()=>{
  const ui=await mount('?drink=fortunate-son');
  try{
    const presentation=ui.$('#profileTraining [data-training-field="presentation"]');
    const button=presentation.querySelector('[data-profile-note="angostura-aromatic-bitters"]');
    assert.ok(button);
    assert.match(button.textContent,/2 Dashes Angostura Bitters/);
    assert.equal(ui.$('#profileTraining [data-training-field="ingredients"] [data-profile-note="angostura-aromatic-bitters"]'),null);
    button.click();
    const note=ui.$('[data-product-note="angostura-aromatic-bitters"]');
    assert.equal(ui.win.document.activeElement,note);
    assert.match(note.textContent,/Original training page 15 · Glass and garnish: 2 Dashes Angostura Bitters/);
    assert.ok(note.querySelector('a[href="./assets/build-sheets/fortunate-son.pdf"]'));
    assert.equal(ui.$('#profileTitle').textContent,'Fortunate Son');
  }finally{ui.close();}
  const p=await mount('?drink=blantons-private-barrel-old-fashioned');
  try{
    const note=p.$('[data-product-note="angostura-aromatic-bitters"]');
    assert.ok(note);
    assert.match(note.textContent,/Recorded menu ingredient: Angostura bitters/);
    assert.equal(note.querySelector('a[href$=".pdf"]'),null);
  }finally{p.close();}
});

test('opening an exact product note retries a browser-deferred first focus without losing the destination',async()=>{
  const ui=await mount('?q=Angostura+Aromatic+Bitters&training=1&trainingField=presentation');
  try{
    const original=ui.win.HTMLElement.prototype.focus;
    let attempts=0;
    ui.win.HTMLElement.prototype.focus=function(options){
      if(this.dataset.productNote==='angostura-aromatic-bitters'&&++attempts===1){
        // Simulate a real rendering engine rejecting focus while the
        // just-opened modal is becoming visible, not a lost route.
        ui.win.document.activeElement.blur();
        return;
      }
      return original.call(this,options);
    };
    ui.click('#supplementalProductResults [data-ingredient-note-jump="angostura-aromatic-bitters"]');
    const note=ui.$('[data-product-note="angostura-aromatic-bitters"]');
    await until(()=>ui.win.document.activeElement===note);
    assert.equal(attempts,2);
    assert.equal(ui.$('#profileTitle').textContent,'Fortunate Son');
    assert.equal(ui.$('#profileIngredientNotes').open,true);
  }finally{ui.close();}
});

test('deferred profile focus never replaces a different intentional focus inside the dialog',async()=>{
  const ui=await mount('?q=Angostura+Aromatic+Bitters&training=1&trainingField=presentation');
  try{
    const original=ui.win.HTMLElement.prototype.focus;
    let attempts=0;
    ui.win.HTMLElement.prototype.focus=function(options){
      if(this.dataset.productNote==='angostura-aromatic-bitters'){
        attempts++;
        original.call(ui.$('.profile-back'),options);
        return;
      }
      return original.call(this,options);
    };
    ui.click('#supplementalProductResults [data-ingredient-note-jump="angostura-aromatic-bitters"]');
    await until(()=>ui.win.document.activeElement===ui.$('.profile-back'));
    await pause(400);
    assert.equal(attempts,1);
    assert.equal(ui.win.document.activeElement,ui.$('.profile-back'));
  }finally{ui.close();}
});

test('a twice-deferred note gets one bounded retry but never refocuses a closed profile',async()=>{
  for(const closeEarly of [false,true]){
    const ui=await mount('?q=Angostura+Aromatic+Bitters&training=1&trainingField=presentation');
    try{
      const original=ui.win.HTMLElement.prototype.focus;
      let attempts=0;
      ui.win.HTMLElement.prototype.focus=function(options){
        if(this.dataset.productNote==='angostura-aromatic-bitters'&&++attempts<=2){
          ui.win.document.activeElement.blur();
          return;
        }
        return original.call(this,options);
      };
      ui.click('#supplementalProductResults [data-ingredient-note-jump="angostura-aromatic-bitters"]');
      await until(()=>attempts===2);
      if(closeEarly){
        ui.click('.profile-back');
        await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
        await pause(400);
        assert.equal(attempts,2);
      }else{
        await until(()=>ui.win.document.activeElement===ui.$('[data-product-note="angostura-aromatic-bitters"]'));
        assert.equal(attempts,3);
      }
    }finally{ui.close();}
  }
});

test('canonical Gray Whale producer note adds exact botanical context without changing existing tasting or Pimp Chalice link',async()=>{
  const ui=await mount('?drink=gray-whale-gin');
  try{
    const details=ui.$('#profileIngredientNotes');
    assert.ok(details);
    assert.match(details.querySelector('summary').textContent,/Producer product reference/);
    assert.ok(ui.$('#profileSections [data-profile-section="profileIngredientNotes"]'));
    ui.click('#profileSections > summary');ui.click('#profileSections [data-profile-section="profileIngredientNotes"]');
    const note=ui.$('[data-product-note="gray-whale-gin"]');
    assert.ok(note);
    assert.equal(details.open,true);
    assert.match(note.textContent,/Gray Whale Gin.*citrus.*mint.*pine.*almond.*kombu.*dry/is);
    assert.ok(note.querySelector('a[href="https://graywhalespirits.com/pages/gin"]'));
    assert.ok(note.querySelector('a[href="https://voodoobayou.com/menu/"]'));
    assert.doesNotMatch(note.textContent,/Brancamenta/);
    assert.match(ui.$('#profileTasting').textContent,/Minty and slightly mineral/);
  }finally{ui.close();}
});

test('historical menu and training spellings open the canonical profile and keep original-source search separate',async()=>{
  const ui=await mount('?q=Grey+Whale+Gin');
  try{
    const first=ui.$('.catalog-card');
    assert.equal(first.dataset.cardId,'gray-whale-gin');
    assert.match(first.querySelector('.card-search-excerpts').textContent,/Original training spelling · p27: Grey Whale Gin/);
    assert.ok(ui.$('[data-card-id="pimp-chalice"]'));
    ui.click('[data-card-id="gray-whale-gin"] .card-open');
    await until(()=>ui.$('#profileTasting')?.textContent.includes('Minty and slightly mineral'));
    ui.click('.profile-back');
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
    assert.equal(ui.$('#searchInput').value,'Grey Whale Gin');
    assert.equal(ui.$('.catalog-card').dataset.cardId,'gray-whale-gin');
  }finally{ui.close();}
  const training=await mount('?q=Grey+Whale+Gin&training=1&trainingField=ingredients');
  try{
    assert.equal(training.$('.catalog-card').dataset.cardId,'pimp-chalice');
    assert.equal(training.$('[data-card-id="gray-whale-gin"]'),null);
    assert.match(training.$('.card-training-match').textContent,/0.75 oz Grey Whale Gin/);
  }finally{training.close();}
});

test('original mapped library products are directly actionable on the exact ingredient line, without a duplicate list',async()=>{
  const ui=await mount('?drink=pimp-chalice');
  try{
    const training=ui.$('#profileTraining');training.open=true;
    const lines=[...training.querySelectorAll('[data-training-field="ingredients"] li')];
    const grey=lines.find(li=>li.textContent==='0.75 oz Grey Whale Gin');
    assert.ok(grey,'original line remains byte-for-byte readable');
    const direct=grey.querySelector('.ingredient-reference-link[data-drink-id="gray-whale-gin"]');
    assert.ok(direct,'exact original line itself opens the library product');
    assert.equal(direct.dataset.referenceSource,'training');
    assert.match(direct.getAttribute('aria-label'),/Gray Whale Gin.*original training ingredient reference/);
    assert.equal(training.querySelectorAll('.ingredient-reference-link[data-drink-id="gray-whale-gin"]').length,1);
    assert.equal(training.querySelectorAll('[data-training-field="ingredients"] .ingredient-reference-link').length,2);
    assert.match(training.querySelector('[data-training-field="ingredients"]').textContent,/separate library references/i);
    ui.$('.profile-scroll').scrollTop=640;direct.focus();direct.click();
    assert.equal(ui.$('#profileTitle').textContent,'Gray Whale Gin');
    ui.click('[data-action="previous-profile"]');
    await until(()=>ui.$('#profileTitle').textContent==='Pimp Chalice');
    await until(()=>ui.win.document.activeElement.dataset.drinkId==='gray-whale-gin');
    assert.equal(ui.win.document.activeElement.closest('li').textContent,'0.75 oz Grey Whale Gin');
    assert.equal(ui.$('#profileTraining').open,true);
    assert.equal(ui.$('.profile-scroll').scrollTop,640);
  }finally{ui.close();}
});

test('every mapped supplemental ingredient is actionable at its original line and opens the exact note',async()=>{
  const ui=await mount('?drink=espresso-old-fashioned');
  try{
    ui.$('#profileTraining').open=true;
    const ingredients=ui.$('#profileTraining [data-training-field="ingredients"]');
    const {getBuildSheet}=await import('../js/build-sheets.js');
    const sheet=getBuildSheet({id:'espresso-old-fashioned',family:'Cocktail'});
    assert.deepEqual([...ingredients.querySelectorAll('li')].map(li=>li.textContent),sheet.text.ingredients);
    for(const [line,product] of [['1 oz Pierre Ferrand Cognac','ferrand-cognac-reference'],['.5 oz Hoodoo Chicory Liqueur','hoodoo-chicory'],['3 Drops Regans Orange Bitters','regans-orange-bitters']]){
      const row=[...ingredients.querySelectorAll('li')].find(li=>li.textContent===line);
      const direct=row.querySelector('button[data-profile-section="profileIngredientNotes"][data-profile-note="'+product+'"]');
      assert.ok(direct,line);
      direct.focus();direct.click();
      const note=ui.$('[data-product-note="'+product+'"]');
      await until(()=>ui.win.document.activeElement===note);
      assert.equal(ui.$('#profileIngredientNotes').open,true);
      assert.equal(ui.$('#profileTitle').textContent,'Espresso Old Fashioned');
      assert.match(note.textContent,/Original training page 2/);
    }
    assert.equal(ingredients.querySelectorAll('.training-inline-product-note[data-profile-note]').length,3);
    assert.match(ingredients.textContent,/underlined.*product notes/i);
  }finally{ui.close();}
});

test('product notes return directly to the exact original training field and line without changing routes',async()=>{
  const ui=await mount('?drink=fortunate-son');
  try{
    const note=ui.$('[data-product-note="angostura-aromatic-bitters"]');
    ui.$('#profileIngredientNotes').open=true;
    const direct=note.querySelector('button[data-profile-section="profileTraining"][data-training-note="angostura-aromatic-bitters"]');
    assert.ok(direct,'note can return to its exact source line');
    assert.equal(direct.dataset.trainingField,'presentation');
    const route=ui.win.location.href;
    direct.focus();direct.click();
    const target=ui.$('#profileTraining [data-training-field="presentation"] [data-profile-note="angostura-aromatic-bitters"]');
    await until(()=>ui.win.document.activeElement===target);
    assert.equal(target.textContent,'2 Dashes Angostura Bitters');
    assert.equal(ui.$('#profileTraining').open,true);
    assert.equal(ui.win.location.href,route);
    assert.equal(ui.$('#profileTitle').textContent,'Fortunate Son');
    assert.equal(ui.$('#profileTraining [data-training-field="ingredients"] [data-profile-note="angostura-aromatic-bitters"]'),null);
  }finally{ui.close();}
  const menuOnly=await mount('?drink=blantons-private-barrel-old-fashioned');
  try{
    assert.equal(menuOnly.$('[data-product-note="angostura-aromatic-bitters"] [data-training-note]'),null);
  }finally{menuOnly.close();}
});

test('dated supplementary tastings remain visibly separate from the existing catalog and link the exact independent review',async()=>{
  const cases=[
    ['licor-43-original',/2012.*historical/i,/syrup.*vanilla.*toffee.*cocoa/is,'https://www.diffordsguide.com/beer-wine-spirits/1632/licor-43-original'],
    ['stgermain-elderflower-liqueur',/2023.*sample/i,/lychee.*syrup.*gooseberry/is,'https://www.diffordsguide.com/beer-wine-spirits/182/st-germain-elderflower-liqueur'],
    ['amaro-nonino-quintessentia',/March 2026.*sample date not stated/i,/apricot.*caramel.*gentian/is,'https://www.diffordsguide.com/beer-wine-spirits/6682/amaro-nonino-quintessentia'],
  ];
  for(const [id,date,notes,url] of cases){
    const ui=await mount('?drink='+id);
    try{
      const supplemental=ui.$('#profileTasting [data-independent-tasting]');
      assert.ok(supplemental,id);
      assert.match(supplemental.textContent,date);
      assert.match(supplemental.textContent,notes);
      assert.match(supplemental.textContent,/not.*venue bottle/i);
      assert.equal(supplemental.querySelector('a').href,url);
      assert.match(supplemental.querySelector('a').getAttribute('aria-label'),/Difford.*review/i);
      assert.ok(ui.$('#profileTasting .tasting-prose'),'existing catalog stages remain');
      assert.equal(ui.$('#profileIngredientNotes [data-independent-tasting]'),null);
    }finally{ui.close();}
  }
  // Round525 adds an exact Gray Whale blind sample, not the producer note
  // or another gin. Preserve the missing-evidence case on unresolved Ghost.
  const gray=await mount('?drink=gray-whale-gin');
  try{
    const review=gray.$('#profileTasting [data-independent-tasting]');assert.ok(review);
    assert.match(review.textContent,/August 1, 2019.*43%/is);
    assert.equal(review.querySelector('a').href,'https://www.wineenthusiast.com/buying-guide/gray-whale-gin/');
    assert.equal(gray.$('#profileIngredientNotes [data-independent-tasting]'),null);
  }finally{gray.close();}
  const unrelated=await mount('?drink=ghost-blanco-tequila');
  try{assert.equal(unrelated.$('[data-independent-tasting]'),null);}finally{unrelated.close();}
});

test('legacy capitalized whiskey category deep link selects the unified tab and restores eight-profile collection on Back',async()=>{
  const ui=await mount('?family=Whiskey&category=American+Whiskey');
  try{
    const tab=ui.$('[data-category="American whiskey"]');
    assert.ok(tab);
    assert.equal(tab.getAttribute('aria-pressed'),'true');
    assert.match(tab.getAttribute('aria-label'),/8 matching profiles/);
    assert.equal(ui.$('[data-category="American Whiskey"]'),null);
    assert.match(ui.$('#resultCount').textContent,/^8 profiles/);
    assert.equal(new URL(ui.win.location.href).searchParams.get('category'),'American whiskey');
    ui.click('[data-card-id="high-west-american-prairie"] .card-open');
    assert.ok(ui.$('#profileTitle').textContent.includes('High West American Prairie'));
    ui.click('.profile-back');
    await until(()=>ui.$('#profileLayer').getAttribute('aria-hidden')==='true');
    assert.equal(ui.$('[data-category="American whiskey"]').getAttribute('aria-pressed'),'true');
    assert.match(ui.$('#resultCount').textContent,/^8 profiles/);
    await until(()=>ui.win.document.activeElement.closest('[data-card-id]')?.dataset.cardId==='high-west-american-prairie');
    assert.equal(ui.win.document.activeElement.closest('[data-card-id]')?.dataset.cardId,'high-west-american-prairie');
  }finally{ui.close();}
});

test('additional dated market tastings and BTI source are visible without asserting venue strength',async()=>{
  for(const [id,label,href] of [
    ['campari',/2024 · 25% reference sample/,'https://www.diffordsguide.com/beer-wine-spirits/190/campari-bitter'],
    ['stoli-vanil',/2024 · 37.5% reference sample/,'https://www.diffordsguide.com/beer-wine-spirits/1178/stoli-vanilla-vodka'],
    ['santa-teresa-1796',/Beverage Testing Institute · March 25, 2026/,'https://www.tastings.com/Spirits-Review/Santa-Teresa-1796-Triple-Aged-Solera-Rum-Venezuela-05-01-2026.aspx'],
    ['amaro-di-angostura',/2015 historical sample/,'https://www.diffordsguide.com/beer-wine-spirits/5112/amaro-di-angostura'],
    ['luxardo-maraschino-originale',/June 2026 sample/,'https://www.diffordsguide.com/beer-wine-spirits/237/luxardo-maraschino-liqueur'],
  ]){
    const ui=await mount('?drink='+id);
    try{
      const note=ui.$('#profileTasting [data-independent-tasting]');
      assert.ok(note,id);assert.match(note.textContent,label);assert.equal(note.querySelector('a').href,href);
      assert.match(note.textContent,/not confirmation of the current venue bottle/);
      if(id==='campari'||id==='stoli-vanil')assert.match(ui.$('#profileService').textContent,/Check bottle label|Venue expression, release or market strength is not established/i);
      if(id==='santa-teresa-1796')assert.match(note.querySelector('a').getAttribute('aria-label'),/Beverage Testing Institute/);
    }finally{ui.close();}
  }
});

test('comparison shows separate dated independent tasting sources without substituting primary rows or mislabeling missing evidence',async()=>{
  const ui=await mount('?drink=campari');
  try{
    ui.click('#profileSections > summary');ui.click('[data-profile-section="profileCompare"]');
    const input=ui.$('#compareSearch');input.value='Amaro di ANGOSTURA';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    ui.click('[data-compare-id="amaro-di-angostura"]');
    const section=ui.$('#compareIndependentTasting');
    assert.ok(section);
    assert.match(section.textContent,/Campari.*25% reference sample.*Amaro di ANGOSTURA.*2015 historical sample/is);
    assert.deepEqual([...section.querySelectorAll('a')].map(a=>a.href),[
      'https://www.diffordsguide.com/beer-wine-spirits/190/campari-bitter',
      'https://www.diffordsguide.com/beer-wine-spirits/5112/amaro-di-angostura',
    ]);
    const rows=[...ui.$('#compareOutput').querySelectorAll('.compare-row')];
    assert.deepEqual(rows.slice(0,5).map(row=>row.querySelector('h4').textContent),['Palate','Aroma','Body','Finish','Strength reference']);
    assert.match(rows[2].textContent,/Not separately established/);
    assert.match(rows[4].textContent,/Check bottle label|not established/i);
    input.value='Aperol';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    ui.click('[data-compare-id="aperol"]');
    assert.match(ui.$('#compareIndependentTasting').textContent,/Aperol.*January 30, 2025.*11% reference sample/is);
    assert.equal(ui.$('#compareIndependentTasting').querySelectorAll('a').length,2);
    assert.ok([...ui.$('#compareIndependentTasting').querySelectorAll('a')].some(a=>a.href==='https://www.diffordsguide.com/beer-wine-spirits/70/aperol-aperitivo'));
    input.value='Amaro Montenegro';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    ui.click('[data-compare-id="amaro-montenegro"]');
    assert.match(ui.$('#compareIndependentTasting').textContent,/Amaro Montenegro.*June 12, 2006.*23%/is);
    assert.equal(ui.$('#compareIndependentTasting').querySelectorAll('a').length,2);
    assert.ok([...ui.$('#compareIndependentTasting').querySelectorAll('a')].some(a=>a.href==='https://www.wineenthusiast.com/buying-guide/montenegro-amaro/'));
    input.value='Pimm';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    ui.click('[data-compare-id="pimms-no-1-cup"]');
    assert.match(ui.$('#compareIndependentTasting').textContent,/Pimm.*August 15, 2011.*25%/is);
    assert.equal(ui.$('#compareIndependentTasting').querySelectorAll('a').length,2);
    assert.ok([...ui.$('#compareIndependentTasting').querySelectorAll('a')].some(a=>a.href==='https://www.houstonpress.com/restaurants/build-a-bar-pimms-no-1-6436624/'));
    input.value='Ghost';input.dispatchEvent(new ui.win.Event('input',{bubbles:true}));
    ui.click('[data-compare-id="ghost-blanco-tequila"]');
    assert.match(ui.$('#compareIndependentTasting').textContent,/Ghost.*No additional independent tasting reference in this library/is);
    assert.equal(ui.$('#compareIndependentTasting').querySelectorAll('a').length,1);
  }finally{ui.close();}
  const none=await mount('?drink=the-macallan-12-year');
  try{
    none.click('#profileSections > summary');none.click('[data-profile-section="profileCompare"]');
    const source=none.$('#compareSearch');source.value='Buffalo Trace straight rye whiskey';source.dispatchEvent(new none.win.Event('input',{bubbles:true}));
    none.click('[data-compare-id="buffalo-trace-straight-rye-whiskey"]');
    assert.equal(none.$('#compareIndependentTasting'),null);
  }finally{none.close();}
});

test('technique evidence links return to the exact original field and line without changing the active profile',async()=>{
  const ui=await mount('?drink=depeache-mode&training=1&trainingField=ice');
  try{
    const url=ui.win.location.href, notes=ui.$('#profileTrainingTerms');notes.open=true;
    const dirty=notes.querySelector('[data-technique-term="dirty-dump"]');
    const links=[...dirty.querySelectorAll('button[data-technique-source-line]')];
    assert.equal(links.length,2);
    for(const [field,line] of [['ice','Dirty Dump'],['build','Wet Shake (1”x1”), Dirty Dump']]){
      const link=links.find(x=>x.dataset.techniqueSourceField===field);
      assert.equal(link.dataset.techniqueSourceLine,line);
      link.focus();link.click();
      const target=ui.win.document.activeElement;
      assert.equal(target.tagName,'LI');
      assert.equal(target.closest('[data-training-field]').dataset.trainingField,field);
      assert.equal(target.textContent,line);
      assert.equal(ui.$('#profileTraining').open,true);
      assert.equal(ui.win.location.href,url);
    }
  }finally{ui.close();}
});

test('additive vocabulary release resumes exact legacy term practice and queues only the four newly eligible cards',async()=>{
  const {normalizeCatalog}=await import('../js/catalog.js');
  const {getTermStudyCards}=await import('../js/build-sheets.js');
  const catalog=normalizeCatalog(JSON.parse(readFileSync(new URL('data/drinks.json',root),'utf8')));
  const pool=getTermStudyCards(catalog.filter(e=>e.family==='Cocktail'));
  const additions=new Set(['technique:strain','technique:stir','technique:muddle','technique:build-in-glass']);
  const old=pool.filter(c=>!additions.has(c.id));assert.equal(old.length,12);
  const oldKey=JSON.stringify(old.map(card=>[card.id,card.examples.map(e=>e.recipeId).sort()]).sort())+':'+old.map(c=>c.id).sort().join('|');
  const snap={key:oldKey,cards:old.slice(0,10).map(c=>c.id),remaining:old.slice(10).map(c=>c.id),revisit:[old[0].id],index:2,revealed:true,styleGuideOpen:false};
  const saved=round=>({'voodoo:study-session:v1':JSON.stringify({version:1,rounds:{terms:round}})});
  const ui=await mount('?family=Cocktail',{sessionStorage:saved(snap)});
  try{
    assert.match(ui.$('[data-action="study-start-terms"]').textContent,/Resume terms/);
    ui.click('[data-action="study-start-terms"]');
    assert.equal(ui.$('#studyQuestion').textContent,old[2].question);
    assert.ok(ui.$('#studyAnswer'));
    const updated=JSON.parse(ui.win.sessionStorage.getItem('voodoo:study-session:v1')).rounds.terms;
    assert.deepEqual(updated.cards,snap.cards);assert.deepEqual(updated.revisit,snap.revisit);assert.equal(updated.index,2);
    assert.deepEqual(updated.remaining.slice(0,2),snap.remaining);
    assert.deepEqual(new Set(updated.remaining.slice(2)),additions);
    assert.equal(updated.termVersion,2);
  }finally{ui.close();}
  const narrow=await mount('?q=Fortunate+Son',{sessionStorage:saved(snap)});
  try{assert.doesNotMatch(narrow.$('[data-action="study-start-terms"]').textContent,/Resume/);}finally{narrow.close();}
  const current=await mount('?family=Cocktail',{sessionStorage:saved({...snap,termVersion:2})});
  try{assert.doesNotMatch(current.$('[data-action="study-start-terms"]').textContent,/Resume/);}finally{current.close();}
});
