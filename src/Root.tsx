import {Composition} from 'remotion';
import {Video, TOTAL} from './engine/render/Video';
import {frameSize} from './engine/core/format';
export const Root = () => (<>
  <Composition id="Preview" component={Video} durationInFrames={TOTAL} fps={30} {...frameSize(540)} />
  <Composition id="Video" component={Video} durationInFrames={TOTAL} fps={30} {...frameSize(1080)} />
  <Composition id="UHD" component={Video} durationInFrames={TOTAL} fps={30} {...frameSize(2160)} />
</>);
