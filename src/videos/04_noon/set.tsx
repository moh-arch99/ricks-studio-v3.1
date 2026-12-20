import React from 'react';
import * as THREE from 'three';
import {Town,StreetClock} from '../../engine/kits/downtown/town';
import {Set as Shop, useMats} from '../../engine/kits/grocery/store';
import {ease,type V3} from '../../engine/core/clock';
import type {Tod} from '../../engine/look/look';
import {charPts} from '../../engine/camera/camera';
import {SHOT_START as F,SHOT_REAL as R} from './timeline';
import {pull,type Stage} from './stage';
import {voiceFile} from './voice';
export const AUDIO={voice:voiceFile,bed:null,sfx:[
 ...[.03,.58,1.13,1.68,2.23].map(at=>({src:'02_clock/tick.wav',at,gain:.23})),
 {src:'02_clock/tick.wav',at:R.hand+.61,gain:.67},
 {src:'02_clock/ratchet.wav',at:R.gear,gain:.23},
 {src:'02_clock/bell.wav',at:R.crowd,gain:.36}]};
const dark='#14122b',teal='#104456',gold='#ed9e38',bright='#ffdc75',red='#e22e2a';
const box=new THREE.BoxGeometry(),disc=new THREE.CylinderGeometry(1,1,1,64),ball=new THREE.SphereGeometry(1,24,16);
const mats=new Map<string,THREE.Material>();
function mat(c:string){
 if(!mats.has(c))mats.set(c,new THREE.MeshStandardMaterial({color:c,roughness:.56,metalness:.06,emissive:c,emissiveIntensity:c===bright?.32:.065}));
 return mats.get(c)!;
}
const B=({p,s,c,a=0}:{p:V3;s:V3;c:string;a?:number})=><mesh position={p} scale={s} rotation={[0,0,a]} geometry={box} material={mat(c)} castShadow receiveShadow/>;
const D=({r,z,c,d=.04}:{r:number;z:number;c:string;d?:number})=><mesh geometry={disc} material={mat(c)} position={[0,0,z]} scale={[r,d,r]} rotation={[Math.PI/2,0,0]} castShadow receiveShadow/>;
const Orb=({p,r,c}:{p:V3;r:number;c:string})=><mesh geometry={ball} material={mat(c)} position={p} scale={r} castShadow/>;
const rep=(n:number,fn:(a:number,i:number)=>React.ReactNode)=>Array.from({length:n},(_,i)=><React.Fragment key={i}>{fn(i*2*Math.PI/n,i)}</React.Fragment>);
const Dial=React.memo(function Dial(){
 const tex=React.useMemo(()=>{
 const canvas=document.createElement('canvas');canvas.width=canvas.height=1024;
 const g=canvas.getContext('2d')!;g.translate(512,512);
 const grad=g.createRadialGradient(-100,-160,22,0,0,510);grad.addColorStop(0,'#fffceb');grad.addColorStop(.8,'#fff2c7');grad.addColorStop(1,'#d99852');g.fillStyle=grad;g.fillRect(-512,-512,1024,1024);
 for(const radius of [492,478,430,293,283,92]){g.beginPath();g.arc(0,0,radius,0,7);g.lineWidth=radius===430?5:3;g.strokeStyle='#89532c';g.stroke()}
 for(let j=0;j<60;j++){g.save();g.rotate(j*Math.PI/30);g.fillStyle=dark;g.fillRect(j%5?-3:-7,-476,j%5?6:14,j%5?24:46);g.restore()}
 g.textAlign='center';g.textBaseline='middle';g.font='bold 112px Georgia,serif';
 for(let j=1;j<=12;j++){g.fillStyle=dark;g.fillText(String(j),Math.sin(j*Math.PI/6)*364,-Math.cos(j*Math.PI/6)*364+5)}
 g.fillStyle='#835326';g.font='bold 33px Georgia,serif';g.fillText('✦   MERIDIAN   ✦',0,174);
 const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=8;return map;
 },[]);
 return <mesh position={[0,0,.16]}><circleGeometry args={[.603,96]}/><meshBasicMaterial map={tex}/></mesh>
});
function Gear({x,y,r,n,a,c}:{x:number;y:number;r:number;n:number;a:number;c:string}){
 return <group position={[x,y,.158]} rotation={[0,0,a]}>
 {rep(n,t=><group rotation={[0,0,t]}><B p={[0,r-.008,0]} s={[.034,.053,.044]} c={c}/></group>)}
 <D r={r-.018} z={0} c={c}/><D r={r-.038} z={.011} c={dark} d={.023}/>
 {rep(6,t=><group rotation={[0,0,t]}><B p={[0,r*.48,.025]} s={[.022,r*.71,.022]} c={c}/></group>)}
 <D r={.048} z={.038} c={gold}/><D r={.025} z={.061} c={dark} d={.02}/><D r={.014} z={.077} c={bright} d={.014}/>
 </group>
}
function Tower({f,cam,st}:{f:number;cam:THREE.Vector3;st:Stage}){
 const sweep=ease((f-F.gear)/(F.dial-F.gear)),t=ease((f-F.dial)/(F.crowd-F.dial-3));
 const rot=(sweep+.5*t)*Math.PI*2, a=.86+pull(f)*1.32;
 const grip=f>=F.hand&&f<F.gear?charPts(st.people[0],f,cam,null).handR:new THREE.Vector3(-.405-.146*Math.sin(a),.765+.146*Math.cos(a),7.3);
 const pivot=new THREE.Vector3(-.41,.765,7.13),diff=grip.clone().sub(pivot),centre=pivot.clone().lerp(grip,.5);
 const quat=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),diff.clone().normalize());
 return <>
 <group position={[0,0,7]}>
  <B p={[0,.89,-.12]} s={[.92,1.78,.4]} c={teal}/>
  {[0,.10,.22,1.44,1.52].map((y,i)=><B key={i} p={[0,y+.04,-.11]} s={[i===0?1.28:1.1,.085,.53]} c={i%2?gold:dark}/>)}
  <B p={[0,.862,.076]} s={[.8,1.04,.055]} c={gold}/>
  <B p={[0,.862,.101]} s={[.735,.975,.029]} c={dark}/>
  {[-1,1].map(x=><group key={x}><B p={[x*.448,.85,.094]} s={[.068,1.1,.082]} c={gold}/><B p={[x*.448,.85,.14]} s={[.026,1.07,.013]} c={bright}/>
  {rep(7,(_,i)=><Orb p={[x*.319,.43+i*.14,.139]} c={gold} r={.018}/>)}</group>)}
  <Gear x={-.097} y={1.075} r={.18} n={18} a={rot} c={bright}/>
  <Gear x={.132} y={.851} r={.14} n={14} a={-rot*18/14+.15} c={'#eb8039'}/>
  <Gear x={-.105} y={.664} r={.16} n={16} a={rot*18/16+.14} c={gold}/>
  <group position={[0,2.03,0]}>
   <D r={.758} z={-.07} d={.34} c={dark}/><D r={.72} z={.091} c={gold}/><D r={.686} z={.113} c={teal}/><D r={.628} z={.134} c={bright}/>
   {rep(36,b=><Orb p={[.658*Math.cos(b),.658*Math.sin(b),.139]} r={.011} c={bright}/>)}
   <Dial/>
   {[.087266*t,Math.PI/3*t].map((v,j)=><group key={j} rotation={[0,0,v]} position={[0,0,.19+j*.025]}>
   <B p={[0,j?.188:.106,0]} s={[j?.032:.057,j?.57:.39,.018]} c={j?red:dark}/><B p={[0,j?.476:.309,0]} s={[.066,.066,.021]} c={j?red:dark} a={Math.PI/4}/></group>)}
   <D r={.075} z={.23} c={dark}/><D r={.049} z={.257} c={gold}/><Orb p={[0,.79,0]} r={.106} c={gold}/>
  </group>
 </group>
 <mesh position={centre} quaternion={quat} material={mat(gold)}><cylinderGeometry args={[.031,.031,diff.length(),12]}/></mesh>
 <Orb p={[grip.x-.017,grip.y,grip.z+.032]} c={red} r={.071}/>
 </>;
}
export const useSetData=useMats;
type P={d:ReturnType<typeof useMats>;f:number;st:Stage;tod:Tod;cam:THREE.Vector3;vel:unknown};
export const SetBefore=({d,f,st,tod,cam}:P)=><>
 <Shop m={d} f={f}/><Town tod={tod}/><StreetClock hours={12}/><Tower f={f} st={st} cam={cam}/>
 {[-1,1].map(s=><group key={s} position={[s*3,0,6.45]}><B p={[0,1.36,0]} s={[.072,2.72,.072]} c={teal}/><Orb p={[0,2.75,0]} r={.1} c={gold}/></group>)}
 {rep(27,(_,i)=><group position={[(i-13)*.26,2.62+.003*(i-13)**2,5.68]} rotation={[0,0,.03*(i-13)]}><B p={[0,0,0]} s={[.268,.017,.018]} c={dark}/><group rotation={[Math.sin(f*.13+i)*.19,0,0]}><mesh position={[0,-.134,0]} rotation={[0,0,Math.PI]}><coneGeometry args={[.147,.272,4]}/><meshStandardMaterial color={[red,bright,'#12a89d'][i%3]}/></mesh></group></group>)}
</>;
export const SetAfter:React.FC<P>=()=>null;
