// Webpack replaces these exact expressions. The command-line checkers read the same values through Node.
export const WIDE = process.env.RICKS_FRAME === 'wide';
export const ASPECT = WIDE ? 16/9 : 9/16;
// Keep portrait head height when the frame gets wider. Use a little more height in landscape.
export const HEAD_SCALE = WIDE ? 0.40 : 1;
export const CAPTIONS = process.env.RICKS_CAPTIONS === 'on';
export const MOUTH = process.env.RICKS_MOUTH || 'fixed';
export const CLEAN = process.env.RICKS_IMAGE !== 'cinema';
export const FULL = process.env.REMOTION_LOOK === 'full';
export const frameSize = (shortEdge: number) => {
  const longEdge = shortEdge * 16 / 9;
  return WIDE ? {width: longEdge, height: shortEdge} : {width: shortEdge, height: longEdge};
};
