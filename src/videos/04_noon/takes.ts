import {K,type Take,type Props,type Kick,type Whip,type Flash} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
export const PROPS:Props={dial:[[0,2.03,7.16],[.645,.74,.055]],knob:[[-.6,.77,7.32],[.37,.35,.15]],gears:[[.025,.94,7.12],[.38,.40,.06]]};
export const TAKES:Take[]=[
 {name:'hook',keys:[K(0,'prop:dial','CU',3,2,40,{arc:-4,push:1.016}),K(.99,'mechanic','MCU',-5,2,40,{move:'arc',lead:.38,dur:.82,arc:7,push:1.04})]},
 {name:'hand',keys:[K(R.hand,['mechanic','prop:knob'],'CU',-4,6,40,{arc:5,push:1.009})]},
 {name:'gear',keys:[K(R.gear,'prop:gears','CU',8,4,35,{arc:-16,push:1.045,roll:-4,roll1:3})]},
 {name:'dial',keys:[K(R.dial,'prop:dial','CU',0,0,42,{arc:1,push:1.015})]},
 {name:'crowd',keys:[K(R.crowd,['mechanic','prop:dial','youngwoman','banker','baker'],'FS',-2,5,62,{arc:7,push:1.018}),K(R.crowd+1.1,['mechanic','prop:dial','youngwoman','banker','baker'],'FS',-17,18,61,{move:'arc',lead:.75,dur:1.52,arc:-7,push:1.025})]}
];
export const KICKS:Kick[]=[{t:R.hand+.61,a:.009,z:.019}];
export const FLASHES:Flash[]=[];
export const WHIPS:Whip[]=[];
