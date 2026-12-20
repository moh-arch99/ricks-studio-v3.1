import React from 'react';
import type {Stage} from './stage';
import type {Tod} from '../../engine/look/look';
import type {Soundtrack} from '../../engine/render/Sound';
import {Town, StreetClock} from '../../engine/kits/downtown/town';
import {Set as Shop, useMats} from '../../engine/kits/grocery/store';
import {SHOT_REAL as R} from './timeline';
import {voiceFile} from './voice';
export const AUDIO:Soundtrack={voice:voiceFile, bed:null, sfx:[
  ...[.05,.56,1.07,1.58].map(at=>({at,src:'02_clock/tick.wav',gain:.26})),
  {at:R.rewind+.03,src:'02_clock/ratchet.wav',gain:.21},
  {at:R.payoff+.15,src:'02_clock/bell.wav',gain:.27}
]};
export const useSetData=useMats;
export const SetBefore=({d,f,st,tod}:{d:ReturnType<typeof useMats>;f:number;st:Stage;tod:Tod;cam:unknown;vel:unknown})=><>
  <Shop m={d} f={f}/><Town tod={tod}/><StreetClock hours={st.clock}/>
</>;
export const SetAfter:React.FC<Parameters<typeof SetBefore>[0]>=()=>null;
