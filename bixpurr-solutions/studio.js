'use strict';
const modes = {
 build: ['Construct the experience.', 'Interfaces, data and useful interactions assembled with care.'],
 test: ['Find what breaks.', 'Review behavior, mobile layouts and real journeys before handover.'],
 automate: ['Make the routine flow.', 'Connect repeatable steps with visible checks and human review.']
};
const panel = document.querySelector('.blueprint');
const buttons = [...document.querySelectorAll('[data-mode]')].filter(x => x.tagName === 'BUTTON');
buttons.forEach(button => button.addEventListener('click', () => {
 const name = button.dataset.mode;
 buttons.forEach(other => other.setAttribute('aria-pressed', String(other === button)));
 panel.dataset.mode = name;
 document.getElementById('mode-title').textContent = modes[name][0];
 document.getElementById('mode-text').textContent = modes[name][1];
}));
const form = document.querySelector('#brief');
const status = document.querySelector('#form-status');
const checks = [...form.querySelectorAll('input[name="service"]')];
document.querySelectorAll('[data-service]').forEach(button => button.addEventListener('click', () => {
 const input = checks.find(c => c.value === button.dataset.service);
 if(input) input.checked = true;
 document.querySelector('#contact').scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
 setTimeout(() => input?.focus({preventScroll:true}), 220);
 status.textContent = button.dataset.service + ' added to your brief. Fill in your project goal below.';
}));
function brief(){
 const name = form.elements.business.value.trim();
 const goal = form.elements.goal.value.trim();
 const budget = form.elements.budget.value.trim();
 const services = checks.filter(c=>c.checked).map(c=>c.value);
 return ['Hello Bixpurr Solutions,','', 'I would like to discuss a project.','', 'Name/business: '+(name||'Not specified'),'Services: '+(services.join(', ')||'To be discussed'),'Project goal: '+goal,'Budget/timeline: '+(budget||'To be discussed'),'','Thank you.'].join('\n');
}
function ready(){if(!form.reportValidity())return false;if(!form.elements.goal.value.trim()){form.elements.goal.setCustomValidity('Please describe your project goal.');form.elements.goal.reportValidity();return false;} return true;}
form.elements.goal.addEventListener('input',()=>form.elements.goal.setCustomValidity(''));
form.addEventListener('submit', e => {
 e.preventDefault();if(!ready())return;
 const url='mailto:bixpurr@gmail.com?subject='+encodeURIComponent('Project enquiry — Bixpurr Solutions')+'&body='+encodeURIComponent(brief());
 status.textContent='Opening your email app. Review and send the draft yourself. If no app opens, use Copy brief.';
 location.href=url;
});
document.querySelector('#copy-brief').addEventListener('click', async ()=>{
 if(!ready())return;
 const value=brief();
 try{await navigator.clipboard.writeText(value);status.textContent='Brief copied. Paste it into an email to bixpurr@gmail.com.';}
 catch{const area=document.createElement('textarea');area.value=value;area.setAttribute('aria-label','Project brief ready to copy');area.readOnly=true;area.rows=7;area.style.width='100%';status.parentElement.insertBefore(area,status);area.select();status.textContent='Select and copy the text above, then email bixpurr@gmail.com.';}
});
