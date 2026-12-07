import test from "node:test";
import assert from "node:assert/strict";
import {infectedProfile,sleeping,shouldWake,normalizeRole,remotePatrolRole,nearbyAlert} from "../src/core/infected.mjs";
import {newRun,prepareRun,advanceCommunity} from "../src/core/expedition.mjs";
import {nextStep} from "../src/core/survival.mjs";
test("seven distinct roles, legacy speed and damage preserved",()=>{
 assert.equal(infectedProfile("runner").speed,1.55);
 assert.equal(infectedProfile("brute").damage,5);
 assert.equal(infectedProfile("lurker",2).speed,1.9);
 assert.equal(infectedProfile("lurker",4).speed,0.64);
 assert.ok(infectedProfile("crawler").speed<1);
 assert.ok(infectedProfile("crawler").hearing>1);
 assert.equal(normalizeRole("__proto__"),"walker");
});
test("sleepers ignore distant sight and wake to proximity, noise or alerts",()=>{
 const z={role:"sleeper",awake:false};assert.ok(sleeping(z));
 assert.equal(shouldWake(z,{distance:3,visible:true,heard:false}),false);
 assert.equal(shouldWake(z,{distance:2,visible:false,heard:false}),false);
 assert.ok(shouldWake(z,{distance:2,visible:true,heard:false}));
 assert.ok(shouldWake(z,{distance:10,visible:false,heard:true}));
 assert.ok(shouldWake(z,{distance:6,visible:false,heard:false,alerted:true}));
 z.awake=true;assert.equal(shouldWake(z,{distance:1,visible:true,heard:true}),false);
});
test("new rooms carry varied infected; awakenings and deaths persist",()=>{
 const s=newRun("free","story");
 const sleeper=s.interiors.casa.zombies.find(z=>z.role==="sleeper");
 const crawler=s.interiors.hospital.zombies.find(z=>z.role==="crawler");
 assert.ok(sleeper&&crawler);sleeper.awake=true;crawler.alive=false;crawler.hp=0;
 const r=prepareRun(JSON.parse(JSON.stringify(s)));
 assert.equal(r.interiors.casa.zombies.find(z=>z.id===sleeper.id).awake,true);
 assert.equal(r.interiors.hospital.zombies.find(z=>z.id===crawler.id).alive,false);
});
test("remote patrol rotation stays within old population budget",()=>{
 assert.equal(remotePatrolRole(6,1),"crawler");assert.equal(remotePatrolRole(7,2),"runner");assert.equal(remotePatrolRole(8,3),"sleeper");assert.equal(remotePatrolRole(0,3),null);
 const s=newRun("free","story");advanceCommunity(s);
 assert.ok(s.zombies.some(z=>z.id==="patrol-2-7"&&z.role==="runner"));
 assert.ok(s.zombies.length<=10);
});
test("alerts only reach other living nearby allies",()=>{
 const a={alive:true},b={alive:true};
 assert.equal(nearbyAlert(a,a,1,0),false);
 assert.equal(nearbyAlert(a,{alive:false},1,1),false);
 assert.equal(nearbyAlert(a,b,1,8),false);
 assert.equal(nearbyAlert(a,b,1,3),true);
});
test("rectangular navigation never routes beyond room height",()=>{
 const wall=new Set(["2,0","2,1","2,2"]);
 assert.equal(nextStep({x:1.5,y:1.5},{x:3.5,y:1.5},wall,5,3),null);
 assert.ok(nextStep({x:1.5,y:1.5},{x:3.5,y:1.5},wall,5,5));
 assert.equal(nextStep({x:1,y:4},{x:3,y:1},wall,5,3),null);
});
