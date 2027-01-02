import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,readFile} from 'node:fs/promises';
const root='http://127.0.0.1:8123/bixpurr-solutions/';
await mkdir('qa-artifacts',{recursive:true});
const browser=await chromium.launch({headless:true});
let checks=0;
const check=(v,desc)=>{assert.ok(v,desc);console.log('PASS',desc);checks++};
try{
 for(const [w,h] of [[1440,900],[768,1024],[390,844],[320,720]]){
  const context=await browser.newContext({viewport:{width:w,height:h},reducedMotion:'reduce',acceptDownloads:true});
  const page=await context.newPage(),errs=[];page.on('pageerror',e=>errs.push(e.message));
  await page.goto(root,{waitUntil:'domcontentloaded'});await page.locator('.scene-ready').waitFor({timeout:15000});await page.locator('#mode-image').waitFor();
  check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),w+' homepage no overflow');
  check(await page.locator('#signal-canvas').evaluate(c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let opaque=0;for(let i=3;i<d.length;i+=64)if(d[i]>150)opaque++;return opaque>10}),w+' actual 3D canvas pixels');
  check(await page.locator('#scene-motion').innerText()==='Play motion',w+' reduced-motion initial pause');
  await page.screenshot({path:'qa-artifacts/initial-'+w+'.png',animations:'disabled'});
  await page.locator('[data-scene="automate"]').click();check(await page.locator('#scene-title').innerText()==='03 / AUTOMATION',w+' 3D layer control');
  await page.locator('#scene-right').click();await page.locator('#scene-motion').click();await page.locator('#scene-motion').click();check(await page.locator('#scene-motion').innerText()==='Play motion',w+' manual motion controls');
  await page.locator('[data-mode="test"]').click();check((await page.locator('#mode-link').getAttribute('href')).includes('homes.html'),w+' featured exhibit selection');
  await page.locator('[data-work-filter="consumer"]').click();check(await page.locator('#work .project:visible').count()===3,w+' project category filter');
  await page.locator('[data-work-filter="all"]').click();check(await page.locator('#work .project:visible').count()===5,w+' all projects available');
  await page.locator('[data-service="Business automation"]').click();check(await page.locator('input[name=service][value="Business automation"]').isChecked(),w+' brief selection preserved');
  check(await page.locator('#apps .app-piece h3').count()===5,w+' five application examples preserved');
  check(await page.locator('#automation .workflow-run-link').count()===4,w+' four actual workflow deep links preserved');
  for(const img of await page.locator('#apps .app-visual img').all()){await img.scrollIntoViewIfNeeded(); await img.evaluate(e=>e.decode());check(await img.evaluate(e=>e.naturalWidth>0),w+' actual app evidence decoded')}
  await page.evaluate(()=>window.scrollTo(0,0));
  await page.locator('#scene-motion').waitFor();
  await page.screenshot({path:'qa-artifacts/home-'+w+'.png',animations:'disabled'});
  if(w===1440)await page.screenshot({path:'qa-artifacts/full-home-'+w+'.png',fullPage:true,animations:'disabled'});
  await page.goto(root+'automations.html#leads',{waitUntil:'domcontentloaded'});await page.locator('#run').waitFor();
  check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),w+' workshop no overflow');
  for(const [flow,expected]of [['leads','Priority enquiries: 1'],['invoices','Outstanding: ₹14000.00'],['support','SLA alerts: 2'],['stock','Proposed units: 85']]){
   await page.locator('[data-flow="'+flow+'"]').click();await page.locator('#run').click();
   check((await page.locator('#run-state').innerText())==='COMPLETE'&&(await page.locator('#highlight').innerText())===expected,w+' runs '+flow);
   check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),w+' '+flow+' output no overflow');
  }
  await page.locator('[data-flow="leads"]').click();await page.locator('[aria-label="leads row 1 Budget Inr"]').fill('2000');await page.locator('#run').click();
  check(await page.locator('#highlight').innerText()==='Priority enquiries: 0',w+' workshop actual edits rerun');
  const [d]=await Promise.all([page.waitForEvent('download'),page.locator('#json').click()]);check(JSON.parse(await readFile(await d.path(),'utf8')).records[0].score===65,w+' audit JSON actual output');
  await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:'qa-artifacts/workshop-'+w+'.png',animations:'disabled'});
  check(errs.length===0,w+' no page errors: '+errs.join(';'));
  await context.close();
 }
 const animated=await browser.newContext({viewport:{width:1200,height:800},reducedMotion:'no-preference'}); const anim=await animated.newPage();await anim.goto(root);await anim.locator('.scene-ready').waitFor();const pixels=async()=>anim.locator('#signal-canvas').evaluate(c=>c.toDataURL());const first=await pixels();await anim.waitForTimeout(350);check(first!==await pixels(),'default animation changes rendered pixels');await anim.locator('#scene-motion').click();const still=await pixels();await anim.waitForTimeout(200);check(still===await pixels(),'pause freezes actual 3D motion');await animated.close();
 const context=await browser.newContext({viewport:{width:390,height:844},javaScriptEnabled:false});const page=await context.newPage();await page.goto(root);
 check(await page.locator('.scene-fallback').isVisible(),'JS-off original fallback');check(await page.locator('a[href="#contact"]').first().isVisible(),'JS-off contact accessible');check(await page.locator('#work .project').count()===5,'JS-off project evidence visible');await context.close();
 console.log('TOTAL CHECKS',checks);
}finally{await browser.close()}
