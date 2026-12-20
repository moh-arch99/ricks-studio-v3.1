// TEMPLATE solids for the checkers + gate waivers (every waiver needs a reason the user accepted).
import {townSolids} from '../../engine/kits/downtown/townData';
type Box = [number, number, number, number, number, number, string];
const housing:Box=[-.47,.47,0,1.54,6.68,7.10,'clock cabinet'];
const face:Box=[-.755,.755,1.33,2.8,6.76,7.145,'clock dial'];
export const SOLIDS: Box[] = [...townSolids(), housing, face];
export const LOGIC_SOLIDS: Box[] = townSolids().filter((b) => b[2] < 1.0 && !b[6].startsWith('far car'));
LOGIC_SOLIDS.push(housing);
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
