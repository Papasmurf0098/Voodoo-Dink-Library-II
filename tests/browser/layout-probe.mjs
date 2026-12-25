// Test-only geometry probe. The parent fixture reads rendered geometry,
// not storage, profile content, session IDs or network data.
export const VIEWPORTS=Object.freeze([320,390,768]);
export const HEIGHTS=Object.freeze([568,720,844]);
export const SCENARIOS=Object.freeze({
  library:'../../',
  cocktails:'../../?family=Cocktail',
  profile:'../../?drink=the-big-lebowski',
  'long-profile':'../../?drink=angels-envy-kentucky-straight-bourbon-finished-in-port-wine-barrels',
  dish:'../../?dish=roast-chicken',
});
export function classifyLayoutBox(box,viewportWidth,{allowHorizontalScroll=true}={}){
  // Allow a pixel for rounding of fractional CSS coordinates.
  const exceedsViewport=box.left < -1 || box.right > viewportWidth+1;
  const contentOverrun=box.scrollWidth-box.clientWidth>1;
  const intentionalScroll=allowHorizontalScroll&&['auto','scroll'].includes(box.overflowX);
  return {exceedsViewport,contentOverrun,intentionalScroll,issue:exceedsViewport||(contentOverrun&&!intentionalScroll)};
}
const CONTAINERS=[
  '.masthead','.command-search','.tray-hero','.rolodex__controls','.library-stage',
  '.stage-header','.category-browser','.filter-drawer','.pairing-finder',
  '.result-bar','.study-panel','.catalog-card','.breadcrumbs ol','.profile-panel','.profile-toolbar','.profile-section-chooser','.profile-previous',
  '.profile-scroll','.profile-hero','.profile-grid','.profile-facts',
  '.service-brief','.comparison-panel','.compare-columns','.training-build-grid',
];
export function measureLayout(frame){
  const doc=frame.contentDocument,win=frame.contentWindow;
  if(!doc?.querySelector('#catalogDeck')||!win)return {ready:false};
  const viewport=win.innerWidth,documentWidth=doc.documentElement.clientWidth;
  const visible=el=>el.getClientRects().length>0 && !el.closest('[hidden],[aria-hidden="true"],[inert]')
    && win.getComputedStyle(el).visibility!=='hidden';
  const read=(el,selector)=>{
    const rect=el.getBoundingClientRect(),style=win.getComputedStyle(el);
    const box={left:rect.left,right:rect.right,clientWidth:el.clientWidth,scrollWidth:el.scrollWidth,overflowX:style.overflowX};
    return {selector,left:Math.round(box.left),right:Math.round(box.right),
      clientWidth:box.clientWidth,scrollWidth:box.scrollWidth,overflowX:box.overflowX,...classifyLayoutBox(box,documentWidth,{allowHorizontalScroll:false})};
  };
  const boxes=CONTAINERS.flatMap(selector=>[...doc.querySelectorAll(selector)].filter(visible).slice(0,8).map(el=>read(el,selector)));
  const controls=[...doc.querySelectorAll('button,select,input,summary,a[href]')].filter(el=>visible(el)
    && !el.closest('.family-rack__tabs,.breadcrumbs,.rolodex-card:not([data-offset="0"]),.skip-link'));
  const measured=controls.map(el=>{
    const rect=el.getBoundingClientRect();
    const info={control:el.id||el.dataset.action||el.className||el.tagName,height:Math.round(rect.height),width:Math.round(rect.width)};
    return {el,info};
  });
  // Keep the historical raw height metric; separately describe effective
  // hit targets, including width and a visibly associated native label.
  const shortControls=measured.map(({info})=>info).filter(x=>x.height>0&&x.height<44&&x.width>0);
  const labelCoveredControls=[],effectiveShortTargets=[];
  for(const {el,info} of measured){
    if(info.height<=0||info.width<=0||(info.height>=44&&info.width>=44))continue;
    const label=el.matches('input[type="checkbox"],input[type="radio"]')
      ? [...(el.labels||[])].filter(visible).map(label=>label.getBoundingClientRect())
        .find(rect=>Math.round(rect.height)>=44&&Math.round(rect.width)>=44):null;
    if(label)labelCoveredControls.push({...info,labelHeight:Math.round(label.height),labelWidth:Math.round(label.width)});
    else effectiveShortTargets.push(info);
  }
  const title=doc.querySelector('#profileTitle'),titleStyle=title?win.getComputedStyle(title):null;
  const titleMetrics=title&&visible(title)?{fontSize:titleStyle.fontSize,lineHeight:titleStyle.lineHeight,height:Math.round(title.getBoundingClientRect().height)}:null;
  const reader=doc.querySelector('.profile-scroll');
  const readerHeight=reader&&visible(reader)?reader.clientHeight:null;
  return {ready:true,viewport,viewportHeight:win.innerHeight,documentWidth,titleMetrics,readerHeight,documentScrollWidth:doc.documentElement.scrollWidth,
    bodyScrollWidth:doc.body.scrollWidth,containerCount:boxes.length,issues:boxes.filter(x=>x.issue),
    shortControlCount:shortControls.length,shortControls:shortControls.slice(0,15),
    labelCoveredControlCount:labelCoveredControls.length,labelCoveredControls:labelCoveredControls.slice(0,15),
    effectiveShortTargetCount:effectiveShortTargets.length,effectiveShortTargets:effectiveShortTargets.slice(0,15),boxes};
}
