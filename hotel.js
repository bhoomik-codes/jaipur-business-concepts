(() => {
 "use strict";
 const $=(q,r=document)=>r.querySelector(q), $$=(q,r=document)=>Array.from(r.querySelectorAll(q));
 const toggle=$('[data-menu]'), nav=$('#hotel-nav');
 if(toggle && nav){
  const close=()=>{toggle.setAttribute('aria-expanded','false');nav.classList.remove('open')};
  toggle.addEventListener('click',()=>{const on=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(on));nav.classList.toggle('open',on)});
  nav.addEventListener('click',e=>{if(e.target.closest('a'))close()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){close();toggle.focus()}});
  window.matchMedia('(min-width: 781px)').addEventListener('change',close);
 }
 const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(!reduce&&'IntersectionObserver'in window){
  const obs=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');obs.unobserve(e.target)}}),{threshold:.08});
  document.documentElement.classList.add('motion-ready');
  $$('.reveal').forEach(el=>obs.observe(el));
 }
 const iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 const parse=d=>new Date(d+'T12:00:00');
 const later=(d,n)=>{const c=parse(d);c.setDate(c.getDate()+n);return iso(c)};
 const dates=f=>{
  const a=$('[name=arrival]',f), b=$('[name=departure]',f);if(!a||!b)return;
  const today=iso(new Date());a.min=today;
  if(!a.value||a.value<today)a.value=later(today,1);
  const sync=()=>{b.setCustomValidity('');if(!a.value)return;b.min=later(a.value,1);if(!b.value||b.value<b.min)b.value=b.min;};
  sync();a.addEventListener('change',sync);b.addEventListener('input',()=>b.setCustomValidity(''));
 };
 const params=new URLSearchParams(location.search);
 const stayDialog=$('#stay-dialog');
 const rooms=[
  {key:'courtyard',name:'Courtyard King',rate:6800,max:2,detail:'Quiet double room • 28 m² • shaded courtyard'},
  {key:'garden',name:'Garden Suite',rate:9200,max:3,detail:'Large double + daybed • 42 m² • private lounge'},
  {key:'terrace',name:'Terrace Hideaway',rate:12400,max:4,detail:'Suite + extra beds • 55 m² • rooftop terrace'}
 ];
 const money=n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(n);
 $$('.booking-bar').forEach(f=>{
  dates(f);
  f.addEventListener('submit',e=>{
   e.preventDefault();
   if(!f.reportValidity()||!stayDialog)return;
   const d=new FormData(f),a=String(d.get('arrival')),b=String(d.get('departure')),g=Number(d.get('guests')),n=Math.round((parse(b)-parse(a))/86400000);
   if(n<1){$('[name=departure]',f).setCustomValidity('Choose a departure date after arrival.');f.reportValidity();return}
   const r=$('#stay-results');r.replaceChildren();
   const intro=document.createElement('p');intro.textContent=n+' '+(n===1?'night':'nights')+' · '+g+' '+(g===1?'guest':'guests')+' · '+a+' to '+b;r.append(intro);
   const fits=rooms.filter(room=>room.max>=g);
   fits.forEach(room=>{
    const block=document.createElement('article'), h=document.createElement('h3'), info=document.createElement('p'), cost=document.createElement('p'), link=document.createElement('a');
    h.textContent=room.name;info.textContent=room.detail;cost.className='price';cost.textContent=money(room.rate*n)+' estimated stay total';
    const q=new URLSearchParams({room:room.key,arrival:a,departure:b,guests:String(g)});
    link.className='text-link';link.href='hotel-contact.html?'+q.toString();link.textContent='Prepare enquiry';
    block.append(h,info,cost,link);r.append(block)
   });
   stayDialog.showModal();
  });
 });
 $$('.form-date').forEach(f=>dates(f.closest('form')));
 const form=$('#contact-form');
 if(form){
  for(const key of ['room','arrival','departure','guests']){
   const el=$('[name="'+key+'"]',form),val=params.get(key);
   if(el&&val&&((key==='arrival'||key==='departure')?/^\d{4}-\d{2}-\d{2}$/.test(val):Array.from(el.options||[]).some(o=>o.value===val)))el.value=val;
  }
  dates(form);
  const estimate=()=>{
   const d=new FormData(form),room=rooms.find(r=>r.key===d.get('room')),guests=Number(d.get('guests'));
   const n=Math.round((parse(d.get('departure'))-parse(d.get('arrival')))/86400000);
   const title=$('[data-estimate]',form),note=$('[data-estimate-note]',form),select=$('[name=room]',form);
   const mismatch=room&&guests>room.max;
   select.setCustomValidity(mismatch?'This room sleeps up to '+room.max+' guests. Choose a larger room.':'');
   if(!title||!note)return;
   if(mismatch){title.textContent='Choose a larger room';note.textContent=room.name+' accommodates up to '+room.max+' guests.'}
   else if(room&&n>0){title.textContent=money(room.rate*n);note.textContent=n+' '+(n===1?'night':'nights')+' × '+money(room.rate)+' · illustrative total'}
   else {title.textContent='Choose your room';note.textContent='Illustrative rates only; no payment or reservation.'}
  };
  form.addEventListener('input',estimate);form.addEventListener('change',estimate);estimate();
  form.addEventListener('submit',e=>{
   e.preventDefault();if(!form.reportValidity())return;
   const d=new FormData(form), room=rooms.find(r=>r.key===d.get('room'));
   $('#contact-status').textContent='Your enquiry preview is ready, '+d.get('name')+'.\n'+(room?room.name:'Room to be discussed')+' · '+d.get('arrival')+' to '+d.get('departure')+' · '+d.get('guests')+' guests.\nNothing was sent. This is a fictional booking demonstration.';
  });
 }
 $$('.day-module').forEach(module=>{
  const tabs=$$('[role=tab]',module), panel=$('[role=tabpanel]',module);if(!tabs.length||!panel)return;
  const days=[
   {title:'First light, slow chai.',desc:'Begin in the courtyard before the streets wake. Sip masala chai, write a postcard, then wander towards the old city and its flower market.',image:'assets/hotel-courtyard.webp',alt:'Sunlight through rose coloured heritage courtyard arches',caption:'The courtyard at first light',time:'08:00'},
   {title:'A long, unhurried afternoon.',desc:'Make time for Jaipur’s craft traditions: hand-block printed textiles, painted details and the pleasure of returning to a quiet room for a pause.',image:'assets/hotel-suite.webp',alt:'A quiet heritage suite with hand-crafted details',caption:'The art of taking a pause',time:'14:00'},
   {title:'Golden hour, then home.',desc:'Watch the evening light shift over the city, before settling into a warmly lit suite. A memory to bring back, not an itinerary to rush through.',image:'assets/hotel-evening.webp',alt:'A lamp-lit terrace at twilight',caption:'The city when the light turns gold',time:'19:00'}
  ];
  const switcher=$('.switcher',module), image=$('[data-day-image]',module), frame=$('.day-image-frame',module), position=$('[data-day-position]',module);
  let active=0, revision=0, motion=[], outgoing=null, gesture=null;
  const prefersReduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const preload=days.map(day=>{const img=new Image();img.src=day.image;return img});
  const clearMotion=()=>{motion.forEach(a=>a.cancel());motion=[];outgoing?.remove();outgoing=null};
  const animate=(el,keyframes,options)=>{if(el?.animate){const a=el.animate(keyframes,options);motion.push(a);return a}return null};
  if(switcher){switcher.classList.add('sliding');switcher.style.setProperty('--day-index','0')}
  const select=(index,focus=false)=>{
   if(index===active){if(focus)tabs[index].focus();return}
   const day=days[index], direction=index>active?1:-1, generation=++revision, oldSrc=image.currentSrc||image.src;
   const moving=!prefersReduced()&&!!frame&&typeof image.animate==='function';
   clearMotion();
   active=index;
   switcher?.style.setProperty('--day-index',String(index));
   tabs.forEach((t,i)=>{t.setAttribute('aria-selected',String(i===index));t.tabIndex=i===index?0:-1});
   panel.setAttribute('aria-labelledby',tabs[index].id);
   $('[data-day-title]',panel).textContent=day.title;
   $('[data-day-description]',panel).textContent=day.desc;
   $('[data-day-caption]',module).textContent=day.caption;
   $('[data-day-time]',module).textContent=day.time;
   if(position)position.textContent=String(index+1).padStart(2,'0')+' / '+String(days.length).padStart(2,'0');
   if(moving){
    animate(panel,[{opacity:.25,transform:'translateX('+(direction*14)+'px)'},{opacity:1,transform:'translateX(0)'}],{duration:360,easing:'cubic-bezier(.2,.7,.3,1)'});
   }
   const show=()=>{
    if(generation!==revision)return;
    if(moving&&!prefersReduced()){
     outgoing=document.createElement('img');outgoing.src=oldSrc;outgoing.alt='';outgoing.setAttribute('aria-hidden','true');outgoing.className='day-outgoing';frame.append(outgoing);
     image.src=day.image;image.alt=day.alt;
     const finished=animate(outgoing,[{opacity:1,transform:'translateX(0)'},{opacity:0,transform:'translateX('+(-direction*18)+'px)'}],{duration:570,easing:'cubic-bezier(.22,.61,.36,1)'});
     animate(image,[{transform:'translateX('+(direction*12)+'px) scale(1.025)'},{transform:'translateX(0) scale(1)'}],{duration:570,easing:'cubic-bezier(.22,.61,.36,1)'});
     if(finished)finished.finished.then(()=>{if(generation===revision){outgoing?.remove();outgoing=null;motion=[]}}).catch(()=>{});
    }else{image.src=day.image;image.alt=day.alt}
   };
   if(preload[index].complete&&preload[index].naturalWidth)show();else if(preload[index].decode)preload[index].decode().then(show,show);else show();
   if(focus)tabs[index].focus();
  };
  const previous=()=>select((active+days.length-1)%days.length);
  const next=()=>select((active+1)%days.length);
  $('[data-day-prev]',module)?.addEventListener('click',previous);
  $('[data-day-next]',module)?.addEventListener('click',next);
  frame?.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')gesture={id:e.pointerId,x:e.clientX,y:e.clientY}});
  frame?.addEventListener('pointerup',e=>{if(!gesture||gesture.id!==e.pointerId)return;const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;gesture=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5){dx<0?next():previous()}});
  frame?.addEventListener('pointercancel',()=>{gesture=null});
  tabs.forEach((t,i)=>{t.addEventListener('click',()=>select(i));t.addEventListener('keydown',e=>{let n;if(e.key==='ArrowLeft')n=(i+tabs.length-1)%tabs.length;if(e.key==='ArrowRight')n=(i+1)%tabs.length;if(e.key==='Home')n=0;if(e.key==='End')n=tabs.length-1;if(n!==undefined){e.preventDefault();select(n,true)}})})
 });
 const gallery=$$('[data-gallery]'), box=$('#hotel-lightbox');
 if(gallery.length&&box){
  let ix=0, from=null;
  const display=n=>{ix=(n+gallery.length)%gallery.length;const b=gallery[ix];$('#hotel-lightbox-image').src=b.dataset.src;$('#hotel-lightbox-image').alt=b.dataset.alt;$('#hotel-lightbox-caption').textContent=(ix+1)+' / '+gallery.length+' · '+b.dataset.alt};
  gallery.forEach((b,i)=>b.addEventListener('click',()=>{from=b;display(i);box.showModal()}));
  $('[data-prev]',box).addEventListener('click',()=>display(ix-1));$('[data-next]',box).addEventListener('click',()=>display(ix+1));
  box.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();display(ix-1)}if(e.key==='ArrowRight'){e.preventDefault();display(ix+1)}});
  box.addEventListener('close',()=>from&&from.focus());
 }
 $$('dialog').forEach(dialog=>{
  $('[data-close]',dialog)?.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
 });
})();
