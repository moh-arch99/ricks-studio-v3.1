// Run the same story checks and the same Webpack configuration on every platform.
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {mix} from './src/engine/tools/mix.mjs';
import {nvencDir} from './src/engine/tools/nvenc.mjs';
const root=path.dirname(fileURLToPath(import.meta.url));
process.chdir(root);
const [action='check',video='02_clock',...arg]=process.argv.slice(2);
const mode=action.toLowerCase(), env=process.env;
if(!/^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(video))throw new Error('Invalid project name');
env.VIDEO=video;
const options={layout:'vertical',look:'full',image:'clean',mouth:'fixed',captions:'off',workers:'auto',encoder:'auto',frame:'0',browser:'',ffmpeg:''};
for(let i=0;i<arg.length;i+=2){
  const k=arg[i].replace(/^--/,'');
  if(!Object.hasOwn(options,k)||arg[i+1]===undefined)throw new Error('Invalid option '+k);
  options[k]=arg[i+1];
}
for(const [name,choices] of Object.entries({layout:['wide','vertical'],look:['full','lite'],image:['clean','cinema'],mouth:['fixed','expression','speech'],captions:['off','on'],encoder:['auto','cpu','nvenc']})){
  if(!choices.includes(options[name]))throw new Error('Invalid '+name);
}
env.RICKS_FRAME=options.layout;env.REMOTION_LOOK=options.look;env.RICKS_IMAGE=options.image;
env.RICKS_MOUTH=options.mouth;env.RICKS_CAPTIONS=options.captions;
if (!['studio','check','still','preview','hd','4k'].includes(mode))throw new Error('Use Check / Still / Preview / HD / 4K / Studio');
const project='src/videos/'+video, conf=project+'/tsconfig.json';
if(!fs.existsSync(conf)) throw new Error('No such story. Create one with New first.');
const run=(bin,args)=>{
  const r=spawnSync(process.execPath,[path.join('node_modules',bin),...args],{windowsHide:true,stdio:'inherit',env});
  if(r.error)throw r.error;
  if(r.status!==0)throw new Error(bin+' stopped with code '+r.status);
};
const cache=path.join(root,'node_modules','.cache','ricks-tmp');
if([env.TEMP,env.TMP,env.TMPDIR].some(s=>s?.includes('!'))){
  fs.mkdirSync(cache,{recursive:true});env.TMP=env.TEMP=env.TMPDIR=cache;
}
const cli='@remotion/cli/remotion-cli.js';
run('typescript/bin/tsc',['-p',conf,'--noEmit','--pretty','false']);
run('tsx/dist/cli.mjs',['--tsconfig',conf,'src/engine/check/gates.ts']);
if(mode==='check')process.exit(0);
if(mode==='studio'){run(cli,['studio','src/index.ts']);process.exit(0);}
const still=mode==='still',id=mode==='4k'?'UHD':mode==='hd'?'Video':'Preview';
const workers=Number(options.workers==='auto'?(mode==='4k'?1:mode==='hd'?2:3):options.workers);
if(!Number.isInteger(workers)||workers<1||workers>16)throw new Error('Workers must be 1 through 16');
if(!/^\d+$/.test(options.frame))throw new Error('Invalid still frame');
const extra=['--timeout=180000'];
if(options.browser)extra.push('--browser-executable='+options.browser);
if(still)extra.push('--frame='+options.frame);
else{
  extra.push('--codec=h264','--concurrency='+workers,'--audio-bitrate=192k','--jpeg-quality=96');
  let hardware=false;
  if(options.encoder!=='cpu' && process.platform==='win32'){
    try{
      const exe=options.ffmpeg || spawnSync('where.exe',['ffmpeg.exe'],{encoding:'utf8',windowsHide:true}).stdout?.split(/\r?\n/)[0];
      if(!exe)throw new Error('FFmpeg missing from PATH');
      const dir=nvencDir(exe);
      extra.push('--binaries-directory='+dir,'--hardware-acceleration=required','--video-bitrate='+(mode==='4k'?'52M':mode==='hd'?'16M':'5M'));
      hardware=true;
    }catch(e){if(options.encoder==='nvenc')throw e;console.warn('NVENC unavailable:',e.message);}
  }
  if(!hardware){
    if(options.encoder==='nvenc')throw new Error('NVENC preset requires Windows and a compatible FFmpeg.');
    extra.push('--hardware-acceleration=disable','--crf=17');
  }
  console.log('H.264 encoder:',hardware?'NVENC (required)':'software','| parallel frames:',workers);
}
fs.mkdirSync('out',{recursive:true});
const base=['out/'+video,options.layout,options.look,options.image,mode,still?'f'+options.frame:''].filter(Boolean).join('_');
const ext=still?'.png':'.mp4';
let file=base+ext;
for(let i=2;fs.existsSync(file);i++)file=base+'_'+i+ext;
const ff=options.ffmpeg || (process.platform==='win32' ? spawnSync('where.exe',['ffmpeg.exe'],{encoding:'utf8',windowsHide:true}).stdout?.split(/\r?\n/)[0] : '');
if(!still && ff){
  const dir=fs.mkdtempSync(path.resolve('out','.mix-')),picture=path.join(dir,'picture.mp4'), manifest=path.join(dir,'manifest.json');
  try {
    run('tsx/dist/cli.mjs',['--tsconfig',conf,'src/engine/check/preflight.ts',manifest]);
    run(cli,['render','src/index.ts',id,picture,'--muted',...extra]);
    mix(ff,picture,file,JSON.parse(fs.readFileSync(manifest,'utf8')));
    fs.unlinkSync(picture);
  } finally {
    if(fs.existsSync(manifest))fs.unlinkSync(manifest);
    if(!fs.readdirSync(dir).length)fs.rmdirSync(dir);
  }
} else run(cli,[still?'still':'render','src/index.ts',id,file,...extra]);
if(!fs.existsSync(file)||!fs.statSync(file).size)throw new Error('Empty output');
console.log('Saved',path.resolve(file));
