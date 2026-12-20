import React from 'react';
import {Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig, getInputProps} from 'remotion';
import {WORDS_REAL} from '@story/timeline';

export type Cue = {src:string; at:number; gain?:number; seconds?:number};
export type Soundtrack = {
  voice:string|null; bed:string|null; sfx?:Cue[]; gain?:number; musicGain?:number;
};
export const Sound:React.FC<{track:Soundtrack}> = ({track}) => {
  const f = useCurrentFrame(), {fps,durationInFrames: total} = useVideoConfig();
  const x = getInputProps() as {voice?:boolean; music?:boolean; sfx?:boolean};
  const speech = Boolean(track.voice && x.voice !== false);
  const time = f/fps;
  const edge = Math.max(0,Math.min(1,f/(.2*fps),(total-f-1)/(.45*fps)));
  // Soft duck before the first syllable and release after the last one.
  let duck = 0;
  if (speech) for (const [,a,b] of WORDS_REAL) {
    if (a > time + .12) break;
    if (b + .35 >= time) duck = Math.max(duck,Math.min(1,1+(time-a)/.12,1+(b-time)/.35));
  }
  return <>
    {speech && track.voice && <Audio src={staticFile(track.voice)} volume={track.gain ?? 1}/>}
    {track.bed && x.music !== false && <Audio loop src={staticFile(track.bed)} volume={(track.musicGain ?? .16)*edge*(1-.65*duck)}/>}
    {x.sfx !== false && track.sfx?.map((q,i)=>{
      const from = Math.round(q.at*fps);
      const len = Math.min(total-from, Math.max(1,Math.round((q.seconds ?? total/fps)*fps)));
      if (from < 0 || len <= 0) return null;
      return <Sequence key={i} from={from} durationInFrames={len} layout="none">
        <Audio src={staticFile(q.src)} volume={q.gain ?? .35}/>
      </Sequence>;
    })}
  </>;
};
