import type {Tod} from '../../engine/look/look';
export const TOD:[number,Tod][]=[[0,'workshop']];
export const INTERIOR={shots:['bench','letter','startle'],centre:[0,0] as [number,number],
  pool:[-.1,.5,.4] as [number,number,number],lamp:[-.8,2.65,1.2] as [number,number,number],
  lampPt:[-.8,2.5,1.2] as [number,number,number],cool:[1.6,2,-.5] as [number,number,number],
  warm:[-.8,2.5,1.2] as [number,number,number]};
export const MOOD=(_f:number)=>0;
