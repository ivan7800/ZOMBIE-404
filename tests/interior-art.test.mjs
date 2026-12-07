import test from 'node:test';
import assert from 'node:assert/strict';
import {INTERIOR_FIXTURES,paintInteriorFixture} from '../src/art/interiorArt.mjs';
function record(site,v){const commands=[];const painted=paintInteriorFixture(Object.fromEntries(["box","line","poly","slab"].map(k=>[k,(...args)=>commands.push([k,...args])])),site,v);return {painted,commands};}
function bounds([k,...a]){
 if(k==="box")return [[a[1],a[2]],[a[1]+(a[3]??1)-1,a[2]+(a[4]??1)-1]];
 if(k==="line"){const d=(a[5]??1)-1;return [[Math.min(a[1],a[3]),Math.min(a[2],a[4])],[Math.max(a[1],a[3])+d,Math.max(a[2],a[4])+d]];}
 if(k==="poly")return a[1];
 return [[a[0]-a[2],a[1]-2*a[3]-a[4]],[a[0]+a[2],a[1]]];
}
const frames=Object.keys(INTERIOR_FIXTURES).flatMap(s=>[0,1,2].map(v=>({s,v,...record(s,v)})));
test('15 sites, 45 legacy slots, workshop wreck stays delegated',()=>{assert.equal(Object.keys(INTERIOR_FIXTURES).length,15);assert.equal(frames.length,45);assert.deepEqual(frames.filter(f=>!f.painted).map(({s,v})=>[s,v]),[['taller',1]]);});
test('44 new fixture drawings are distinct',()=>assert.equal(new Set(frames.filter(f=>f.painted).map(f=>JSON.stringify(f.commands))).size,44));
test('every command is deterministic',()=>{for(const f of frames)assert.deepEqual(record(f.s,f.v).commands,f.commands);});
test('all commands fit the existing 64px sprite cell',()=>{for(const f of frames)for(const cmd of f.commands)for(const [x,y] of bounds(cmd))assert.ok(Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&x<64&&y>=0&&y<64,JSON.stringify({site:f.s,cmd}));});
test('every new fixture paints an anchored shadow and visible art',()=>{for(const f of frames.filter(f=>f.painted)){assert.equal(f.commands[0][0],'poly');assert.equal(f.commands[0][1],'#111819aa');assert.ok(f.commands.length>=10);}});
test('reject invalid site and variant',()=>{for(const [s,v] of [['__proto__',0],['casa',-1],['casa',3],['casa',1.5]])assert.throws(()=>record(s,v),RangeError);});
