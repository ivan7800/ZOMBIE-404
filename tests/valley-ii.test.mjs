import test from "node:test";
import assert from "node:assert/strict";
import {newRun,prepareRun,advanceCommunity,DIFFICULTIES} from "../src/core/expedition.mjs";
import {SITES,BASE} from "../src/core/community.mjs";
import {generateWorld,OUTER_PATROLS} from "../src/core/world.mjs";
import {nextStep} from "../src/core/survival.mjs";
import {fieldEvents,fieldEventVisible,resolveFieldEvent} from "../src/core/fieldEvents.mjs";
import {validPosition} from "../src/core/rules.mjs";
test("three additional interiors and remote patrol locations are reachable",()=>{
 const {blocked}=generateWorld();
 for(const id of ["casa","masoveria","tunel"]){
  const site=SITES.find(s=>s.id===id);assert.ok(site);assert.ok(nextStep(BASE,site,blocked));
 }
 for(const p of OUTER_PATROLS){assert.ok(validPosition(p.x,p.y,blocked));assert.ok(nextStep(BASE,p,blocked));}
});
test("daily outer patrol respects global budget and distance from player",()=>{
 for(const mode of ["story","survival","nightmare"]){
  const s=newRun("free",mode);const before=s.zombies.length;
  advanceCommunity(s);
  const added=s.zombies.filter(z=>typeof z.id==="string"&&z.id.startsWith("patrol-"));
  assert.ok(added.some(z=>z.x>=26||z.y>=26));assert.ok(added.length<=DIFFICULTIES[mode].patrols);
  assert.ok(s.zombies.length<=before+DIFFICULTIES[mode].patrols);
  assert.ok(added.every(z=>Math.hypot(z.x-s.player.x,z.y-s.player.y)>=6));
 }
});
test("hidden stash is not marked until nearby and remains one-time after reload",()=>{
 const event=fieldEvents.find(e=>e.id==="escondite");
 assert.equal(fieldEventVisible(event,BASE),false);assert.equal(fieldEventVisible(event,event),true);
 const s=newRun("free","story");s.community.survivors[0].inventory.items={};
 const r=resolveFieldEvent(s,event.id,false);assert.equal(r.amount,1);assert.equal(r.noise,0);
 assert.match(r.message,/piezas/);assert.equal(resolveFieldEvent(prepareRun(s),event.id,true),null);
});
test("new rooms migrate without clearing earlier loot",()=>{
 const s=newRun("campaign","story");s.interiors.hospital.taken=["armario_urgencias"];
 for(const id of ["casa","masoveria","tunel"])delete s.interiors[id];
 const r=prepareRun(s);assert.deepEqual(r.interiors.hospital.taken,["armario_urgencias"]);
 for(const id of ["casa","masoveria","tunel"])assert.equal(r.interiors[id].taken.length,0);
});
