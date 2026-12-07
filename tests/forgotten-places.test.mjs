import test from "node:test";
import assert from "node:assert/strict";
import {roomDetails,roomDecorations,impactProfile} from "../src/core/visuals.mjs";
import {INTERIOR_DEFS,interiorBlocked} from "../src/core/interiors.mjs";
test("all seven interiors have unique Catalan signage and narratives",()=>{
 const data=Object.keys(INTERIOR_DEFS).map(roomDetails);
 assert.equal(new Set(data.map(r=>r.sign)).size,Object.keys(INTERIOR_DEFS).length);
 assert.equal(new Set(data.map(r=>r.note)).size,Object.keys(INTERIOR_DEFS).length);
 assert.equal(roomDetails("__proto__"),null);
});
test("decorations do not overlap obstacles, supplies or entry corridor",()=>{
 for(const [id,room] of Object.entries(INTERIOR_DEFS)){
  const a=roomDecorations(id,room),blocked=interiorBlocked(id);
  assert.equal(a.length,4);assert.deepEqual(a,roomDecorations(id,room));
  assert.equal(new Set(a.map(p=>p.x+","+p.y)).size,a.length);
  for(const p of a){
   assert.ok(!blocked.has(p.x+","+p.y));
   assert.ok(!room.supplies.some(s=>s.x===p.x&&s.y===p.y));
   assert.ok(!(p.x===4&&p.y>=4));
   assert.ok(["paper","glass","medicine","bottle","basket","tools","oil","cable"].includes(p.frame));
  }
 }
});
test("room details are safe copies",()=>{
 const d=roomDetails("taller");d.objects.push("bad");
 assert.equal(roomDetails("taller").objects.length,4);
});
test("impact profiles fade and have a fixed reduced-motion budget",()=>{
 for(const blast of [false,true])for(const reduced of [false,true]){
  const early=impactProfile(0,blast,reduced),late=impactProfile(4,blast,reduced);
  assert.equal(early.alpha,1);assert.equal(late.alpha,0);
  assert.ok(early.count<=24);assert.equal(late.ring,false);
  if(reduced){assert.equal(early.count,5);assert.equal(early.radius,late.radius);assert.equal(early.ring,false);}
 }
});
