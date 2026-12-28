/* Native fallback + custom, theme-specific selection sheet.
   Synchronize true HTMLSelectElement values so form validation, computed totals,
   URL filters, keyboard selection and browser reset remain accurate. */
(()=>{
 if(!('HTMLDialogElement' in window)||typeof HTMLDialogElement.prototype.showModal!=='function')return;
 const native=[...document.querySelectorAll('select:not([multiple])')].filter(s=>s.size<=1);
 if(!native.length)return;
 const file=(location.pathname.split('/').pop()||'').split('.')[0];
 const theme=file.startsWith('homes')?'homes':file.startsWith('hotel')?'hotel':file.startsWith('academy')?'academy':file.startsWith('jewels')?'jewels':'industrial';
 document.body.dataset.pickerTheme=theme;
 const chevron='<svg class="picker-chevron" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m5 8 5 5 5-5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
 const check='<svg class="picker-check" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m4.5 10.5 3.8 4 7.6-8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
 const sheet=document.createElement('dialog');sheet.className='picker-sheet';sheet.setAttribute('aria-labelledby','picker-sheet-title');sheet.setAttribute('aria-modal','true');sheet.id='picker-sheet';
 sheet.innerHTML='<header class="picker-sheet-header"><div><span class="picker-kicker">Choose one</span><h2 class="picker-title" id="picker-sheet-title"></h2></div><button class="picker-close" type="button" aria-label="Close choices"><svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" fill="none" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke-linecap="round"/></svg></button></header><div class="picker-list" role="listbox" aria-labelledby="picker-sheet-title"></div>';
 document.body.append(sheet);
 const list=sheet.querySelector('.picker-list'),title=sheet.querySelector('.picker-title'),items=[];
 let active=null,restore=null,typeText='',typeTimer;
 function labelOf(select){
  const label=select.labels?.[0];
  if(label){const copy=label.cloneNode(true);copy.querySelectorAll('select,button,input,textarea,.picker-invalid').forEach(n=>n.remove());const text=copy.textContent.trim().replace(/\s+/g,' ');if(text)return text}
  return select.getAttribute('aria-label')||select.name?.replace(/[-_]/g,' ')||'Choose an option';
 }
 function sync(item){
  const opt=item.select.selectedOptions[0];
  item.value.textContent=opt?.textContent.trim()||'Choose an option';
  item.button.disabled=item.select.disabled;
  item.button.setAttribute('aria-label',item.label+': '+item.value.textContent);
  if(item.select.validity.valid){item.button.removeAttribute('aria-invalid');item.error.hidden=true}
 }
 function syncAll(){items.forEach(sync)}
 function focusOption(index){const choices=[...list.querySelectorAll('.picker-option:not(:disabled)')];if(!choices.length)return;let el=choices[Math.max(0,Math.min(choices.length-1,index))];choices.forEach(n=>n.tabIndex=n===el?0:-1);el.focus({preventScroll:true});el.scrollIntoView({block:'nearest',behavior:'instant'})}
 function open(item){
  if(item.select.disabled)return;
  if(sheet.open)sheet.close();
  active=item;restore=item.button;sync(item);title.textContent=item.label;list.replaceChildren();
  [...item.select.options].forEach((opt,i)=>{
   const btn=document.createElement('button');btn.type='button';btn.className='picker-option';btn.dataset.index=String(i);btn.setAttribute('role','option');btn.setAttribute('aria-selected',String(i===item.select.selectedIndex));btn.disabled=opt.disabled||!!opt.closest('optgroup')?.disabled;btn.tabIndex=-1;
   const text=document.createElement('span');text.textContent=opt.textContent.trim();btn.append(text);btn.insertAdjacentHTML('beforeend',check);
   btn.addEventListener('click',()=>{if(active!==item)return;item.select.selectedIndex=i;item.select.dispatchEvent(new Event('input',{bubbles:true}));item.select.dispatchEvent(new Event('change',{bubbles:true}));sync(item);sheet.close()});
   list.append(btn);
  });
  item.button.setAttribute('aria-expanded','true');sheet.showModal();
  const enabled=[...list.querySelectorAll('.picker-option:not(:disabled)')];const n=enabled.findIndex(el=>el.getAttribute('aria-selected')==='true');focusOption(n<0?0:n);
 }
 sheet.querySelector('.picker-close').addEventListener('click',()=>sheet.close());
 sheet.addEventListener('click',e=>{if(e.target===sheet)sheet.close()});
 sheet.addEventListener('close',()=>{if(active)active.button.setAttribute('aria-expanded','false');const target=restore;active=null;restore=null;typeText='';clearTimeout(typeTimer);target?.focus({preventScroll:true})});
 list.addEventListener('keydown',e=>{
  const choices=[...list.querySelectorAll('.picker-option:not(:disabled)')],current=choices.indexOf(document.activeElement);let next;
  if(e.key==='ArrowDown')next=(current+1)%choices.length;else if(e.key==='ArrowUp')next=(current-1+choices.length)%choices.length;else if(e.key==='Home')next=0;else if(e.key==='End')next=choices.length-1;
  else if(e.key.length===1&&e.key!==' '&&!e.ctrlKey&&!e.metaKey&&!e.altKey){typeText+=e.key.toLowerCase();clearTimeout(typeTimer);typeTimer=setTimeout(()=>typeText='',500);next=choices.findIndex(b=>b.textContent.trim().toLowerCase().startsWith(typeText));if(next<0){typeText=e.key.toLowerCase();next=choices.findIndex(b=>b.textContent.trim().toLowerCase().startsWith(typeText))}if(next<0)return}
  if(next!==undefined){e.preventDefault();focusOption(next)}
 });
 native.forEach((select,i)=>{
  const label=labelOf(select),button=document.createElement('button');button.type='button';button.className='picker-trigger';button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-controls','picker-sheet');button.setAttribute('aria-expanded','false');button.innerHTML='<span class="picker-value"></span>'+chevron;
  const error=document.createElement('span');error.className='picker-invalid';error.hidden=true;error.id='picker-invalid-'+i;error.setAttribute('role','status');button.setAttribute('aria-describedby',error.id);error.textContent='Please choose an option.';
  const value=button.querySelector('.picker-value');const item={select,button,error,value,label};items.push(item);
  select.classList.add('picker-native');select.setAttribute('aria-hidden','true');select.tabIndex=-1;select.insertAdjacentElement('afterend',button);button.insertAdjacentElement('afterend',error);
  button.addEventListener('click',()=>open(item));
  button.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();open(item)}});
  select.addEventListener('change',()=>sync(item));select.addEventListener('input',()=>sync(item));
  select.addEventListener('invalid',e=>{e.preventDefault();button.setAttribute('aria-invalid','true');error.hidden=false;if(!document.querySelector('.picker-trigger[aria-invalid=true]:focus'))button.focus()});
  select.addEventListener('focus',()=>button.focus({preventScroll:true}));
  for(const lab of select.labels||[]){lab.addEventListener('click',e=>{if(e.target.closest('button,a,input,textarea,select'))return;e.preventDefault();button.focus();open(item)})}
  new MutationObserver(()=>sync(item)).observe(select,{attributes:true,childList:true,subtree:true});
  sync(item);
 });
 document.addEventListener('click',()=>queueMicrotask(syncAll));document.addEventListener('reset',()=>setTimeout(syncAll,0));document.addEventListener('focusin',()=>syncAll());window.addEventListener('pageshow',syncAll);
})();
