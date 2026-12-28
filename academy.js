'use strict';
const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const menu = $('.menu-button'), nav = $('#academy-nav');
function closeMenu(focus=false) {
  if(!menu || !nav) return;
  menu.setAttribute('aria-expanded','false'); nav.classList.remove('open');
  if(focus) menu.focus();
}
menu?.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded',String(open)); nav.classList.toggle('open',open);
});
document.addEventListener('keydown', e => { if(e.key === 'Escape' && menu?.getAttribute('aria-expanded') === 'true') closeMenu(true); });
nav?.addEventListener('click', e => {if(e.target.closest('a')) closeMenu();});
window.matchMedia('(min-width: 761px)').addEventListener('change',e=>{if(e.matches) closeMenu();});
const goals = {
 foundation: {title:'Foundation explorer', description:'Make tricky ideas simple and practise little and often.', steps:[
 ['Find the gaps','Check one topic and note questions for your mentor.'],
 ['Make it stick','Build a short concept map, then solve practice problems.'],
 ['Check understanding','Try a quick recap and choose the next topic.']] },
 exams: {title:'Focused revision plan', description:'Revise important topics and use errors to guide your next practice.',steps:[
 ['Map the syllabus','Choose a weak chapter and collect sample questions.'],
 ['Practise against time','Attempt a short paper without checking notes.'],
 ['Review and improve','Log mistakes and repeat the hardest question.']]},
 habits: {title:'Steady study routine', description:'Build a repeatable routine with manageable tasks and reflection.',steps:[
 ['Make a weekly list','Choose one small goal for each study session.'],
 ['Study in focused blocks','Put away distractions and tackle one task at a time.'],
 ['Reflect on the week','Keep what worked and adjust the next week.']]}
};
const gradeNotes = {'6–8':'Use simple examples and visual explanations.', '9–10':'Connect chapter concepts to school assessment questions.', '11–12':'Prioritise multi-step problems and independent practice.'};
const hours = $('#weekly');
function renderPlan() {
 if(!hours) return;
 const grade = $('input[name="grade"]:checked')?.value, goal = $('input[name="goal"]:checked')?.value;
 const g = goals[goal]; if(!g || !gradeNotes[grade]) return;
 const time = Number(hours.value), total = time * 60;
 const count = time <= 3 ? 3 : time <= 6 ? 4 : 6;
 const base = Math.floor(total / count), remainder = total % count;
 $('#weekly-value').textContent = time + (time === 1 ? ' hr' : ' hrs') + ' / week';
 $('#plan-title').textContent = g.title;
 $('#plan-description').textContent = 'For classes ' + grade + ': ' + g.description + ' ' + gradeNotes[grade];
 const list = $('#plan-steps');
 list.replaceChildren(...g.steps.map(([title,info]) => {
  const li = document.createElement('li'), b = document.createElement('b'), span = document.createElement('span');
  b.textContent = title; span.textContent = info; li.append(b,span); return li;
 }));
 const summary = $('#plan-schedule'), strong = document.createElement('strong'); strong.textContent = total + ' min';
 const detail = remainder ? ` spread across ${count} sessions of ${base}–${base+1} minutes` : ` divided into ${count} × ${base}-minute practice sessions`;
 summary.replaceChildren(strong,document.createTextNode(detail));
 $('#plan-contact').href = 'academy-contact.html?' + new URLSearchParams({grade,goal,hours:time});
}
if(hours) { $$('input[name="grade"], input[name="goal"]').forEach(input=>input.addEventListener('change',renderPlan)); hours.addEventListener('input',renderPlan); renderPlan(); }
const quizCheck = $('#quiz-check');
quizCheck?.addEventListener('click', () => {
 const answer=$('input[name="fraction"]:checked'), state=$('#quiz-feedback');
 state.classList.remove('incorrect');
 if(!answer){state.textContent='Select one answer first.';return}
 if(answer.value==='three') {state.textContent='Correct! One quarter is two eighths (2/8). Three eighths is larger than two eighths.'}
 else {state.classList.add('incorrect'); state.textContent='Try converting both fractions to eighths. 1/4 = 2/8, so compare two shaded eighths with three.';}
});
$('#quiz-reset')?.addEventListener('click',()=>{ $$('input[name="fraction"]').forEach(x=>x.checked=false); const s=$('#quiz-feedback');s.classList.remove('incorrect');s.textContent='Pick an answer to see the reasoning.'; $('input[name="fraction"]')?.focus(); });
const journal=$$('[data-lightbox]'), dialog=$('#lightbox');let current=0,origin=null;
function showPhoto(n){if(!dialog || !journal.length)return;current=(n+journal.length)%journal.length;const b=journal[current];$('#lightbox-img').src='assets/academy-'+b.dataset.lightbox+'.webp';$('#lightbox-img').alt=$('img',b).alt;$('#lightbox-caption').textContent=(current+1)+' / '+journal.length+' — '+b.dataset.caption;}
journal.forEach((b,i)=>b.addEventListener('click',()=>{origin=b;showPhoto(i);dialog.showModal();}));
$('[data-light-close]')?.addEventListener('click',()=>dialog.close());
$('[data-light-prev]')?.addEventListener('click',()=>showPhoto(current-1));
$('[data-light-next]')?.addEventListener('click',()=>showPhoto(current+1));
dialog?.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();showPhoto(current+(e.key==='ArrowLeft'?-1:1))}});
dialog?.addEventListener('close',()=>origin?.focus());
dialog?.addEventListener('click',e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom) dialog.close()}});
const form=$('#contact-form');
if(form) {
 const params=new URLSearchParams(location.search), grade=$('#enquiry-grade'), goal=$('#enquiry-goal'), h=$('#enquiry-hours');
 let filled=false;
 for(const [key,el] of [['grade',grade],['goal',goal],['hours',h]]){const value=params.get(key);if(value && [...el.options].some(o=>o.value===value)){el.value=value;filled=true;}}
 if(filled) $('#prefill-note').hidden=false;
 form.addEventListener('submit',e=>{
  e.preventDefault();
  const name=$('#enquiry-name').value.trim(), note=$('#enquiry-note').value.trim();
  const text=['DEMO LEARNING BRIEF','Name: '+(name||'Sample learner'),'Class: '+grade.value,'Goal: '+goal.selectedOptions[0].textContent,'Study time: '+h.selectedOptions[0].textContent,'Questions: '+(note||'None provided'),'No submission — fictional portfolio concept.'].join('\n');
  $('#enquiry-summary').textContent=text; form.hidden=true; $('#form-result').hidden=false; $('#copy-brief').focus();
 });
 $('#edit-brief').addEventListener('click',()=>{form.hidden=false;$('#form-result').hidden=true;$('#copy-status').textContent='';grade.focus();});
 $('#copy-brief').addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText($('#enquiry-summary').textContent);$('#copy-status').textContent='Preview copied.'}
  catch{const selection=window.getSelection();if(selection){const range=document.createRange();range.selectNodeContents($('#enquiry-summary'));selection.removeAllRanges();selection.addRange(range);}$('#copy-status').textContent='Preview selected. Use your device’s copy command.'}
 });
}
