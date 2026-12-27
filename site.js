const dialog=document.querySelector('.dialog');
document.querySelectorAll('[data-enquire]').forEach(b=>b.addEventListener('click',()=>dialog.showModal()));
document.querySelector('.close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
document.querySelector('#enquiry-form').addEventListener('submit',e=>{
 e.preventDefault();
 const name=new FormData(e.target).get('name');
 document.querySelector('#form-status').textContent='Enquiry preview ready for '+name+'. This demo does not send messages.';
});
const tabs=[...document.querySelectorAll('[role=tab]')];
function selectTab(tab,focus=false){
 tabs.forEach(t=>{t.setAttribute('aria-selected',String(t===tab));t.tabIndex=t===tab?0:-1});
 const image=document.querySelector('#study-image');
 image.src=tab.dataset.image;image.alt=tab.dataset.title;
 document.querySelector('#study-title').textContent=tab.dataset.title;
 document.querySelector('#study-desc').textContent=tab.dataset.desc;
 document.querySelector('#study-panel').setAttribute('aria-labelledby',tab.id);
 if(focus)tab.focus();
}
tabs.forEach((tab,i)=>{
 tab.addEventListener('click',()=>selectTab(tab));
 tab.addEventListener('keydown',e=>{
  let n;
  if(e.key==='ArrowDown'||e.key==='ArrowRight')n=(i+1)%tabs.length;
  if(e.key==='ArrowUp'||e.key==='ArrowLeft')n=(i+tabs.length-1)%tabs.length;
  if(e.key==='Home')n=0;
  if(e.key==='End')n=tabs.length-1;
  if(n!==undefined){e.preventDefault();selectTab(tabs[n],true)}
 });
});
if(document.body.matches('.academy,.hotel,.homes')&&'IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(entry.isIntersecting){entry.target.classList.add('seen');observer.unobserve(entry.target)}
 }),{threshold:.08});
 document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
 document.body.classList.add('motion-ready');
}
