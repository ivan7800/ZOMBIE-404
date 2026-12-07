import test from 'node:test';
import assert from 'node:assert/strict';
import {atlasLayout,paintAtlas} from '../src/art/atlasLayout.mjs';

test('world frame sizes and unique gutters preserve logical geometry',()=>{
 const a=atlasLayout(Array.from({length:257},(_,i)=>'tile:'+i),64,64,16);
 assert.equal(a.width,1056);assert.equal(a.height,1122);
 assert.deepEqual(a.frames[16],{name:'tile:16',x:1,y:67,width:64,height:64});
 for(const f of a.frames){assert.ok(f.x>=1&&f.y>=1&&f.x+f.width<a.width&&f.y+f.height<a.height);}
});
test('actor frames keep 24 by 32 and 13 columns',()=>{
 const a=atlasLayout(Array.from({length:17*13},(_,i)=>'actor:'+i),24,32,13);
 assert.equal(a.width,338);assert.equal(a.height,578);assert.equal(a.frames[13].y,35);
});
test('invalid sizes, reserved names, duplicates and oversized atlases rejected',()=>{
 for(const names of [[],['a','a'],['__BASE'],[' ']])assert.throws(()=>atlasLayout(names,24,32,13));
 assert.throws(()=>atlasLayout(['a'],0,32,13));assert.throws(()=>atlasLayout(['a'],4096,32,13));
 assert.throws(()=>atlasLayout(['a'],24,32,13,-1));
});
function fake(reject=false){
 const calls=[];let exists=false;
 const ctx=Object.fromEntries(['save','restore','translate','beginPath','rect','clip'].map(k=>[k,(...args)=>calls.push([k,...args])]));
 const atlas={context:ctx,add:(...args)=>{calls.push(['add',...args]);return reject?null:{};},refresh:()=>calls.push(['refresh']),setFilter:f=>calls.push(['filter',f])};
 const textures={exists:()=>exists,createCanvas:(...args)=>{exists=true;calls.push(['create',...args]);return atlas;},remove:k=>{exists=false;calls.push(['remove',k]);}};
 return {textures,atlas,calls};
}
test('atlas paints and registers named frames, preserving filter and clip',()=>{
 const {textures,atlas,calls}=fake();
 assert.equal(paintAtlas(textures,'a',[['one',()=>calls.push(['paint'])],['two',()=>{}]],24,32,13,1),atlas);
 assert.deepEqual(calls[0],['create','a',52,34]);
 assert.deepEqual(calls.filter(c=>c[0]==='add'),[['add','one',0,1,1,24,32],['add','two',0,27,1,24,32]]);
 assert.equal(calls.filter(c=>c[0]==='clip').length,2);assert.deepEqual(calls.at(-1),['filter',1]);
 assert.throws(()=>paintAtlas(textures,'a',[['three',()=>{}]],24,32,13,1));
});
test('painter or frame registration failure rolls back cached atlas',()=>{
 for(const reject of [false,true]){
  const {textures,calls}=fake(reject);
  assert.throws(()=>paintAtlas(textures,'a',[['one',()=>{if(!reject)throw new Error('paint failed');}]],24,32,13,1));
  assert.equal(textures.exists('a'),false);assert.ok(calls.some(c=>c[0]==='restore'));assert.deepEqual(calls.at(-1),['remove','a']);
 }
});
