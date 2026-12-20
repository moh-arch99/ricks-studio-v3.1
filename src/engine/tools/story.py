"""Create a project or update the audio and timeline as a pair."""
from pathlib import Path
import argparse, json, shutil, tempfile, hashlib, os
from timeline import align, draft, beats, voice
ROOT=Path(__file__).resolve().parents[3]
def main():
    p=argparse.ArgumentParser()
    p.add_argument('mode',choices=['new','draft','align','voice'])
    p.add_argument('id');p.add_argument('--script');p.add_argument('--wav');p.add_argument('--words')
    p.add_argument('--device',choices=['cpu','auto','cuda'],default='auto')
    p.add_argument('--models',default=str(Path.home()/'.cache/kokoro'))
    p.add_argument('--speaker',default='am_michael');p.add_argument('--speed',type=float,default=1.09)
    a=p.parse_args()
    import re
    if not re.fullmatch(r'[A-Za-z0-9][A-Za-z0-9_-]*',a.id):p.error('Use a short ASCII video ID')
    story=ROOT/'src/videos'/a.id; media=ROOT/'public'/a.id
    if story.is_symlink() or media.is_symlink():p.error('Use a regular project folder')
    script=story/'script.txt'
    if a.mode=='new':
        if story.exists() or media.exists(): p.error('Project exists. Choose a fresh ID.')
        if a.script: beats(a.script)
        shutil.copytree(ROOT/'src/videos/_template',story)
        if not a.script:
            print('Created a silent starter. Fill '+str(script)+' and then run Draft or Voice.')
            return
        shutil.copyfile(a.script,script)
    if not (story/'voice.ts').is_file(): p.error('Select a project created using New or the clock example')
    if a.mode!='new' and a.script:p.error('Edit the project script.txt for existing stories')
    if a.mode=='align' and not(a.wav and a.words):p.error('Supply --wav and --words')
    with tempfile.TemporaryDirectory(dir=story,prefix='.timing-') as td:
        tmp=Path(td); timeline=tmp/'timeline.ts'; audio=tmp/'voice.wav'
        if a.mode=='voice':
            voice(script,audio,timeline,a.models,a.speaker,a.speed,a.device)
        elif a.mode=='align':
            align(script,a.words,a.wav,timeline)
            shutil.copyfile(a.wav,audio)
        else: draft(script,timeline)
        url=None
        if audio.exists():
            media.mkdir(exist_ok=True,parents=True)
            name='voice-'+hashlib.sha256(audio.read_bytes()).hexdigest()[:12]+'.wav'
            dest=media/name
            if dest.exists() and dest.read_bytes()!=audio.read_bytes(): raise ValueError('Audio filename collision')
            if not dest.exists(): os.replace(audio,dest)
            url=a.id+'/'+name
        (tmp/'voice.ts').write_text('export const voiceFile:string|null = '+json.dumps(url)+';\n',encoding='utf8')
        old=(story/'voice.ts').read_bytes()
        os.replace(tmp/'voice.ts',story/'voice.ts')
        try: os.replace(timeline,story/'timeline.ts')
        except Exception:
            (story/'voice.ts').write_bytes(old)
            raise
    print('Updated',a.id,'| voice:',url or 'off')
if __name__=='__main__':main()
