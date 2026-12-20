// node src/engine/tools/stills.mjs . src/index.ts Preview out/stills 0,25,67 02_clock
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
const [dir='.',entry='src/index.ts',id='Preview',out='out/stills',frames='0',video='02_clock']=process.argv.slice(2);
if(!['Preview','Video','UHD'].includes(id)||!/^\d+(,\d+)*$/.test(frames)||!/^[-\w]+$/.test(video))throw new Error('Invalid composition, frames or project');
process.chdir(dir); process.env.VIDEO=video;
fs.mkdirSync(out,{recursive:true});
for(const f of frames.split(',').map(Number)){
  const file=path.join(out,'f'+String(f).padStart(4,'0')+'.png');
  if(fs.existsSync(file))throw new Error('Choose a fresh folder. Already exists: '+file);
  const extra=process.env.RICKS_BROWSER?['--browser-executable='+process.env.RICKS_BROWSER]:[];
  const result=spawnSync(process.execPath,['node_modules/@remotion/cli/remotion-cli.js','still',entry,id,file,'--frame='+f,...extra],{stdio:'inherit',windowsHide:true});
  if(result.status!==0)process.exit(result.status??1);
}
