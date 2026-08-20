import Phaser from 'phaser';
import { ExteriorScene } from './ExteriorScene';
import { InteriorScene } from './InteriorScene';
import { runtime } from './runtime';

export function startPhaser(containerId:string){
  const scenes = runtime.progress.lastScene === 'Interior' ? [InteriorScene, ExteriorScene] : [ExteriorScene, InteriorScene];
  return new Phaser.Game({
    type:Phaser.AUTO,
    parent:containerId,
    backgroundColor:'#1d2427',
    pixelArt:true,
    roundPixels:true,
    physics:{default:'arcade',arcade:{debug:false}},
    scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH,width:1280,height:720},
    render:{antialias:false,pixelArt:true},
    scene:scenes
  });
}
