"""Make a 30 fps voice clock. Read UTF-8 script with [beat] markers, including Arabic.
Use real word stamps if supplied. For local TTS measure each beat, then estimate within it.
"""
import argparse, difflib, json, math, os, re, sys, unicodedata, wave
from pathlib import Path

def norm(w):
    return ''.join(c for c in unicodedata.normalize('NFKC', w).lower() if c.isalnum())

def beats(src):
    s = Path(src).read_text(encoding='utf-8-sig').strip()
    parts = re.split(r'\[([A-Za-z][A-Za-z_0-9]*)\]', s)
    if parts[0].strip() or len(parts)<3:
        raise ValueError('Start with [hook] then narration. Use bracketed ASCII shot IDs.')
    seen = set()
    out = []
    for key,line in zip(parts[1::2], parts[2::2]):
        ws = line.split()
        if key in seen or not ws or '[' in line or ']' in line or not any(map(norm,ws)):
            raise ValueError(f'Empty, duplicate or malformed beat [{key}]')
        seen.add(key)
        out.append((key,ws))
    return out

def read_words(src):
    doc=json.loads(Path(src).read_text(encoding='utf-8-sig'))
    if isinstance(doc,dict):
        if 'word_segments' in doc: doc=doc['word_segments']
        elif 'words' in doc: doc=doc['words']
        elif 'segments' in doc: doc=[w for s in doc['segments'] for w in s.get('words',[])]
        else: raise ValueError('Expected word_segments, words or segments[].words')
    words=[]
    for i,item in enumerate(doc):
        if isinstance(item,dict):
            w,a,b=(item.get('w',item.get('word')),item.get('s',item.get('start')),item.get('e',item.get('end')))
        else: w,a,b=item
        if not isinstance(w,str) or not w.strip() or a is None or b is None:
            raise ValueError(f'Missing word or timing at index {i}. Fix the alignment first.')
        a,b=float(a),float(b)
        if not (0<=a<b and math.isfinite(b)) or (words and a<words[-1][1]):
            raise ValueError(f'Invalid or unsorted timings at index {i}')
        words.append([w.strip(),a,b])
    if not words: raise ValueError('Word list is empty')
    return words

def real_clock(groups, words, seconds):
    if max(w[2] for w in words)>seconds+.05: raise ValueError('Word timing exceeds narration duration')
    source=[]; starts={}
    for key,ws in groups:
        starts[key]=len(source)
        source.extend(filter(None,map(norm,ws)))
    actual=[(i,norm(w[0])) for i,w in enumerate(words) if norm(w[0])]
    seq=difflib.SequenceMatcher(None,source,[w for _,w in actual],autojunk=False)
    matches={b.a+j:actual[b.b+j][0] for b in seq.get_matching_blocks() for j in range(b.size)}
    if seq.ratio()<.80: raise ValueError('The script and alignment differ. Check the transcript and recording.')
    result={}
    for key,i in starts.items():
        if i not in matches:
            raise ValueError(f'No exact match for first word in [{key}]. Correct the text or move the marker.')
        result[key]=words[matches[i]][1] if result else 0.
    return result

def units(w):
    t=norm(w)
    count=len(re.findall('[aeiouy]+',t)) if t.isascii() else math.ceil(len(t)/3)
    return max(1,count) + (.75 if re.search('[.?!؟]$',w) else .35 if re.search('[,،:;]$',w) else 0)

def distribute(ws, start, length):
    weights=[units(w) for w in ws]; total=sum(weights); elapsed=0
    for w,u in zip(ws,weights):
        yield [w,round(start+length*elapsed/total,6),round(start+length*(elapsed+u)/total,6)]
        elapsed+=u

def write_clock(dst, words, starts, dur, mode):
    if not math.isfinite(dur) or dur<=0: raise ValueError('Invalid duration')
    total=math.ceil(dur*30)
    frames={k:math.floor(s*30+.5) for k,s in starts.items()}
    bounds=[*frames.values(),total]
    if bounds[0]!=0 or any(a>=b for a,b in zip(bounds,bounds[1:])):
        raise ValueError('Two beats collide on the same frame or extend beyond the voice')
    cuts=list(starts.values())[1:]; captions=[]
    a=0
    for i,(w,s,e) in enumerate(words):
        if i==len(words)-1 or i-a>=2 or re.search(r'[,.!?،؟؛:;]$',w) or words[i+1][1]-e>.25 or any(s<c<=words[i+1][1] for c in cuts):
            captions.append([a,i]); a=i+1
    def js(o): return json.dumps(o,ensure_ascii=False,allow_nan=False,separators=(',',':'))
    code=f"""// Generated timeline. {mode}
export const TIMING = {js(mode)};
export const FPS = 30;
export const OLD_TOTAL = {total};
export const WORDS: [string,number,number][] = {js(words)};
export const CAPS: [number,number][] = {js(captions)};
export const SHOT_START: Record<string,number> = {js(frames)};
export const SHOT_REAL: Record<string,number> = {js(starts)};
export const WORDS_REAL = WORDS;
export const VOICE_END = {dur!r};
export const END_REAL = VOICE_END;
export const WARP: [number,number][] = [[0,0],[VOICE_END,VOICE_END]];
export const warp = (t:number) => t;
"""
    dest=Path(dst)
    dest.write_text(code,encoding='utf-8',newline='\n')
    print(f'{mode} | {len(starts)} beats | {len(words)} words | {total} frames | {dur:.3f}s')

def align(script, data, audio, dst):
    with wave.open(str(audio),'rb') as wav: dur=wav.getnframes()/wav.getframerate()
    words=read_words(data)
    write_clock(dst,words,real_clock(beats(script),words,dur),dur,'aligned words')

def draft(script, dst, speed=5.6):
    if not math.isfinite(speed) or speed<=0: raise ValueError('Speed must be positive')
    start=0.; times={}; words=[]
    for k,ws in beats(script):
        times[k]=start
        length=max(.6,sum(map(units,ws))/speed)
        words.extend(distribute(ws,start,length))
        start=round(start+length+.12,6)
    write_clock(dst,words,times,start,'estimated silent draft')

def voice(script,dest,dst,models,speaker,speed,device):
    import numpy as np
    if device!='cpu' and os.name=='nt' and os.environ.get('RICKS_LOCAL_ORT')=='1':
        from cached_ort import recover
        if recover(): print('Loaded verified local ONNX CUDA runtime', flush=True)
    import onnxruntime as ort
    from kokoro_onnx import Kokoro
    if not .5<=speed<=2: raise ValueError('Use a voice speed from 0.5 to 2')
    groups=beats(script)
    if any(re.search(r'[\u0600-\u06ff]', ' '.join(ws)) for _,ws in groups):
        raise ValueError('For Arabic import your recording and word timings with Align. This local preset is English.')
    model=Path(models)/'kokoro-v1.0.onnx'; voices=Path(models)/'voices-v1.0.bin'
    if not model.is_file() or not voices.is_file(): raise FileNotFoundError(f'Kokoro model files missing under {models}')
    cuda='CUDAExecutionProvider'
    gpu=(device!='cpu' and cuda in ort.get_available_providers())
    if device=='cuda' and not gpu: raise RuntimeError('CUDA execution provider is unavailable. Select the GPU Python installation.')
    if gpu and hasattr(ort,'preload_dlls'): ort.preload_dlls()
    opts=ort.SessionOptions()
    opts.log_severity_level=3
    session=ort.InferenceSession(str(model),sess_options=opts,providers=[(cuda,{'arena_extend_strategy':'kSameAsRequested','gpu_mem_limit':3*1024**3}),'CPUExecutionProvider'] if gpu else ['CPUExecutionProvider'])
    if device=='cuda' and session.get_providers()[0]!=cuda: raise RuntimeError('The CUDA session failed to initialize')
    print('Kokoro provider:',session.get_providers()[0],flush=True)
    engine=Kokoro.from_session(session,str(voices))
    if speaker not in engine.get_voices(): raise ValueError('Unknown voice '+speaker)
    pcm=[]; words=[]; starts={}; offset=0; rate=None
    for k,ws in groups:
        chunk,sr=engine.create(' '.join(ws),voice=speaker,speed=speed,lang='en-us')
        chunk=np.asarray(chunk,dtype=np.float32).reshape(-1)
        if (rate and rate!=sr) or len(chunk)<sr*.05 or not np.isfinite(chunk).all() or np.max(np.abs(chunk))<.002:
            raise ValueError('Invalid audio at '+k)
        rate=sr
        fade=min(int(.008*sr),len(chunk)//2)
        x=chunk.copy(); x[:fade]*=np.linspace(0,1,fade); x[-fade:]*=np.linspace(1,0,fade)
        starts[k]=offset/sr
        words.extend(distribute(ws, offset/sr, len(x)/sr))
        pause=np.zeros(round(.14*sr),np.float32)
        pcm.extend([x,pause]); offset+=len(x)+len(pause)
        print(k,round(len(x)/sr,3),'s',flush=True)
    raw=np.concatenate(pcm)
    samples=np.rint(raw*(.84/max(.001,np.max(np.abs(raw))))*32767).astype('<i2')
    Path(dest).parent.mkdir(parents=True,exist_ok=True)
    with wave.open(str(dest),'wb') as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(rate); f.writeframes(samples.tobytes())
    write_clock(dst,words,starts,len(samples)/rate,'measured beats, estimated words')

if __name__=='__main__':
    if len(sys.argv)==5 and sys.argv[1]!='--voice':
        align(*sys.argv[1:])
    else:
        p=argparse.ArgumentParser()
        p.add_argument('--voice',action='store_true',required=True)
        p.add_argument('script'); p.add_argument('wav'); p.add_argument('timeline')
        p.add_argument('--models',default=str(Path.home()/'.cache'/'kokoro'))
        p.add_argument('--speaker',default='af_heart')
        p.add_argument('--speed',type=float,default=1.08)
        p.add_argument('--device',choices=['auto','cuda','cpu'],default='auto')
        a=p.parse_args()
        voice(a.script,a.wav,a.timeline,a.models,a.speaker,a.speed,a.device)
