import {Config} from '@remotion/cli/config';
import path from 'node:path';
import webpack from 'webpack';

if (['darwin','win32'].includes(process.platform)) Config.setChromiumOpenGlRenderer('angle');
Config.setDelayRenderTimeoutInMilliseconds(300000);
Config.overrideWebpackConfig((c) => {
  const v = process.env.VIDEO || '01_example';
  if (!/^[A-Za-z0-9_-]+$/.test(v)) throw new Error('Invalid VIDEO directory');
  const plugins = [...(c.plugins ?? [])];
  process.env.REMOTION_SHOP = v === '04_noon' ? 'clock' : '';
  const env = ['REMOTION_SHOP','RICKS_FRAME','RICKS_IMAGE','RICKS_MOUTH','RICKS_CAPTIONS','REMOTION_LOOK'];
  plugins.push(new webpack.DefinePlugin(Object.fromEntries(env.map(k => ['process.env.'+k,JSON.stringify(process.env[k] ?? '')]))));
  if (process.env.REMOTION_LOOK === 'full') {
    plugins.push(new webpack.NormalModuleReplacementPlugin(/\/chars\/(rig|charparts|faceLight)$/, (r: any) => {
      r.request = r.request.replace('/chars/', '/chars_full/');
    }));
  }
  return {...c, plugins, resolve: {...c.resolve, alias: {...(c.resolve?.alias ?? {}), '@story': path.resolve('src/videos', v)}}};
});
