import test from 'node:test';
import assert from 'node:assert/strict';
import {BUILDING_MATERIALS,facadeDetails,roofDetails,paintSurfaceDetails} from '../src/art/architectureArt.mjs';
const colors=['#48473e','#75664f','#8f8266','#b29a73'];
const widths=[19,12,14,16,14,19,18,13,19,16,16,14,15,17,10,15,12,14];
const geometry=(k,i)=>[widths[i],Math.round(widths[i]/2),k==='masia'?20:13,49];
const kinds=Object.keys(BUILDING_MATERIALS);
test('all 18 existing building ids have a material profile',()=>{assert.equal(kinds.length,18);assert.equal(new Set(Object.values(BUILDING_MATERIALS)).size,6);});
test('facade pixels are unique and stay within the existing wall planes',()=>{
 for(const [i,k] of kinds.entries()){
  const [w,d,h,foot]=geometry(k,i),a=facadeDetails(k,w,d,h,foot,colors);assert.ok(a.length>20,k);
  assert.equal(new Set(a.map(p=>p.y*64+p.x)).size,a.length);
  for(const {x,y,color} of a){const u=Math.abs(x+.5-32),v=y+.5-(foot-h-u*d/w);assert.ok(u>=1&&u<=w-1&&v>=1&&v<=h-1,k);assert.match(color,/^#[a-f0-9]{6}$/);}
 }
});
test('facade textures are deterministic and distinguish all buildings',()=>{
 const images=kinds.map((k,i)=>{const a=facadeDetails(k,...geometry(k,i),colors);assert.deepEqual(a,facadeDetails(k,...geometry(k,i),colors));return JSON.stringify(a);});assert.equal(new Set(images).size,18);
});
test('roofs retain bounded unique pixels and distinguish pitched and flat materials',()=>{
 for(const [i,k] of kinds.entries()){
  const [w,d,h,foot]=geometry(k,i),a=roofDetails(k,w,d,foot-h,colors,k==='masia'||k==='shelter');assert.ok(a.length>20,k);assert.equal(new Set(a.map(p=>p.y*64+p.x)).size,a.length);
  for(const p of a){assert.ok(p.x>=0&&p.x<64&&p.y>=0&&p.y<64&&p.y<foot-h,k);assert.match(p.color,/^#[a-f0-9]{6}$/);}
 }
 assert.notDeepEqual(roofDetails('masia',19,10,29,colors,true),roofDetails('masia',19,10,29,colors,false));
});
test('painter transfers exactly the authored pixels',()=>{
 const a=facadeDetails('masia',19,10,20,49,colors),out=[];paintSurfaceDetails({box:(color,x,y)=>out.push({x,y,color})},a);assert.deepEqual(out,a);
});
test('unknown building id rejected without prototype fallback',()=>{assert.throws(()=>facadeDetails('__proto__',19,10,20,49,colors));assert.throws(()=>roofDetails('unknown',19,10,29,colors,false));});
