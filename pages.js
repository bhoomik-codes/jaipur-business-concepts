const menuButton=document.querySelector('.menu-toggle');
const nav=document.querySelector('#site-nav');
function closeMenu(){if(!menuButton||!nav)return;menuButton.setAttribute('aria-expanded','false');nav.classList.remove('open');menuButton.querySelector('span').textContent='+'}
menuButton?.addEventListener('click',()=>{
 const open=menuButton.getAttribute('aria-expanded')!=='true';
 menuButton.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open);
 menuButton.querySelector('span').textContent=open?'−':'+';
});
nav?.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menuButton?.getAttribute('aria-expanded')==='true'){closeMenu();menuButton.focus()}});
const gallery=[...document.querySelectorAll('[data-gallery]')];
const viewer=document.querySelector('.lightbox');
let current=0;
function showImage(n){
 if(!gallery.length)return;
 current=(n+gallery.length)%gallery.length;
 const item=gallery[current],image=document.querySelector('#lightbox-image');
 image.src=item.dataset.src;image.alt=item.dataset.caption;
 document.querySelector('#lightbox-caption').textContent=(current+1)+' / '+gallery.length+' — '+item.dataset.caption;
}
gallery.forEach((item,i)=>item.addEventListener('click',()=>{showImage(i);viewer.showModal()}));
document.querySelector('[data-lightbox-close]')?.addEventListener('click',()=>viewer.close());
document.querySelector('[data-prev]')?.addEventListener('click',()=>showImage(current-1));
document.querySelector('[data-next]')?.addEventListener('click',()=>showImage(current+1));
viewer?.addEventListener('keydown',e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();showImage(current+(e.key==='ArrowRight'?1:-1))}
});
viewer?.addEventListener('click',e=>{
 if(e.target!==viewer)return;
 const r=viewer.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)viewer.close();
});
document.querySelector('#contact-form')?.addEventListener('submit',e=>{
 e.preventDefault();
 const name=new FormData(e.target).get('name');
 document.querySelector('#contact-status').textContent='Preview ready for '+name+'. This concept does not transmit enquiries.';
});
