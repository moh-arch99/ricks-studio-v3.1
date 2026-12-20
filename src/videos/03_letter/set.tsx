import React from 'react';
import type {Stage} from './stage';
import type {Tod} from '../../engine/look/look';
import type {V3} from '../../engine/core/clock';
import type {Soundtrack} from '../../engine/render/Sound';
import {SHOT_START as F} from './timeline';
import {dial,seal} from './plan';
import {voiceFile} from './voice';
export const AUDIO:Soundtrack={voice:voiceFile,bed:null,sfx:[]};
export const useSetData=()=>null;

const brass='#d99c47', ink='#202632', oak='#74432d', paper='#ffebc3';
const Box=({p,s,c}:{p:V3;s:V3;c:string})=><mesh position={p} castShadow receiveShadow>
  <boxGeometry args={s}/><meshStandardMaterial color={c}/></mesh>;
function Disk({p,r,h,c}:{p:V3;r:number;h:number;c:string}) {
  return <mesh position={p} rotation={[Math.PI/2,0,0]} castShadow receiveShadow>
    <cylinderGeometry args={[r,r,h,48]}/><meshStandardMaterial color={c}/></mesh>;
}
function Clock({f}:{f:number}){
  return <group position={dial}>
    <Box p={[0,-.218,0]} s={[.42,.044,.18]} c={oak}/>
    <Box p={[0,-.185,0]} s={[.36,.03,.14]} c={brass}/>
    <Disk p={[0,0,0]} r={.2} h={.108} c={oak}/>
    <Disk p={[0,0,.055]} r={.186} h={.018} c={brass}/>
    <Disk p={[0,0,.065]} r={.164} h={.005} c={paper}/>
    {Array.from({length:12},(_,i)=><group key={i} rotation={[0,0,i*Math.PI/6]}>
      <Box p={[0,.141,.069]} s={[.009,i%3?.018:.03,.003]} c={ink}/>
    </group>)}
    {[[10/12,.087,.013],[8/60,.117,.009],[Math.floor(f/30)/60,.136,.005]].map(([turn,len,w],i)=>
      <group key={i} rotation={[0,0,-2*Math.PI*turn]}>
        <Box p={[0,len/2,.072+.004*i]} s={[w,len,.003]} c={i===2?'#b54832':ink}/>
      </group>)}
    <Disk p={[0,0,.082]} r={.013} h={.007} c={brass}/>
  </group>;
}

function Envelope({f}:{f:number}){
  if (f<F.letter) return null;
  const remaining=Math.max(0,1-(f-F.letter)/33);
  return <group position={[seal[0]+.98*remaining**2,.507,seal[2]]} rotation={[0,-.1+.25*remaining**2,0]}>
    <Box p={[0,0,0]} s={[.3,.012,.18]} c={paper}/>
    {[-1,1].map(side=><React.Fragment key={side}>
      <group position={[.075*side,.0065,-.034]} rotation={[0,side*.641,0]}>
        <Box p={[0,0,0]} s={[.186,.0015,.003]} c={'#8a5633'}/>
      </group>
      <group position={[.094*side,.0065,.053]} rotation={[0,-side*.58,0]}>
        <Box p={[0,0,0]} s={[.133,.0015,.002]} c={'#bb8c60'}/>
      </group>
    </React.Fragment>)}
    <group position={[0,.009,.016]} rotation={[-Math.PI/2,0,0]}>
      <Disk p={[0,0,0]} r={.031} h={.007} c={'#961926'}/>
      <Disk p={[0,0,.004]} r={.025} h={.004} c={'#d62e33'}/>
      <group rotation={[0,0,Math.PI/4]}><Box p={[0,0,.007]} s={[.018,.018,.003]} c={'#871522'}/></group>
    </group>
  </group>;
}
export const SetBefore=({f}:{d:null;f:number;st:Stage;tod:Tod;cam:unknown;vel:unknown})=><>
  <Box p={[0,-.05,1]} s={[12,.1,8]} c={'#4a3028'}/>
  <Box p={[0,2.5,-1.3]} s={[12,5,.1]} c={'#244246'}/>
  {[-1.6,-.8,0,.8,1.6].map(x=><group key={x} position={[x,0,-1.22]}>
     <Box p={[.4,1.5,0]} s={[.024,3,.024]} c={'#2d5151'}/>
     <Box p={[0,.85,0]} s={[.74,.022,.021]} c={'#2d5151'}/>
  </group>)}
  <Box p={[0,.25,.56]} s={[3.6,.5,.68]} c={oak}/>
  <Box p={[0,.44,.901]} s={[3.6,.008,.003]} c={brass}/>
  <Box p={[.38,.501,.56]} s={[1.16,.002,.54]} c={'#225758'}/>
  <Clock f={f}/><Envelope f={f}/>
</>;
export const SetAfter:React.FC<Parameters<typeof SetBefore>[0]>=()=>null;
