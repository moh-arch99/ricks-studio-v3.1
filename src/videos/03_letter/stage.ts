import {ease} from '../../engine/core/clock';
import {seq, type PersonP} from '../../engine/chars/rig';
import type {CarP,MeterP,Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import {dial,seal,poses} from './plan';
import {SHOT_START as F} from './timeline';
export {TOTAL,shotAt} from '../../engine/core/clock';
export type Stage={people:PersonP[];carts:CartP[];extra:string[];cars:CarP[];meters:MeterP[];things:Things;clock:number;nStoryCars:number};
export function stage(f:number):Stage {
  const glance=ease((f-F.letter-32)/6);
  const p:PersonP={who:'oldman',p:[.23,0,0],seed:3.7,view:'front',dir:1,
    gaze:[dial[0]+(seal[0]-dial[0])*glance,dial[1]+(seal[1]-dial[1])*glance,dial[2]+(seal[2]-dial[2])*glance],
    ...seq(f,poses,4)};
  return {people:[p],carts:[],extra:[],cars:[],meters:[],things:{},clock:10+8/60+f/108000,nStoryCars:0};
}

