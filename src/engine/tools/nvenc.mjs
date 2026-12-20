// A private Remotion binaries directory keeps the installed package unchanged.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {createRequire} from 'node:module';
export function nvencDir(ffmpeg) {
  if(process.platform!=='win32'||process.arch!=='x64')throw new Error('This NVENC preset needs Windows x64');
  const exe=fs.realpathSync(ffmpeg);
  const test=spawnSync(exe,['-nostdin','-v','error','-f','lavfi','-i','color=black:s=320x240:r=30','-frames:v','2','-c:v','h264_nvenc','-f','null','-'],{encoding:'utf8',timeout:16000,windowsHide:true});
  if(test.status!==0)throw new Error(test.stderr||'NVENC probe failed');
  const require=createRequire(import.meta.url);
  const source=require('@remotion/compositor-win32-x64-msvc').dir;
  const probe=path.join(path.dirname(exe),'ffprobe.exe');
  if (!fs.existsSync(probe)) throw new Error('Install a matching FFmpeg + ffprobe pair');
  const key=createHash('sha256').update([probe,fs.statSync(probe).mtimeMs,exe,fs.statSync(exe).mtimeMs,source,fs.statSync(path.join(source,'remotion.exe')).mtimeMs].join('|')).digest('hex').slice(0,14);
  const out=path.resolve('node_modules','.cache','ricks-nvenc-'+key);
  fs.mkdirSync(out,{recursive:true});
  for(const name of fs.readdirSync(source).filter(n=>/\.(exe|dll)$/i.test(n))){
    const src=name==='ffmpeg.exe'?exe:name==='ffprobe.exe'?probe:path.join(source,name), dst=path.join(out,name);
    if(!fs.existsSync(dst)){
      try {fs.linkSync(src,dst);} catch(e) {fs.copyFileSync(src,dst,fs.constants.COPYFILE_EXCL);}
    }
    if(fs.statSync(dst).size!==fs.statSync(src).size)throw new Error('Invalid cached binary: '+name);
  }
  return out;
}
