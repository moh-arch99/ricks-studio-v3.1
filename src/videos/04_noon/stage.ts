import {shotAt,ease} from '../../engine/core/clock';
import {seq,type PersonP} from '../../engine/chars/rig';
import type {Stage} from '../02_clock/stage';
import {SHOT_START as F} from './timeline';
export type {Stage};
export {TOTAL,shotAt} from '../../engine/core/clock';
export const pull=(f:number)=>ease((f-F.hand-5)/14);
export function stage(f:number):Stage{
 const {name,lf}=shotAt(f), end=name==='crowd', tug=name==='hand';
 const away=1-ease((f-16)/27)+ease((f-F.gear)/29)-ease((f-F.crowd)/28);
 const people:PersonP[]=[{who:'mechanic',p:[-.93-.382*away,0,7.32],dir:1,seed:4,view:'front',gaze:end?'cam':tug?[-.54,.71,7.3]:[0,2.03,7.03],
 ...seq(lf,end?[[0,'proud','smug'],[9,'celebrate','happy']]:[[0,'idle','tired'],[21,'doubleTake','surprised'],[45,'listen','smug'],[71,'explain','proud']]),...(away>.005&&away<.995?{act:'walk' as const,pace:1.25,from:undefined}:{}),lever:tug?pull(f):undefined}];
 for(const [j,who] of (['youngwoman','banker','kid','baker'] as const).entries()){
 const x=[1.24,2.09,1.7,-2.17,-2.55,2.64][j],z=[7.07,6.84,7.75,6.94,7.45,7.35][j];
 people.push({who,p:[x,0,z],seed:j+1,dir:x>0?-1:1,view:'front',gaze:end&&lf>16?'cam':[0,2,7],
 ...seq(lf,end?[[0,'lookSide','surprised'],[5+j*3,j%2?'cheer':'celebrate',j===1?'shock':'happy'],[49+j*3,'bounce','happy']]:[[0,j%2?'cross':'idle','tired']])});
 }
 return {people,cars:[],meters:[],carts:[],extra:[],things:{},clock:12,nStoryCars:0};
}
