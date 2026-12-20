import {existsSync, statSync, realpathSync, writeFileSync} from 'node:fs';
import {resolve, relative, isAbsolute} from 'node:path';
import {AUDIO} from '@story/set';
import {CAPS, SHOT_START, SHOT_REAL, VOICE_END, WORDS_REAL} from '@story/timeline';
import {TAKES, PROPS} from '@story/takes';
import {GATE_WAIVERS} from '@story/solids';
import {TOTAL} from '../core/clock';
import type {Soundtrack} from '../render/Sound';

const assert=(value:unknown,reason:string)=>{if(!value)throw new Error(reason);};
const file=(name:string)=>{
  const base=realpathSync('public'), full=resolve(base,name);
  assert(name.length>0 && !isAbsolute(name) && existsSync(full),'Missing public asset '+name);
  const rel=relative(base,realpathSync(full));
  assert(!rel.startsWith('..')&&!isAbsolute(rel)&&statSync(full).isFile()&&statSync(full).size>0,'Invalid public asset '+name);
};
export function preflight(){
  const audio:Soundtrack=AUDIO;
  if(audio.voice)file(audio.voice);
  if(audio.bed)file(audio.bed);
  for(const v of [audio.gain,audio.musicGain])if(v!==undefined)assert(v>=0&&v<=1,'Volume outside 0..1');
  for(const cue of audio.sfx??[]){
    file(cue.src);
    assert(cue.at>=0&&Math.round(cue.at*30)<TOTAL && (cue.seconds??1)>0 && (cue.gain??0)>=0 && (cue.gain??1)<=1,'Bad cue '+cue.src);
  }
  assert(Number.isSafeInteger(TOTAL)&&TOTAL>0,'Duration must be positive');
  const ids=Object.keys(SHOT_START).sort((a,b)=>SHOT_START[a]-SHOT_START[b]);
  assert(ids.length>0&&SHOT_START[ids[0]]===0&&SHOT_REAL[ids[0]]===0,'The first shot must start at zero');
  let end=-1;
  for(const name of ids){
    const f=SHOT_START[name];
    assert(Number.isInteger(f)&&f>end&&Number.isFinite(SHOT_REAL[name])&&SHOT_REAL[name]<VOICE_END,'Bad beat '+name);
    end=f;
  }
  assert(TAKES.length>0&&TAKES[0].keys[0]?.at===0,'The first take must start at zero');
  let last=-1;
  for(const take of TAKES){
    assert(take.keys.length>0,'Empty take '+take.name);
    for(const k of take.keys){
      assert(k.at>last&&k.at<VOICE_END&&k.fov>0&&k.fov<175&&k.sub.length,'Check keys in '+take.name);
      for(const s of k.sub)if(s.startsWith('prop:'))assert(PROPS[s.slice(5)],'Missing prop '+s);
      last=k.at;
    }
  }
  let prev=-1;
  for(const [word,a,b] of WORDS_REAL){
    assert(!!word.trim()&&a>=prev&&a>=0&&b>a&&b<=VOICE_END+.05,'Invalid timestamp for '+word);
    prev=a;
  }
  for(const [a,b] of CAPS)assert(Number.isInteger(a)&&Number.isInteger(b)&&a>=0&&b>=a&&b<WORDS_REAL.length,'Bad caption bounds');
  for(const w of GATE_WAIVERS)assert(w.why.trim().length>0,'Missing waiver reason '+w.key);
  const info={audio,frames:TOTAL,fps:30,voiceEnd:VOICE_END};
  console.log('STORY',ids.length,'beats |',TOTAL,'frames |',audio.voice??'silent');
  return info;
}
if(process.argv[1]?.endsWith('preflight.ts')){
  const info=preflight();
  if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(info),{flag:'wx'});
}
