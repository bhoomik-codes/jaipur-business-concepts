(() => {
  'use strict';
  const products={
    moon:{name:'Aasma pendant',image:'assets/jewels-necklace.webp',meta:'NECKLACES / EVERYDAY',desc:'A double-layered silhouette with warm gold tones and a faceted blue accent, made for an unhurried morning.',price:'₹3,400'},
    pearl:{name:'Moti strand',image:'assets/jewels-jewels.webp',meta:'NECKLACES / OCCASION',desc:'An understated study in luminous pearls, intended as a keepsake for evenings and celebrations.',price:'₹5,600'},
    ring:{name:'Noor ring',image:'assets/jewels-ring.webp',meta:'RINGS / OCCASION',desc:'A fine halo silhouette that frames a single bright centre, with delicate texture along the shoulders.',price:'₹4,800'}
  };
  const $=(q,scope=document)=>scope.querySelector(q);
  const $$=(q,scope=document)=>Array.from(scope.querySelectorAll(q));
  let stored=[];
  try {const value=JSON.parse(localStorage.getItem('meher-selection-v1')||'[]');if(Array.isArray(value)) stored=value.filter(id=>Object.hasOwn(products,id));}catch{}
  const saved=new Set(stored);
  const quick=$('#quick'),selection=$('#selection'),galleryView=$('#gallery-view');
  let activeProduct=null,noticeTimer=0;
  function notify(message){const toast=$('.toast');toast.textContent=message;toast.classList.add('show');clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>toast.classList.remove('show'),2100)}
  function saveState(){try{localStorage.setItem('meher-selection-v1',JSON.stringify([...saved]))}catch{}}
  function updateSelection(){
    $$('.count').forEach(el=>el.textContent=String(saved.size));
    $$('[data-save]').forEach(btn=>{const on=saved.has(btn.dataset.save);btn.textContent=on?'♥':'♡';btn.setAttribute('aria-pressed',String(on));btn.setAttribute('aria-label',(on?'Remove ':'Save ')+products[btn.dataset.save].name)});
    if(activeProduct){const on=saved.has(activeProduct);$('#quick-add').innerHTML=on?'Remove from selection <span>−</span>':'Save to your selection <span>+</span>'}
    const list=$('#selection-items');list.replaceChildren();
    if(!saved.size){const p=document.createElement('p');p.textContent='No pieces saved yet. Explore the collection and tap the heart to keep one.';p.className='muted';list.append(p)}
    for(const id of saved){
      const p=products[id],row=document.createElement('div');row.className='saved-row';
      const img=document.createElement('img');img.src=p.image;img.alt=p.name;row.append(img);
      const info=document.createElement('div'),h=document.createElement('h3'),small=document.createElement('small');h.textContent=p.name;small.textContent=p.price+' · illustrative';info.append(h,small);row.append(info);
      const button=document.createElement('button');button.type='button';button.textContent='Remove';button.setAttribute('aria-label','Remove '+p.name);button.addEventListener('click',()=>toggle(id));row.append(button);list.append(row);
    }
    const contact=$('#contact-selection');
    if(contact){contact.replaceChildren();for(const id of saved){const li=document.createElement('li');li.textContent=products[id].name;contact.append(li)}if(!saved.size){const li=document.createElement('li');li.textContent='No saved pieces — you can still preview a bespoke brief.';contact.append(li)}}
  }
  function toggle(id){if(!products[id])return;const on=saved.has(id);on?saved.delete(id):saved.add(id);saveState();updateSelection();notify(products[id].name+(on?' removed.':' saved.'))}
  function openQuick(id){if(!products[id])return;const p=products[id];activeProduct=id;$('#quick-img').src=p.image;$('#quick-img').alt=p.name;$('#quick-meta').textContent=p.meta;$('#quick-title').textContent=p.name;$('#quick-description').textContent=p.desc;$('#quick-price').textContent=p.price;updateSelection();quick.showModal()}
  $$('[data-product]').forEach(btn=>btn.addEventListener('click',()=>openQuick(btn.dataset.product)));
  $$('[data-save]').forEach(btn=>btn.addEventListener('click',()=>toggle(btn.dataset.save)));
  $('#quick-add').addEventListener('click',()=>{if(activeProduct)toggle(activeProduct)});
  $$('[data-bag]').forEach(btn=>btn.addEventListener('click',()=>{updateSelection();selection.showModal()}));
  $$('[data-close]').forEach(btn=>btn.addEventListener('click',()=>btn.closest('dialog').close()));
  $$('dialog').forEach(dialog=>dialog.addEventListener('click',ev=>{if(ev.target!==dialog)return;const r=dialog.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)dialog.close()}));
  const menu=$('.mobile-menu'),nav=$('#nav');
  function setMenu(open){menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close menu':'Open menu');nav.classList.toggle('open',open)}
  menu.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded')!=='true'));
  nav.addEventListener('click',ev=>{if(ev.target.closest('a'))setMenu(false)});
  document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){setMenu(false);menu.focus()}});
  const mq=matchMedia('(min-width: 761px)');mq.addEventListener?.('change',()=>setMenu(false));
  const filterButtons=$$('[data-filter]'),wear=$('#wear-filter');
  let category='All';
  function filter(){if(!wear)return;const occasion=wear.value;let count=0;$$('.collection-page .product').forEach(card=>{const show=(category==='All'||category===card.dataset.category)&&(occasion==='All'||occasion===card.dataset.wear);card.hidden=!show;if(show)count++});$('#results').textContent=count+' '+(count===1?'piece':'pieces');$('.empty').hidden=count!==0;filterButtons.forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.filter===category)))}
  if(wear){const requested=new URLSearchParams(location.search).get('wear');if(['Everyday','Occasion'].includes(requested))wear.value=requested;filterButtons.forEach(btn=>btn.addEventListener('click',()=>{category=btn.dataset.filter;filter()}));wear.addEventListener('change',filter);$('[data-filter-reset]').addEventListener('click',()=>{category='All';wear.value='All';filter()});filter()}
  const galleries=$$('[data-gallery]');let current=0;
  function galleryShow(index){if(!galleries.length)return;current=(index+galleries.length)%galleries.length;const item=galleries[current];$('#gallery-image').src=item.dataset.src;$('#gallery-image').alt=item.dataset.caption;$('#gallery-caption').textContent=(current+1)+' / '+galleries.length+' · '+item.dataset.caption}
  galleries.forEach((card,i)=>card.addEventListener('click',()=>{galleryShow(i);galleryView.showModal()}));
  $('[data-prev]').addEventListener('click',()=>galleryShow(current-1));$('[data-next]').addEventListener('click',()=>galleryShow(current+1));
  galleryView.addEventListener('keydown',ev=>{if(['ArrowLeft','ArrowRight'].includes(ev.key)){ev.preventDefault();galleryShow(current+(ev.key==='ArrowLeft'?-1:1))}});
  const brief=$('#brief');
  brief?.addEventListener('submit',ev=>{ev.preventDefault();const data=new FormData(brief),notes=String(data.get('notes')||'').trim();const output='Brief preview — nothing sent.\nStyle: '+data.get('style')+'\nOccasion: '+data.get('occasion')+'\nSelection: '+([...saved].map(id=>products[id].name).join(', ')||'Bespoke concept')+(notes?'\nDesign notes: '+notes:'');$('#brief-result').textContent=output});
  updateSelection();
})();
