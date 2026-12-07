import test from 'node:test';
import assert from 'node:assert/strict';
import {ENVIRONMENT_FRAMES,paintEnvironment,paintCampDetails} from '../src/art/environmentArt.mjs';
function record(draw){const a=[];const p=Object.fromEntries(['box','line','poly','slab'].map(k=>[k,(...args)=>a.push([k,...args])]));draw(p);return a;}
const points=([k,...a])=>k==='box'?[[a[1],a[2]],[a[1]+(a[3]??1)-1,a[2]+(a[4]??1)-1]]:k==='line'?[[a[1],a[2]],[a[3]+(a[5]??1)-1,a[4]+(a[5]??1)-1]]:k==='poly'?a[1]:[[a[0]-a[2],a[1]-2*a[3]-a[4]],[a[0]+a[2],a[1]]];
test('all ten legacy outdoor frame identifiers are retained',()=>{assert.equal(ENVIRONMENT_FRAMES.length,10);assert.equal(new Set(ENVIRONMENT_FRAMES).size,10);});
test('all frames are deterministic and distinct',()=>{const frames=ENVIRONMENT_FRAMES.map(f=>{const a=record(p=>paintEnvironment(p,f));assert.deepEqual(a,record(p=>paintEnvironment(p,f)));return JSON.stringify(a);});assert.equal(new Set(frames).size,10);});
test('outdoor drawing commands remain inside 64px frame',()=>{for(const f of ENVIRONMENT_FRAMES)for(const cmd of record(p=>paintEnvironment(p,f)))for(const [x,y] of points(cmd))assert.ok(Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&x<64&&y>=0&&y<64,f);});
test('trees have distinct crown geometry and retain ground anchor',()=>{const crowns=[0,1,2].map(v=>record(p=>paintEnvironment(p,'tree:'+v)));for(const a of crowns){assert.ok(a.some(c=>c[0]==='line'&&c[2]===32&&c[3]===48));assert.ok(a.filter(c=>c[0]==='box').length>300);}assert.equal(new Set(crowns.map(a=>JSON.stringify(a.filter(c=>c[0]==='box').map(c=>c.slice(2))))).size,3);});
test('camp details preserve four distinct existing encounter states',()=>{const frames=[];for(const id of ['elisenda','miquel'])for(const used of [false,true]){const a=record(p=>paintCampDetails(p,id,used));for(const cmd of a)for(const [x,y] of points(cmd))assert.ok(x>=0&&x<64&&y>=0&&y<64);frames.push(JSON.stringify(a));}assert.equal(new Set(frames).size,4);});
test('unknown frames or camp state rejected',()=>{assert.throws(()=>record(p=>paintEnvironment(p,'tree:3')));assert.throws(()=>record(p=>paintCampDetails(p,'elisenda',1)));assert.throws(()=>record(p=>paintCampDetails(p,'other',false)));});
