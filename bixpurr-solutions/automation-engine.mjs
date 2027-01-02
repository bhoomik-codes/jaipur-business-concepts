/** Bixpurr Solutions — deterministic business workflow engine.
 * Pure transformations; never connects to external services or sends messages.
 */
const DAY=86400000;
const requireText=(v,label)=>{if(typeof v!=='string'||!v.trim()||v.length>4000)throw Error(label+' must be nonempty text (max 4000 characters)');return v.trim()};
const integer=(v,label)=>{if(!Number.isSafeInteger(v)||v<0||v>1000000000)throw Error(label+' must be a nonnegative whole number');return v};
const date=(v,label)=>{if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v)||!Number.isFinite(Date.parse(v))||new Date(v).toISOString().slice(0,10)!==v)throw Error(label+' must be a valid YYYY-MM-DD date');return Date.parse(v)};
const rows=(v,label)=>{if(!Array.isArray(v)||v.length>500||v.some(r=>!r||typeof r!=='object'||Array.isArray(r)))throw Error(label+' must be an array of up to 500 records');return v};
const unique=(list,key,label)=>{const s=new Set;for(const r of list){const k=requireText(r[key],label);if(s.has(k))throw Error('Duplicate '+label+': '+k);s.add(k)}};
const cash=v=>(v/100).toFixed(2);
const validEmail=v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const trace=(stage,detail)=>({stage,detail});
const finish=(records,exceptions,log,summary)=>({records,exceptions,log,summary});
function leads(data){
 const list=rows(data.leads,'leads'), seen=new Set, records=[],exceptions=[];
 for(const [i,r] of list.entries()){
  const name=requireText(r.name,'name'), email=requireText(r.email,'email').toLowerCase(), service=requireText(r.service,'service'),budget=integer(r.budgetInr,'budgetInr'),days=integer(r.deadlineDays,'deadlineDays');
  if(!validEmail(email)){exceptions.push({row:i+1,reason:'Invalid contact email'});continue}
  if(seen.has(email)){exceptions.push({row:i+1,reason:'Duplicate contact; review instead of creating another lead'});continue}seen.add(email);
  const score=(budget>=15000?45:budget>=5000?30:10)+(days<=7?35:days<=30?20:5)+(service==='Automation'||service==='Website'||service==='App'?20:5);
  const priority=score>=80?'Priority':score>=55?'Qualified':'Nurture', team=service==='Automation'?'Integrations':service==='App'?'Product':'Web / discovery';
  records.push({name,email,service,budgetInr:budget,score,priority,owner:team,nextAction:priority==='Priority'?'Review and respond today':priority==='Qualified'?'Review within two business days':'Add to discovery queue',draft:'Hi '+name+', thanks for your '+service.toLowerCase()+' enquiry. Could we confirm your scope and timeline before preparing an estimate?'});
 }
 return finish(records,exceptions,[trace('Intake',list.length+' submitted records'),trace('Validate and deduplicate',records.length+' accepted; '+exceptions.length+' exceptions'),trace('Score and route',records.filter(r=>r.priority==='Priority').length+' priority enquiries'),trace('Prepare handoff',records.length+' follow-up drafts; nothing sent')],{processed:list.length,actions:records.length,exceptions:exceptions.length,highlight:'Priority enquiries: '+records.filter(r=>r.priority==='Priority').length});
}
function invoices(data){
 const list=rows(data.invoices,'invoices'),payments=rows(data.payments,'payments'),asOf=date(data.asOf,'asOf'),records=[],exceptions=[],balances=new Map,seen=new Set;
 unique(list,'id','invoice ID');
 for(const r of list)balances.set(r.id.trim(),{id:r.id.trim(),customer:requireText(r.customer,'customer'),amount:integer(r.amountPaise,'amountPaise'),due:date(r.due,'due'),paid:0,hold:false});
 for(const r of payments){const id=requireText(r.transactionId,'transactionId'), invoice=requireText(r.invoiceId,'invoiceId'), amount=integer(r.amountPaise,'amountPaise');
  if(seen.has(id)){exceptions.push({transactionId:id,invoiceId:invoice,reason:'Duplicate transaction ID; counted once'});if(balances.has(invoice))balances.get(invoice).hold=true;continue}seen.add(id);
  if(!balances.has(invoice)){exceptions.push({transactionId:id,invoiceId:invoice,reason:'No matching invoice — review'});continue}balances.get(invoice).paid+=amount;
 }
 for(const r of balances.values()){
  const balance=r.amount-r.paid,late=Math.max(0,Math.floor((asOf-r.due)/DAY));let status=balance<0?'Overpaid — review':r.hold?'Duplicate — review':balance===0?'Paid':late>0?'Overdue':r.paid>0?'Part-paid':'Open';
  if(balance<0)exceptions.push({invoiceId:r.id,reason:'Overpayment — verify ledger'});
  records.push({invoiceId:r.id,customer:r.customer,invoiceInr:cash(r.amount),paidInr:cash(r.paid),balanceInr:cash(balance),daysLate:late,status,draft:status==='Overdue'?'Review reminder to '+r.customer+': invoice '+r.id+' has ₹'+cash(balance)+' outstanding ('+late+' days overdue).':''});
 }
 const reminders=records.filter(r=>r.draft).length;
 return finish(records,exceptions,[trace('Daily ledger review',list.length+' invoices; '+payments.length+' payment entries'),trace('Match transactions',seen.size+' unique payment IDs'),trace('Reconcile balances',exceptions.length+' exceptions flagged'),trace('Prepare finance handoff',reminders+' reminders awaiting review; none sent')],{processed:list.length,actions:reminders,exceptions:exceptions.length,highlight:'Outstanding: ₹'+cash([...balances.values()].reduce((s,r)=>s+Math.max(0,r.amount-r.paid),0))});
}
function support(data){
 const list=rows(data.tickets,'tickets'),asOf=date(data.asOf,'asOf'),records=[],exceptions=[];unique(list,'id','ticket ID');
 for(const r of list){const subject=requireText(r.subject,'subject'),details=requireText(r.description,'description'),created=date(r.created,'created'),text=(subject+' '+details).toLowerCase();
  if(created>asOf){exceptions.push({ticketId:r.id,reason:'Created date is in the future'});continue}
  const critical=/\b(outage|down|breach|hacked|data loss)\b/.test(text),billing=/\b(invoice|payment|refund|billing|charged)\b/.test(text),access=/\b(login|password|access|locked)\b/.test(text);
  const queue=critical?'Incident response':billing?'Billing':access?'Account support':'General support',sla=critical?4:billing||access?24:48,age=(asOf-created)/3600000;
  records.push({ticketId:r.id,subject,priority:critical?'Urgent':billing||access?'Normal':'Standard',queue,slaHours:sla,ageHours:age,status:age>=sla?'SLA review required':'Within SLA',draft:critical?'Escalate immediately to the on-call owner.':'Acknowledge receipt and verify the details before responding.'});
 }
 return finish(records,exceptions,[trace('Receive tickets',list.length+' tickets'),trace('Validate timestamps',exceptions.length+' exceptions'),trace('Classify and calculate SLA',records.filter(r=>r.priority==='Urgent').length+' urgent; '+records.filter(r=>r.status==='SLA review required').length+' SLA alerts'),trace('Queue for review',records.length+' routing decisions; no tickets sent')],{processed:list.length,actions:records.length,exceptions:exceptions.length,highlight:'SLA alerts: '+records.filter(r=>r.status==='SLA review required').length});
}
function stock(data){
 const list=rows(data.items,'items'),records=[],exceptions=[];unique(list,'sku','SKU');
 for(const r of list){const sku=r.sku.trim(),item=requireText(r.item,'item'),supplier=requireText(r.supplier,'supplier'),onHand=integer(r.onHand,'onHand'),incoming=integer(r.incoming,'incoming'),reorder=integer(r.reorderPoint,'reorderPoint'),target=integer(r.targetStock,'targetStock');
  if(target<reorder){exceptions.push({sku,reason:'Target stock below reorder point'});continue}
  const projected=onHand+incoming,qty=projected<=reorder?Math.max(0,target-projected):0;
  records.push({sku,item,supplier,onHand,incoming,projected,reorderPoint:reorder,proposedOrder:qty,status:qty>0?'Purchase review':'No action'});
 }
 const orders=records.filter(r=>r.proposedOrder>0),vendors=new Set(orders.map(r=>r.supplier));
 return finish(records,exceptions,[trace('Read stock snapshot',list.length+' SKUs'),trace('Validate thresholds',exceptions.length+' exceptions'),trace('Evaluate available and incoming',orders.length+' items need replenishment'),trace('Prepare purchase queue',vendors.size+' supplier groups; no orders placed')],{processed:list.length,actions:orders.length,exceptions:exceptions.length,highlight:'Proposed units: '+orders.reduce((s,r)=>s+r.proposedOrder,0)});
}
const handlers={leads,invoices,support,stock};
export function runWorkflow(id,input){
 if(!Object.hasOwn(handlers,id))throw Error('Unknown workflow');
 if(!input||typeof input!=='object'||Array.isArray(input))throw Error('Input must be a JSON object');
 return handlers[id](input);
}
export const demos={
 leads:{leads:[{name:'Aarav',email:'aarav@example.com',service:'Automation',budgetInr:20000,deadlineDays:5},{name:'Meera',email:'meera@example.com',service:'Website',budgetInr:8000,deadlineDays:20},{name:'Rohan',email:'rohan@example.com',service:'App',budgetInr:2000,deadlineDays:45},{name:'Duplicate enquiry',email:'AARAV@example.com',service:'Automation',budgetInr:20000,deadlineDays:5}]},
 invoices:{asOf:'2027-01-02',invoices:[{id:'INV-104',customer:'Demo Studio',amountPaise:1500000,due:'2026-12-20'},{id:'INV-105',customer:'Demo Retail',amountPaise:800000,due:'2027-01-10'},{id:'INV-106',customer:'Demo Works',amountPaise:400000,due:'2026-12-29'}],payments:[{transactionId:'TX-01',invoiceId:'INV-104',amountPaise:500000},{transactionId:'TX-02',invoiceId:'INV-105',amountPaise:800000},{transactionId:'TX-03',invoiceId:'INV-999',amountPaise:200000}]},
 support:{asOf:'2027-01-02',tickets:[{id:'T-101',subject:'Website outage',description:'Checkout is down',created:'2027-01-01'},{id:'T-102',subject:'Refund request',description:'Charged twice',created:'2027-01-02'},{id:'T-103',subject:'Cannot login',description:'Account locked',created:'2026-12-31'},{id:'T-104',subject:'Product question',description:'Is blue available?',created:'2027-01-02'}]},
 stock:{items:[{sku:'ST-01',item:'Packing cartons',supplier:'Demo Packaging',onHand:8,incoming:5,reorderPoint:20,targetStock:60},{sku:'ST-02',item:'Labels',supplier:'Demo Packaging',onHand:12,incoming:0,reorderPoint:15,targetStock:50},{sku:'ST-03',item:'Tape rolls',supplier:'Demo Supplies',onHand:25,incoming:20,reorderPoint:20,targetStock:60},{sku:'ST-04',item:'Mailers',supplier:'Demo Supplies',onHand:5,incoming:0,reorderPoint:20,targetStock:10}]}
};
function safeCell(v){let s=String(v??'');if(/^[\s\uFEFF]*[=+\-@\t\r\n]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'}
export function toCSV(records){if(!records.length)return '';const keys=[...new Set(records.flatMap(Object.keys))];return [keys.map(safeCell).join(','),...records.map(r=>keys.map(k=>safeCell(r[k])).join(','))].join('\r\n')+'\r\n'}
