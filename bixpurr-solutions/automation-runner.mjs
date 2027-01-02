/** Run the same workflow logic on a file or scheduled job. No credentials required.
 * node automation-runner.mjs leads input.json output.json [--watch]
 */
import {readFile,writeFile,rename,stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {runWorkflow,toCSV} from './automation-engine.mjs';
const [id,input,output,flag]=process.argv.slice(2);
if(!id||!input||!output||resolve(input)===resolve(output)||resolve(input)===resolve(output+'.csv')||(flag&&flag!=='--watch')){console.error('Usage: node automation-runner.mjs <leads|invoices|support|stock> <input.json> <output.json> [--watch]');process.exit(2)}
let lastHash='',busy=false;
async function run(){
 if(busy)return;busy=true;
 try{if((await stat(input)).size>500000)throw Error('Input exceeds 500 KB');const buf=await readFile(input),hash=createHash('sha256').update(buf).digest('hex');if(hash===lastHash)return;
  const result=runWorkflow(id,JSON.parse(buf.toString('utf8'))),envelope={workflow:id,inputSha256:hash,completedAt:new Date().toISOString(),...result};
  const jsonTmp=output+'.'+process.pid+'.tmp',csvTmp=output+'.csv.'+process.pid+'.tmp';
  await writeFile(jsonTmp,JSON.stringify(envelope,null,2)+'\n',{mode:0o600});await writeFile(csvTmp,toCSV(result.records),{mode:0o600});await rename(csvTmp,output+'.csv');await rename(jsonTmp,output);
  lastHash=hash;console.log(JSON.stringify({workflow:id,hash,summary:result.summary,output}));
 }catch(e){console.error(JSON.stringify({workflow:id,error:e.message}));if(!flag)process.exitCode=1}finally{busy=false}
}
await run();
if(flag==='--watch'){console.log('Watching input for changes every 2 seconds. Ctrl+C to stop.');const timer=setInterval(run,2000);for(const sig of ['SIGTERM','SIGINT'])process.once(sig,()=>{clearInterval(timer)})}
