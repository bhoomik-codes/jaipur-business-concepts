(() => {
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const bar=document.querySelector('.reading-line');let queued=false;
 function progress(){queued=false;const extent=document.documentElement.scrollHeight-innerHeight;const val=extent>0?Math.min(1,Math.max(0,scrollY/extent)):0;if(bar)bar.style.transform='scaleX('+val+')'}
 window.addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(progress)}},{passive:true});window.addEventListener('resize',progress,{passive:true});progress();
 const tabs=[...document.querySelectorAll('[data-work-filter]')],projects=[...document.querySelectorAll('#work .workgrid > .project')];
 if(tabs.length){tabs.forEach(b=>b.addEventListener('click',()=>{const filter=b.dataset.workFilter;tabs.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));let shown=0;for(const p of projects){p.hidden=filter!=='all'&&p.dataset.category!==filter;if(!p.hidden)shown++}const label=document.querySelector('#work-count');if(label)label.textContent=shown+' / '+projects.length+' projects';progress()}))}
 const links=[...document.querySelectorAll('.head nav a[href^="#"]')];
 if('IntersectionObserver'in window){
  const reveal=new IntersectionObserver(list=>{for(const e of list)if(e.isIntersecting){if(!motion.matches)e.target.classList.add('in-view');reveal.unobserve(e.target)}},{threshold:.08});
  document.querySelectorAll('main .workflow-row,main .app-piece,main .contribution-grid article,main .services article,main .contact-copy,main .spotlight').forEach(e=>reveal.observe(e));
  const nav=new IntersectionObserver(list=>{for(const e of list)if(e.isIntersecting)links.forEach(a=>{if(a.getAttribute('href')==='#'+e.target.id)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')})},{rootMargin:'-20% 0px -55% 0px',threshold:0});
  links.forEach(a=>{const s=document.querySelector(a.getAttribute('href'));if(s)nav.observe(s)});
 }
})();
