import type {ActName} from '../../engine/chars/rig';
import type {Expr} from '../../engine/chars/charparts';
import type {V3} from '../../engine/core/clock';
import {SHOT_START as F} from './timeline';

// The clockmaker is watching the dial until his eyes catch the seal.
export const dial:V3 = [-.39,.74,.39];
export const seal:V3 = [.09,.53,.56];
export const poses:[number,ActName,Expr][]=[
  [0,'inspect','neutral'],[22,'listen','closed'],[57,'listen','neutral'],
  [F.letter+40,'lookSide','neutral'],
  [F.startle,'lookSide','surprised'],[F.startle+8,'recoil','shock'],
  [F.startle+32,'doubleTake','surprised'],[F.startle+53,'think','worried']
];
