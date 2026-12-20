import type {ActName} from '../../engine/chars/rig';
import type {Who,Expr} from '../../engine/chars/charparts';
import type {Size} from '../../engine/camera/takes_api';
import type {V3} from '../../engine/core/clock';
import {SHOT_START} from './timeline';
type Beat={why:string;who:Who;act:ActName;face:Expr;then?:[number,ActName,Expr];size:Size;az:number;el:number;arc:number;push:number;hands?:boolean;pos?:V3;gaze?:V3|'cam'};
// Set a common lead here. Override any beat by its ID in the table below.
const who:Who='youngman';
const base:Beat[]=[
  {who,why:'Establish the question',act:'doubleTake',face:'surprised',size:'MS',az:-12,el:2,arc:7,push:1.03},
  {who,why:'Show the clue',act:'inspect',face:'worried',then:[.52,'explain','neutral'],hands:true,size:'MCU',az:14,el:5,arc:-9,push:1.04},
  {who,why:'Register the consequence',act:'recoil',face:'shock',then:[.42,'think','worried'],size:'MCU',az:-8,el:0,arc:5,push:1.02},
  {who,why:'Resolve the question',act:'eureka',face:'proud',then:[.6,'nod','happy'],hands:true,size:'MCU',az:8,el:4,arc:-7,push:1.025}
];
const overrides:Record<string,Partial<Beat>>={
  // e.g. hook: {who:'banker',act:'checkTime',face:'worried',size:'MS',hands:true},
};
export const plan:Record<string,Beat>=Object.fromEntries(
  Object.keys(SHOT_START).map((key,i)=>[key,{...base[i%base.length],...overrides[key]}])
);
