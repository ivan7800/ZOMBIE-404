import test from "node:test";
import assert from "node:assert/strict";
import {advanceInvestigation,investigationTarget,stealthVisibility,movementNoise,noiseLabel,groupSeparation,infectedProfile,remotePatrolRole} from "../src/core/infected.mjs";
import {newRun,prepareRun} from "../src/core/expedition.mjs";
test("search is local, bounded and never uses current player position",()=>{
 const z={id:"z",x:4.5,y:4.5},blocked=new Set();
 const intent={phase:"chase",destination:{x:4.5,y:4.5},until:10,recalc:0};
 const first=advanceInvestigation(intent,z,5,blocked,9,7);
 assert.equal(first.phase,"search");assert.deepEqual(first.anchor,intent.destination);
 assert.ok(Math.hypot(first.destination.x-4.5,first.destination.y-4.5)<=Math.SQRT2);
 const second=advanceInvestigation(first,{...z,...first.destination},5.5,blocked,9,7);
 assert.equal(second.searchStep,1);assert.equal(second.until,first.until);
 assert.equal(advanceInvestigation(second,{...z,...second.destination},6,blocked,9,7),null);
 assert.equal(advanceInvestigation(first,z,9,blocked,9,7),null);
});
test("search avoids blocked or invalid cells and expires rather than chasing forever",()=>{
 const blocked=new Set(["0,1","1,0","1,1"]);
 assert.equal(investigationTarget({x:.5,y:.5},"z",0,blocked,3,3),null);
 const intent={phase:"investigate",destination:{x:3,y:3},until:2,recalc:0};
 assert.equal(advanceInvestigation(intent,{x:1,y:1},2,new Set(),5,5),null);
});
test("stealth reduces sight and quiet movement creates far less noise than sprint",()=>{
 const common={light:.2,inside:false,lit:false,moving:false,sprint:false,driving:false,fog:0};
 assert.ok(stealthVisibility(common)<stealthVisibility({...common,lit:true}));
 assert.ok(stealthVisibility({...common,fog:1})<stealthVisibility(common));
 assert.equal(movementNoise(false,true,true),0);
 assert.ok(movementNoise(true,false,true)>movementNoise(true,false,false));
 assert.ok(movementNoise(true,true,true)>movementNoise(true,false,true));
 assert.equal(noiseLabel(0),"SILENCIO");assert.equal(noiseLabel(4.7),"MEDIO");assert.equal(noiseLabel(7),"ALTO");
});
test("group separation is bounded and ignores corpses and dormant sleepers",()=>{
 const z={id:"a",x:2,y:2,alive:true};
 assert.deepEqual(groupSeparation(z,[z,{id:"b",x:2.1,y:2,alive:false},{id:"c",x:2.1,y:2,alive:true,role:"sleeper"}]),{x:0,y:0});
 const others=Array.from({length:20},(_,i)=>({id:"b"+i,x:2.1,y:2,alive:true}));
 const v=groupSeparation(z,others);assert.ok(v.x<0);assert.ok(Math.hypot(v.x,v.y)<=.3500001);
});
test("tracker has special hearing and persists as a distinct role",()=>{
 assert.ok(infectedProfile("tracker").hearing>infectedProfile("crawler").hearing);
 assert.ok(infectedProfile("tracker").memory>infectedProfile("walker").memory);
 assert.equal(remotePatrolRole(6,4),"tracker");
 const s=newRun("free","story");
 assert.ok(s.interiors.estacion.zombies.some(z=>z.role==="tracker"));
 assert.ok(prepareRun(JSON.parse(JSON.stringify(s))).interiors.estacion.zombies.some(z=>z.role==="tracker"));
});
test("siege approach expires when it reaches the base",()=>{
 const intent={phase:"siege",destination:{x:12,y:12},until:8,recalc:0};
 assert.equal(advanceInvestigation(intent,{x:12.3,y:12},5,new Set(),34,34),null);
 assert.equal(advanceInvestigation(intent,{x:9,y:12},5,new Set(),34,34),intent);
});
