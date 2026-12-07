import test from "node:test";
import assert from "node:assert/strict";
import {newRun,prepareRun,advanceCommunity} from "../src/core/expedition.mjs";
import {socialStatus,socialDecision,recruitOptions,recruitContact,skillRank,personalGoal,claimPersonalGoal} from "../src/core/social.mjs";
import {bond} from "../src/core/people.mjs";
const fresh=()=>newRun("free","story");
test("conversation is once per participant per day, survives reload",()=>{
 const s=fresh(),c=s.community;assert.equal(socialDecision(s,"pau","listen").ok,true);assert.equal(c.relationships["aina:pau"],54);
 assert.equal(socialDecision(s,"laia","listen").ok,false);
 const r=prepareRun(JSON.parse(JSON.stringify(s)));assert.equal(socialDecision(r,"pau","listen").ok,false);
 advanceCommunity(r);assert.equal(socialStatus(r.community,r.community.survivors[1]).available,true);
});
test("conflict choices are exclusive and spending is atomic",()=>{
 const s=fresh(),c=s.community;c.relationships["aina:pau"]=30;c.resources.food=0;
 assert.equal(socialDecision(s,"pau","listen").ok,false);assert.equal(socialDecision(s,"pau","mediate").ok,false);
 assert.equal(c.relationships["aina:pau"],30);
 c.resources.food=1;assert.equal(socialDecision(s,"pau","mediate").ok,true);
 assert.equal(c.resources.food,0);assert.equal(c.relationships["aina:pau"],42);
 assert.equal(socialDecision(s,"pau","discipline").ok,false);
});
test("discipline trades trust for conservation, with no free benefit",()=>{
 const s=fresh(),c=s.community;c.survivors[1].stress=75;const food=c.resources.food;
 assert.equal(socialDecision(s,"pau","discipline").ok,true);assert.equal(c.resources.food,food);
 assert.equal(c.relationships["aina:pau"],45);assert.equal(c.survivors[1].trust,56);assert.equal(c.survivors[1].stress,80);
});
test("two optional recruits require completed encounter and day 3, pay exact cost",()=>{
 const s=fresh(),c=s.community;assert.equal(recruitContact(s,"elisenda").ok,false);
 s.fieldEvents.push("elisenda","miquel");assert.equal(recruitOptions(s).length,2);
 assert.equal(recruitContact(s,"elisenda").ok,false);c.day=3;
 assert.equal(recruitContact(s,"elisenda").ok,true);assert.equal(c.resources.food,4);assert.equal(c.resources.medicine,1);
 assert.equal(recruitContact(s,"miquel").ok,true);assert.equal(c.resources.food,2);assert.equal(c.resources.materials,2);
 assert.equal(c.survivors.length,5);assert.equal(bond(c,c.survivors[3],c.survivors[4]),50);
 const r=prepareRun(JSON.parse(JSON.stringify(s)));assert.equal(recruitContact(r,"elisenda").ok,false);assert.equal(r.community.survivors.length,5);
});
test("three personal goals track existing actions and award XP once",()=>{
 const s=fresh(),c=s.community;assert.equal(claimPersonalGoal(s,"aina").ok,false);
 s.fieldEvents.push("elisenda");assert.equal(personalGoal(s,"aina").ready,true);
 const xp=c.survivors[0].xp;assert.equal(claimPersonalGoal(s,"aina").ok,true);assert.equal(c.survivors[0].xp,xp+12);
 assert.equal(claimPersonalGoal(prepareRun(s),"aina").ok,false);
 c.facilities.workshop=1;s.vehicle.condition=80;assert.equal(claimPersonalGoal(s,"pau").ok,true);
 s.interiors.refugio_oculto.taken.push("reserva_font");assert.equal(claimPersonalGoal(s,"laia").ok,true);
 assert.equal(skillRank({xp:90}),"Veterano");
});
test("severe stress pauses work and remote social actions are rejected",()=>{
 const s=fresh(),c=s.community;c.survivors[1].stress=95;c.survivors[1].job="guard";
 s.player.x=25;s.player.y=25;assert.equal(socialDecision(s,"pau","listen").ok,false);
 assert.equal(advanceCommunity(s).work.guard,0);
});
