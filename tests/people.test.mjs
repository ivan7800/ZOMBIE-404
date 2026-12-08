import test from "node:test";
import assert from "node:assert/strict";
import {newCommunity,nextDay,hurtActive} from "../src/core/community.mjs";
import {ensurePeople,cycleJob,bond,expeditionMultiplier,assignmentText} from "../src/core/people.mjs";
import {newRun,prepareRun,advanceCommunity} from "../src/core/expedition.mjs";
test("legacy profiles migrate without changing health, stocks or existing bonds",()=>{
 const s=newRun("free","story"),c=s.community;
 delete c.relationships;for(const p of c.survivors){delete p.job;delete p.stress;delete p.trust;}
 c.survivors[1].hp=77;const food=c.resources.food;
 const r=prepareRun(s).community;
 assert.equal(r.survivors[1].hp,77);assert.equal(r.resources.food,food);assert.equal(r.survivors[1].job,"rest");assert.equal(bond(r,r.survivors[0],r.survivors[1]),50);
 r.relationships["aina:pau"]=73;ensurePeople(r);assert.equal(bond(r,r.survivors[0],r.survivors[1]),73);
});
test("jobs require available facilities and reject active or dead survivor",()=>{
 const c=newCommunity();assert.equal(cycleJob(c,"aina").ok,false);
 assert.equal(cycleJob(c,"pau").ok,true);assert.equal(c.survivors[1].job,"guard");
 c.facilities.garden=1;cycleJob(c,"pau");cycleJob(c,"pau");assert.equal(c.survivors[1].job,"garden");
 c.survivors[2].alive=false;assert.equal(cycleJob(c,"laia").ok,false);
 assert.match(assignmentText(c,c.survivors[0]),/pausa/);
});
test("one daily garden bonus even with two workers; active cannot work",()=>{
 const c=newCommunity();c.facilities.garden=1;c.survivors.forEach(p=>p.job="garden");
 const summary=nextDay(c);assert.equal(summary.foodCost,2);assert.equal(summary.work.garden,1);assert.equal(c.resources.food,5);
 assert.equal(c.survivors[1].xp,1);assert.ok(c.logs.some(log=>log.includes("Pau")));
 assert.equal(c.survivors[0].fatigue,0);assert.equal(c.survivors[1].fatigue,12);
});
test("scarcity increases stress and reduces trust and bonds; work pauses",()=>{
 const c=newCommunity();c.resources.food=0;c.survivors[1].job="guard";
 const r=nextDay(c);assert.ok(r.shortage);assert.equal(r.work.guard,0);assert.equal(c.survivors[0].stress,32);assert.equal(c.survivors[0].trust,55);
 assert.equal(bond(c,c.survivors[0],c.survivors[1]),47);
});
test("death has individual psychological consequences and never resets bonds",()=>{
 const c=newCommunity();c.relationships["aina:pau"]=90;
 hurtActive(c,100);assert.equal(c.survivors[0].alive,false);assert.equal(c.survivors[1].stress,41);assert.equal(c.survivors[2].stress,37);
 assert.equal(bond(c,c.survivors[0],c.survivors[1]),90);
});
test("guard duty reduces siege pressure without increasing population",()=>{
 const a=newRun("free","survival"),b=newRun("free","survival");
 a.community.day=b.community.day=2;a.community.survivors[1].job="guard";
 assert.equal(advanceCommunity(a).siege,advanceCommunity(b).siege-1);
 assert.ok(expeditionMultiplier(a.community.survivors[2])>1);
});
