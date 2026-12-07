import test from "node:test";
import assert from "node:assert/strict";
import { actorAnimationFrame, sceneryAccent } from "../src/core/visuals.mjs";
test("walking uses four distinct poses in each direction",()=>{
 assert.deepEqual([0,1,2,3].map(i=>actorAnimationFrame(false,true,false,i)),[1,8,2,9]);
 assert.deepEqual([0,1,2,3].map(i=>actorAnimationFrame(true,true,false,i)),[4,10,5,11]);
});
test("idle and attack frame ids remain compatible",()=>{
 assert.equal(actorAnimationFrame(false,false,false,5),0);
 assert.equal(actorAnimationFrame(true,false,false,5),3);
 assert.equal(actorAnimationFrame(false,true,true,5),6);
 assert.equal(actorAnimationFrame(true,true,true,5),7);
});
test("animation frame selection is bounded even with unusual phase",()=>{
 for(const phase of [-999,-1,0,1,123456,NaN,Infinity])
  for(const back of [false,true])assert.ok([1,2,4,5,8,9,10,11].includes(actorAnimationFrame(back,true,false,phase)));
});
test("decorative accents are deterministic and bounded",()=>{
 let count=0;
 for(let y=0;y<26;y++)for(let x=0;x<26;x++){
  const a=sceneryAccent(x,y);assert.equal(a,sceneryAccent(x,y));
  if(a!==null){count++;assert.ok(a>=0&&a<4);}
 }
 assert.ok(count>0&&count<676/3);
 assert.equal(sceneryAccent(-1,1),null);
});
