import Phaser from "phaser";
import {paintAtlas} from "./atlasLayout.mjs";
import {HD_BUILDINGS,paintHDBuilding} from "./hdArchitecture.mjs";
import {HD_WORLD_ATLAS,HD_CELL,HD_DETAILS,paintHDDetail} from "./hdWorldArt.mjs";
export function buildHDWorldAtlas(textures: Phaser.Textures.TextureManager) {
  if(textures.exists(HD_WORLD_ATLAS)) return textures.get(HD_WORLD_ATLAS);
  const entries = HD_DETAILS.map((kind: string) => [`detail:${kind}`,(ctx: CanvasRenderingContext2D)=>paintHDDetail(ctx,kind)]);
  for(const kind of Object.keys(HD_BUILDINGS)) entries.push([`building:${kind}`,(ctx: CanvasRenderingContext2D)=>paintHDBuilding(ctx,kind)]);
  return paintAtlas(textures,HD_WORLD_ATLAS,entries,HD_CELL,HD_CELL,8,Phaser.Textures.FilterMode.NEAREST);
}
