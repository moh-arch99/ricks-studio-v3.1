import {K,type Take,type Props,type Kick,type Whip,type Flash} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
export const PROPS:Props={dial:[[10.6,3.42,7.90],[.53,.57,.08]]};
export const TAKES:Take[]=[
  {name:'hook',why:'Let the reverse motion read immediately.',keys:[K(R.hook,'prop:dial','MCU',-11,4,39,{arc:9,push:1.05})]},
  {name:'watch',why:'Read the glance, then the raised finger.',keys:[K(R.watch,'mechanic','MS',12,1,38,{arc:-8,push:1.025})]},
  {name:'rewind',why:'Return to the dial and accelerate the reversal.',keys:[K(R.rewind,'prop:dial','CU',8,-3,34,{arc:-9,push:1.02})]},
  {name:'payoff',why:'Hold the gesture through the bell.',keys:[K(R.payoff,'arms:mechanic','MCU',-14,4,37,{arc:9,push:1.045})]}
];
export const KICKS:Kick[]=[{t:R.payoff+.16,a:.004,z:.01}];
export const WHIPS:Whip[]=[];
export const FLASHES:Flash[]=[];
