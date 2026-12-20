// Build a single audio graph. Remotion encodes the picture once and the mux keeps those packets.
import path from 'node:path';
import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
export function mix(ff, picture, out, info){
  const a=info.audio, fps=info.fps, duration=info.frames/fps;
  if(!a.voice && !a.bed && !a.sfx?.length){fs.copyFileSync(picture,out,fs.constants.COPYFILE_EXCL);return;}
  const args=['-nostdin','-v','error','-n','-i',picture], lines=[], mix=[];
  let input=1;
  const add=(url,tag,gain,at=0,seconds=duration,loop=false)=>{
    if(loop)args.push('-stream_loop','-1');
    args.push('-i',path.resolve('public',url));
    const samp=Math.round(at*fps)*Math.round(48000/fps);
    const filters=['aresample=48000','aformat=sample_fmts=fltp:channel_layouts=stereo','atrim=duration='+Math.min(duration,seconds),'asetpts=PTS-STARTPTS','volume='+gain];
    if(samp)filters.push('adelay='+samp+'S:all=1');
    if(loop)filters.push('afade=t=in:d=0.2','afade=t=out:st='+Math.max(0,duration-.45)+':d=0.45');
    if(tag==='voice')filters.push('apad=whole_dur='+duration,'atrim=duration='+duration);
    lines.push('['+(input++)+':a:0]'+filters.join(',')+'['+tag+']');
  };
  if(a.voice){
    add(a.voice,'voice',a.gain??1);
    if(a.bed){lines.push('[voice]asplit=2[main][key]');mix.push('[main]');}
    else mix.push('[voice]');
  }
  if(a.bed){
    add(a.bed,'bed',a.musicGain??.16,0,duration,true);
    if(a.voice)lines.push('[bed][key]sidechaincompress=threshold=0.035:ratio=5:attack=14:release=320[low]');
    mix.push(a.voice?'[low]':'[bed]');
  }
  for(const [i,q] of (a.sfx??[]).entries()){
    add(q.src,'fx'+i,q.gain??.35,q.at,q.seconds??duration);
    mix.push('[fx'+i+']');
  }
  lines.push(mix.join('')+'amix=inputs='+mix.length+':duration=longest:normalize=0,alimiter=limit=0.91:level=0:latency=1,apad=whole_dur='+duration+',atrim=duration='+duration+'[audio]');
  const graph=path.resolve(path.dirname(picture),'sound.ffgraph');
  fs.writeFileSync(graph,lines.join(';\n'),{flag:'wx'});
  try {
    const help=spawnSync(ff,['-version'],{encoding:'utf8',windowsHide:true}).stdout??'';
    const major=Number(help.match(/ffmpeg version (?:n)?(\d+)/)?.[1]??0);
    args.push(major>=7?'-/filter_complex':'-filter_complex_script',graph,'-map','0:v:0','-map','[audio]','-c:v','copy','-c:a','aac','-b:a','192k','-ar','48000','-movflags','+faststart',out);
    const r=spawnSync(ff,args,{stdio:'inherit',windowsHide:true});
    if(r.status!==0)throw new Error('Audio mix failed. Silent picture kept at '+picture);
  }finally{fs.unlinkSync(graph);}
}
