import test from 'node:test';
import assert from 'node:assert/strict';
import {OUTDOOR_TERRAIN,terrainPixels,paintOutdoorTerrain} from '../src/art/terrainArt.mjs';
test('all 30 outdoor frames retain the exact historical diamond mask',()=>{
 for(const kind of OUTDOOR_TERRAIN)for(let variant=0;variant<6;variant++){
  const grid=terrainPixels(kind,variant);assert.equal(grid.length,16);
  for(let y=0;y<16;y++){assert.equal(grid[y].length,32);const half=Math.min(y+1,16-y)*2;for(let x=0;x<32;x++)assert.equal(grid[y][x]!==null,x>=16-half&&x<16+half);}
 }
});
test('all artwork is deterministic and every variant is unique',()=>{
 const images=[];for(const kind of OUTDOOR_TERRAIN)for(let v=0;v<6;v++){const a=terrainPixels(kind,v);assert.deepEqual(a,terrainPixels(kind,v));images.push(JSON.stringify(a));}assert.equal(new Set(images).size,30);
});
test('road contains distinct wet and damaged variants',()=>{
 assert.ok(terrainPixels('road',3).flat().includes('#263b3d'));assert.ok(terrainPixels('road',5).flat().includes('#72827c'));assert.ok(terrainPixels('road',1).flat().includes('#292f2e'));
 assert.ok(!terrainPixels('road',0).flat().includes('#263b3d'));
});
test('outdoor surfaces have varied valid opaque colours',()=>{
 for(const k of OUTDOOR_TERRAIN)for(let v=0;v<6;v++){const pixels=terrainPixels(k,v).flat().filter(Boolean);assert.ok(new Set(pixels).size>=5);assert.ok(pixels.every(p=>/^#[0-9a-f]{6}$/.test(p)));}
});
test('painter uses the same legacy crop, with no gaps or duplicate pixels',()=>{
 for(const k of OUTDOOR_TERRAIN)for(let v=0;v<6;v++){
 const result=Array.from({length:16},()=>Array(32).fill(null));paintOutdoorTerrain({box(c,x,y,w,h){assert.equal(h,1);assert.ok(x>=16&&x+w<=48&&y>=24&&y<40);for(let i=x-16;i<x-16+w;i++){assert.equal(result[y-24][i],null);result[y-24][i]=c;}}},k,v);assert.deepEqual(result,terrainPixels(k,v));
 }
});
test('unknown terrain and invalid variant fail closed',()=>{for(const v of [-1,6,NaN,1.5])assert.throws(()=>terrainPixels('road',v));assert.throws(()=>terrainPixels('hospital',0));});
