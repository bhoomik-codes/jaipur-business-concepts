'use strict';
const HEART='<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20.8 8.3c0 4.1-8.8 10.1-8.8 10.1S3.2 12.4 3.2 8.3a4.8 4.8 0 0 1 8.8-2.6 4.8 4.8 0 0 1 8.8 2.6Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';
const photos={
 house:{src:'assets/homes-house.webp',alt:'Contemporary stone and glass home with a garden courtyard'},
 homes:{src:'assets/homes-homes.webp',alt:'Contemporary apartment living area with full-height windows and warm wood'},
 architecture:{src:'assets/homes-architecture.webp',alt:'Light-filled double-height living space with an open staircase'},
 villa:{src:'assets/homes-villa.webp',alt:'White modern villa with a terrace and private pool'}
};
const properties=[
 {id:'courtyard',name:'The Courtyard House',area:'civil-lines',neighborhood:'Civil Lines',type:'villa',price:2.4,priceText:'₹2.40 Cr',beds:4,areaText:'3,100 sq ft',photo:'house',note:'A concept home for families who value spaces that open to greenery, a sheltered courtyard and flexible rooms. Thoughtful thresholds separate quiet corners from gathering spaces.',feature:'A shaded courtyard creates a pause between shared and private rooms. The main living area opens toward an illustrative garden.',plan:'villa'},
 {id:'oak',name:'The Oak Residence',area:'c-scheme',neighborhood:'C-Scheme',type:'apartment',price:.82,priceText:'₹82 L',beds:2,areaText:'1,250 sq ft',photo:'homes',note:'A city-centre apartment study with warm timber, an open living and dining area and a bright work corner. Designed around simple daily routines.',feature:'An open living room places the kitchen and lounge along one axis; bedrooms stay tucked away.',plan:'apartment'},
 {id:'atrium',name:'The Atrium Duplex',area:'jagatpura',neighborhood:'Jagatpura',type:'duplex',price:1.36,priceText:'₹1.36 Cr',beds:3,areaText:'1,980 sq ft',photo:'architecture',note:'An imagined two-level residence where tall windows and an open stair make light a feature. The extra floor offers flexible space for work or family life.',feature:'The lower-level layout surrounds an open stair and a light-filled lounge. An illustrative upper level contains the remaining bedrooms.',plan:'duplex'},
 {id:'terrace',name:'The Terrace Villa',area:'vaishali',neighborhood:'Vaishali Nagar',type:'villa',price:2.85,priceText:'₹2.85 Cr',beds:4,areaText:'3,500 sq ft',photo:'villa',note:'A generous villa study exploring the connection between an outdoor terrace and a large living area. Independent rooms make space for hosting as well as privacy.',feature:'A terrace extends the living area outward; four private rooms are distributed across an illustrative two-level scheme.',plan:'villa'}
];
const prop=(id)=>properties.find(x=>x.id===id);
const byId=id=>document.getElementById(id);
const capital=str=>str.charAt(0).toUpperCase()+str.slice(1);
const safelyRead=(key,fallback)=>{try{const value=JSON.parse(localStorage.getItem(key));return value??fallback}catch{return fallback}};
const safelyStore=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value))}catch{}};
const savedKey='amber-estates-shortlist-v1', checkKey='amber-estates-checklist-v1';
const existing=safelyRead(savedKey,[]);
let saved=new Set(Array.isArray(existing)?existing.filter(id=>prop(id)):[]);
let galleryIndex=0,heroIndex=0,heroSwapTimer;
const dialog=byId('home-details'),shortlist=byId('shortlist'),viewer=byId('image-viewer');
const menu=document.querySelector('.mobile-menu'),nav=byId('nav');
function closeMenu(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.querySelector('i').textContent='＋'}
menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';if(open){nav.classList.add('open');menu.setAttribute('aria-expanded','true');menu.querySelector('i').textContent='−'}else closeMenu()});
nav.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){closeMenu();menu.focus()}});
window.matchMedia('(min-width:751px)').addEventListener?.('change',e=>{if(e.matches)closeMenu()});
function refreshSaved() {
 document.querySelectorAll('[data-count]').forEach(el=>el.textContent=saved.size);
 document.querySelectorAll('[data-save]').forEach(el=>{const active=saved.has(el.dataset.save);el.setAttribute('aria-pressed',String(active));el.setAttribute('aria-label',(active?'Remove ':'Save ')+prop(el.dataset.save)?.name);if(el.classList.contains('detail-save'))el.textContent=active?'Remove from shortlist':'Save to shortlist'});
 renderContact();
}
function toggleSaved(id){if(!prop(id))return;if(saved.has(id))saved.delete(id);else saved.add(id);safelyStore(savedKey,[...saved]);refreshSaved();if(shortlist.open)renderSaved()}
function card(item){
 const ph=photos[item.photo];
 return '<article class="property-card"><div class="property-photo-wrap"><button class="save-button" data-save="'+item.id+'" type="button" aria-pressed="'+saved.has(item.id)+'" aria-label="'+(saved.has(item.id)?'Remove ':'Save ')+item.name+'">'+HEART+'</button><button type="button" class="property-image" data-detail="'+item.id+'" aria-label="View '+item.name+'"><img src="'+ph.src+'" alt="'+ph.alt+'" width="800" height="552" loading="lazy"></button></div><div class="card-info"><div class="card-main"><h3>'+item.name+'</h3><strong>'+item.priceText+'</strong></div><p class="card-meta">'+capital(item.type)+' · '+item.neighborhood+' · '+item.beds+' bedrooms · '+item.areaText+'</p><div class="card-line"><button type="button" data-detail="'+item.id+'">Explore residence →</button><span>Sample price</span></div></div></article>';
}
const featured=byId('featured-grid'),listings=byId('listing-grid');
if(featured)featured.innerHTML=properties.map(card).join('');
const filter=byId('filter-form');
function filterResults(updateURL=false){
 if(!listings)return;
 const data=new FormData(filter);const area=data.get('area'),type=data.get('type'),budget=data.get('budget');
 const result=properties.filter(x=>(!area||x.area===area)&&(!type||x.type===type)&&(!budget||(budget==='1'&&x.price<1)||(budget==='2'&&x.price>=1&&x.price<=2)||(budget==='3'&&x.price>2)));
 listings.innerHTML=result.map(card).join('');
 byId('result-count').textContent=result.length+' residence '+(result.length===1?'study':'studies');
 byId('empty-state').hidden=result.length>0;
 if(updateURL){const q=new URLSearchParams();for(const [key,val]of data)if(val)q.set(key,val);history.replaceState(null,'',location.pathname+(q.toString()?'?'+q:''))}
 refreshSaved();
}
if(listings&&filter){
 const q=new URLSearchParams(location.search);for(const [name,value]of q){const field=filter.elements.namedItem(name);if(field instanceof HTMLSelectElement&&[...field.options].some(o=>o.value===value))field.value=value}
 filter.addEventListener('submit',e=>{e.preventDefault();filterResults(true)});
 filter.querySelectorAll('select').forEach(s=>s.addEventListener('change',()=>filterResults(true)));
 function clear(){filter.reset();filterResults(true)}
 byId('reset-filters').addEventListener('click',clear);byId('empty-reset').addEventListener('click',clear);
 filterResults();
}
const heroImage=byId('hero-image');
function heroShow(n){if(!heroImage)return;
 heroIndex=(n+properties.length)%properties.length;const item=properties[heroIndex];const ph=photos[item.photo];
 clearTimeout(heroSwapTimer);heroImage.classList.add('swap');
 const apply=()=>{heroImage.src=ph.src;heroImage.alt=ph.alt;heroImage.classList.remove('swap')};
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)apply();else heroSwapTimer=setTimeout(apply,150);
 byId('hero-title').textContent=item.name;
 byId('hero-kicker').textContent=item.neighborhood;
 byId('hero-page').textContent=String(heroIndex+1).padStart(2,'0')+' / 04';
}
byId('hero-prev')?.addEventListener('click',()=>heroShow(heroIndex-1));
byId('hero-next')?.addEventListener('click',()=>heroShow(heroIndex+1));
function floorPlan(layout) {
 // Simple original conceptual zoning, not a measured architectural drawing.
 const zones={
  villa:[[18,20,95,54,'BEDROOM'],[125,20,65,54,'KITCHEN'],[18,84,95,82,'LIVING'],[125,84,65,82,'COURT'],[18,175,172,22,'TERRACE']],
  apartment:[[18,20,108,67,'LIVING'],[138,20,52,67,'KITCHEN'],[18,102,75,63,'BEDROOM'],[104,102,86,63,'BEDROOM'],[18,175,172,22,'BALCONY']],
  duplex:[[18,20,112,74,'LOUNGE'],[142,20,48,74,'STAIR'],[18,107,69,58,'KITCHEN'],[99,107,91,58,'BEDROOM'],[18,175,172,22,'BALCONY']]
 };
 const room=zones[layout];
 return '<svg viewBox="0 0 208 216" role="img" aria-label="Illustrative zoning plan for a '+layout+'; not to scale"><rect x="9" y="11" width="190" height="195" fill="#f9f7f0" stroke="#182b23" stroke-width="1.2"/>'+room.map(([x,y,w,h,label],idx)=>'<rect data-room-shape="'+idx+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+(/COURT|TERRACE|BALCONY/.test(label)?'#ced7c5':'#e6dac3')+'" stroke="#596b5d" stroke-width="1.3"/><text x="'+(x+w/2)+'" y="'+(y+h/2+2)+'" text-anchor="middle" fill="#182b23" font-size="7.7" font-family="Arial, sans-serif" font-weight="bold">'+label+'</text>').join('')+'<path d="M0 108h6M202 108h6" stroke="#9a542f"/><text x="104" y="214" text-anchor="middle" fill="#586157" font-size="7">ILLUSTRATIVE · NOT TO SCALE</text></svg><div class="plan-zones" aria-label="Select a conceptual zone">'+room.map((z,i)=>'<button type="button" data-zone="'+i+'" aria-pressed="false">'+z[4]+'</button>').join('')+'</div>';
}
function openDetails(id){
 const item=prop(id);if(!item)return;
 byId('detail-body').innerHTML='<img class="detail-image" src="'+photos[item.photo].src+'" alt="'+photos[item.photo].alt+'"><div class="detail-copy"><p class="overline">'+item.neighborhood+' · '+capital(item.type)+' · fictional study</p><h2 id="detail-name">'+item.name+'</h2><p>'+item.note+'</p><div class="detail-meta"><div><span>Sample price</span><b>'+item.priceText+'</b></div><div><span>Bedrooms</span><b>'+item.beds+'</b></div><div><span>Illustrative area</span><b>'+item.areaText+'</b></div></div><div class="detail-plan"><div class="plan-canvas">'+floorPlan(item.plan)+'</div><div><h3>Explore the layout.</h3><p>'+item.feature+' This sketch is conceptual, not a property floor plan.</p><p class="plan-selection" aria-live="polite">Select a zone to inspect the diagram.</p></div></div><div class="detail-actions"><button class="button secondary detail-save" type="button" data-save="'+item.id+'">'+(saved.has(id)?'Remove from shortlist':'Save to shortlist')+'</button><a class="button primary" href="homes-contact.html?residence='+item.id+'">Prepare viewing brief →</a></div></div>';
 refreshSaved();dialog.showModal();
}
function renderSaved(){
 const items=properties.filter(item=>saved.has(item.id));
 byId('saved-body').innerHTML=items.length?'<div class="saved-list">'+items.map(item=>'<article><img src="'+photos[item.photo].src+'" alt="'+photos[item.photo].alt+'"><div><h3>'+item.name+'</h3><p>'+item.neighborhood+' · '+item.priceText+' (sample)</p></div><button type="button" data-save="'+item.id+'" aria-pressed="true">Remove</button></article>').join('')+'</div><div class="saved-actions"><a class="button primary" href="homes-contact.html">Prepare viewing for '+items.length+' saved '+(items.length===1?'home':'homes')+' →</a></div>':'<div class="saved-empty"><h3>No homes saved yet.</h3><p>Save a residence using its heart icon to assemble a personal shortlist.</p><a class="textlink" href="homes-properties.html">Explore the collection →</a></div>';
}
function renderContact(){
 const contact=byId('contact-saved');if(!contact)return;
 const selection=new Set(saved);const direct=new URLSearchParams(location.search).get('residence');if(prop(direct))selection.add(direct);
 const items=properties.filter(item=>selection.has(item.id));
 contact.innerHTML=items.length?items.map(item=>'<div class="saved-line"><div><strong>'+item.name+'</strong><p>'+item.neighborhood+' · '+item.priceText+' sample</p></div><span aria-label="Selected" aria-hidden="true">✓</span></div>').join(''):'<p>No homes chosen yet. Choose preferences, or save a residence from the collection.</p>';
 contact.dataset.items=items.map(x=>x.name).join(', ');
}
const journal=['house','homes','architecture','villa'],journalCaptions=['01 / Stone and shadow','02 / Warmth in the everyday','03 / Room for the sky','04 / Living beyond four walls'];
function galleryShow(n){galleryIndex=(n+journal.length)%journal.length;const ph=photos[journal[galleryIndex]];byId('viewer-img').src=ph.src;byId('viewer-img').alt=ph.alt;byId('viewer-caption').textContent=journalCaptions[galleryIndex]}
viewer.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();galleryShow(galleryIndex+(e.key==='ArrowRight'?1:-1))}});
document.addEventListener('click',e=>{
 const zone=e.target.closest('[data-zone]');if(zone){
  const plan=zone.closest('.detail-plan'),i=zone.dataset.zone;
  plan.querySelectorAll('[data-zone]').forEach(b=>b.setAttribute('aria-pressed',String(b===zone)));
  plan.querySelectorAll('[data-room-shape]').forEach(r=>r.classList.toggle('zone-active',r.dataset.roomShape===i));
  plan.querySelector('.plan-selection').textContent='Selected zone: '+zone.textContent.toLowerCase()+'. Diagram is illustrative, not to scale.';
  return;
 }
 const close=e.target.closest('[data-close]');if(close){close.closest('dialog')?.close();return}
 const save=e.target.closest('[data-save]');if(save){toggleSaved(save.dataset.save);return}
 const details=e.target.closest('[data-detail]');if(details){openDetails(details.dataset.detail);return}
 if(e.target.closest('[data-shortlist]')){renderSaved();shortlist.showModal();return}
 const photo=e.target.closest('[data-gallery]');if(photo){galleryShow(Number(photo.dataset.gallery));viewer.showModal();return}
 if(e.target.closest('[data-prev]'))galleryShow(galleryIndex-1);
 if(e.target.closest('[data-next]'))galleryShow(galleryIndex+1);
});
[dialog,shortlist,viewer].forEach(d=>d.addEventListener('click',e=>{if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}));
const checks=[...document.querySelectorAll('[data-check]')];
if(checks.length){
 const initial=safelyRead(checkKey,[]);const valid=Array.isArray(initial)?initial:[];
 checks.forEach(c=>{c.checked=valid.includes(c.dataset.check);c.addEventListener('change',()=>{const done=checks.filter(x=>x.checked).map(x=>x.dataset.check);safelyStore(checkKey,done);byId('check-count').textContent=done.length+' of '+checks.length+' checked'})});byId('check-count').textContent=checks.filter(x=>x.checked).length+' of '+checks.length+' checked';
}
byId('contact-form')?.addEventListener('submit',e=>{
 e.preventDefault();const form=e.currentTarget;const fields=new FormData(form);const selected=byId('contact-saved').dataset.items||'No particular residence';
 const brief='VIEWING BRIEF — DEMO ONLY\nPrepared for: '+fields.get('name')+'\nResidence studies: '+selected+'\nType: '+fields.get('type')+'\nBudget: '+fields.get('budget')+'\nPreferred slot: '+fields.get('time')+'\nNotes: '+(fields.get('notes')||'No additional preferences')+'\n\nThis preview has not been sent. No booking has been made.';
 const output=byId('brief-result');output.textContent=brief;output.hidden=false;output.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
});
refreshSaved();
