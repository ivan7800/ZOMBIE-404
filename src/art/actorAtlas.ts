import {eyeFrame,eyePoints} from "./infectedEyes.mjs";
import Phaser from "phaser";
import {paintAtlas} from "./atlasLayout.mjs";
import {ACTOR_WIDTH,ACTOR_HEIGHT,ACTOR_FRAMES,ACTOR_PALETTES,paintHDActor} from "./hdActorArt.mjs";
export {ACTOR_SCALE} from "./hdActorArt.mjs";
export function buildActorAtlas(textures: Phaser.Textures.TextureManager) {
  const key="valles-survivors-hd";
  if(textures.exists(key))return key;
  const entries: [string,(ctx: CanvasRenderingContext2D)=>void][]=[];
  for(const id of Object.keys(ACTOR_PALETTES))for(let frame=0;frame<ACTOR_FRAMES;frame++){
    entries.push([id+":"+frame,ctx=>paintHDActor(ctx,id,frame)]);
    if(eyePoints(id,frame).length)for(const level of [1,2])entries.push([eyeFrame(id,frame,level),ctx=>paintHDActor(ctx,id,frame,level)]);
  }
  paintAtlas(textures,key,entries,ACTOR_WIDTH,ACTOR_HEIGHT,ACTOR_FRAMES,Phaser.Textures.FilterMode.NEAREST);
  return key;
}
