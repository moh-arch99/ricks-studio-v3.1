import {shotAt, ease} from '../../engine/core/clock';
import {seq, type PersonP} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
export {TOTAL,shotAt} from '../../engine/core/clock';
export type Stage={people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number};
export function stage(f:number):Stage {
  const {name,lf,t}=shotAt(f);
  const happy=name==='payoff';
  const pose:PersonP={who:'mechanic',p:[9.58,0,7.24],seed:4,view:'front',dir:1,
    gaze:happy?'cam':[10.6,3.42,7.75],
    ...seq(lf,happy? [[0,'proud','smug'],[12,'celebrate','happy']]:
        name==='watch'? [[0,'recoil','surprised'],[11,'think','worried'],[38,'eureka','proud']]:
        [[0,'shieldEyes','worried']])};
  const clock = name==='hook'?12-.28*ease(t):name==='watch'?11.72:
      name==='rewind'?11.72-1.33*ease(t):10.39;
  return {people:[pose],carts:[],extra:[],cars:[],meters:[],things:{},clock,nStoryCars:0};
}
