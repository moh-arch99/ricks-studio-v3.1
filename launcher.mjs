import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import {createInterface} from 'node:readline/promises';
import path from 'node:path';
const rl=createInterface({input:process.stdin,output:process.stdout});
async function choose(label,values,d=0){
  console.log('\n'+label);
  values.forEach((v,i)=>console.log((i+1)+') '+v));
  const reply=(await rl.question('Choose ['+(d+1)+'] ')).trim();
  const i=reply===''?d:Number(reply)-1;
  if(!Number.isInteger(i)||!values[i])throw new Error('Invalid selection');
  return values[i];
}
try{
 const ids=fs.readdirSync('src/videos',{withFileTypes:true}).filter(q=>q.isDirectory()&&/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(q.name)).map(q=>q.name).sort();
 const id=await choose('Story',ids,Math.max(0,ids.indexOf('02_clock')));
 const layout=await choose('Aspect',['vertical','wide']);
 const mode=await choose('Size',['preview','hd','4k','check','still']);
 const look=await choose('Light',['full','lite']);
 const image=await choose('Detail',['clean','cinema']);
 const opts=['studio.mjs',mode,id,'--layout',layout,'--look',look,'--image',image];
 if(process.platform==='win32'&&process.env['ProgramFiles(x86)']){
   const edge=path.join(process.env['ProgramFiles(x86)'],'Microsoft','Edge','Application','msedge.exe');
   if(fs.existsSync(edge))opts.push('--browser',edge);
 }
 rl.close();
 const task=spawnSync(process.execPath,opts,{stdio:'inherit',windowsHide:true});
 process.exitCode=task.status??1;
}finally{rl.close();}
