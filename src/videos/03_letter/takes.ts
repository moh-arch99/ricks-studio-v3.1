import {K,type Take,type Props,type Kick,type Whip,type Flash} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
import {dial,seal} from './plan';
export const PROPS:Props={dial:[dial,[.205,.22,.07]],letter:[seal,[.175,.022,.12]]};
export const TAKES:Take[]=[
  {name:'bench',why:'Hold the clock and the listening clockmaker in the same frame.',keys:[
    K(R.bench,['oldman','prop:dial'],'MS',6,7,39,{arc:-4,push:1.02})]},
  {name:'letter',why:'Look down at the envelope sliding in from the right. Hold on the red wax.',keys:[
    K(R.letter,'prop:letter','MCU',1,76,38,{arc:0,push:1.025,settle:[0,0]})]},
  {name:'startle',why:'Let his eyes widen before the flinch. Stay close as he studies the seal.',keys:[
    K(R.startle,'oldman','MCU',-7,3,38,{arc:3,push:1.035})]}
];
export const KICKS:Kick[]=[];
export const WHIPS:Whip[]=[];
export const FLASHES:Flash[]=[];
