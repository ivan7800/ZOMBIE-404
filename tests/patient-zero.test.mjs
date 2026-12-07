import test from "node:test";
import assert from "node:assert/strict";
import {eliteProfile,startEliteAttack,elitePhase,eliteCanHit,eliteDamage,interruptElite,claimEliteReward,normalizeRole} from "../src/core/infected.mjs";
import {newRun,prepareRun} from "../src/core/expedition.mjs";
test("two optional elite identities, ten valid roles, old saves preserved",()=>{
 for(const r of ["walker","runner","brute","screecher","lurker","sleeper","crawler","tracker","armored","patient_zero"])assert.equal(normalizeRole(r),r);
 const s=newRun("free","story"),z=s.interiors.fabrica.zombies[0],a=s.interiors.tunel.zombies[0];
 assert.equal(z.role,"patient_zero");assert.equal(z.hp,8);assert.equal(a.role,"armored");assert.equal(a.hp,6);
 z.role="brute";z.hp=4;const restored=prepareRun(s);
 assert.equal(restored.interiors.fabrica.zombies[0].role,"brute");assert.equal(restored.interiors.fabrica.zombies[0].hp,4);
});
test("telegraph fixes destination and opens limited recovery",()=>{
 const target={x:4,y:4};const a=startEliteAttack("patient_zero",10,target);
 target.x=8;assert.deepEqual(a.target,{x:4,y:4});
 assert.equal(elitePhase(a,10),"windup");assert.equal(elitePhase(a,a.windup),"strike");
 assert.equal(elitePhase(a,a.impactUntil),"recovery");assert.equal(elitePhase(a,a.recovery),"ready");
});
test("stepping aside and walls prevent elite hits",()=>{
 const a=startEliteAttack("patient_zero",1,{x:4.5,y:4.5}),enemy={x:3.5,y:4.5};
 assert.ok(eliteCanHit("patient_zero",a,enemy,a.target,new Set()));
 assert.equal(eliteCanHit("patient_zero",a,enemy,{x:4.5,y:5.6},new Set()),false);
 assert.equal(eliteCanHit("patient_zero",a,enemy,a.target,new Set(["4,4"])),false);
 a.struck=true;assert.equal(eliteCanHit("patient_zero",a,enemy,a.target,new Set()),false);
});
test("armor and vulnerability make timing valuable",()=>{
 const a=startEliteAttack("armored",1,{x:4,y:4});
 assert.equal(eliteDamage("armored",1,a,1),1);assert.equal(eliteDamage("armored",3,a,1),2);
 assert.equal(eliteDamage("armored",3,a,a.impactUntil),4);
 assert.equal(eliteDamage("walker",3,a,1),3);
 const b=interruptElite(a,1.3,.95);assert.equal(elitePhase(b,1.3),"recovery");
 assert.equal(interruptElite(a,1.3,.55),a);
});
test("elite rewards are fixed, only on death, one-time and persisted",()=>{
 const s=newRun("free","story"),z=s.interiors.fabrica.zombies[0];
 assert.equal(claimEliteReward(z),null);z.alive=false;z.hp=0;
 assert.deepEqual(claimEliteReward(z),{ammo:4,bandage:1,xp:18});
 assert.equal(claimEliteReward(z),null);
 const r=prepareRun(JSON.parse(JSON.stringify(s)));
 assert.equal(claimEliteReward(r.interiors.fabrica.zombies[0]),null);
 assert.equal(claimEliteReward({id:"unrelated",role:"patient_zero",alive:false}),null);
});
