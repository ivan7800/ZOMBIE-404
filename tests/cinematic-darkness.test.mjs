import test from "node:test";
import assert from "node:assert/strict";
import {weatherAt,cinematicLight,interiorLight,shadowProfile,weatherBudget,outdoorLight} from "../src/core/atmosphere.mjs";
test("four distinct autumn fronts repeat without save mutations",()=>{
 assert.deepEqual([0,180,360,540].map(t=>weatherAt(t).name),["Lluvia","Temporal","Niebla","Claro"]);
 assert.deepEqual(weatherAt(0),weatherAt(720));
 assert.deepEqual(weatherAt(-180),weatherAt(540));
 assert.deepEqual(weatherAt(NaN),weatherAt(0));
});
test("weather transitions are continuous and bounded",()=>{
 for(let t=-720;t<=1440;t+=3){
  const w=weatherAt(t),n=weatherAt(t+0.01);
  for(const key of ["rain","fog","wind","cloud"]){assert.ok(w[key]>=0&&w[key]<=1);assert.ok(Math.abs(w[key]-n[key])<0.001);}
 }
});
test("weather light is bounded and disabling it restores base lighting",()=>{
 for(let t=0;t<720;t+=3){
  const l=cinematicLight(t);assert.ok(l.shade>=0&&l.shade<=0.7);assert.ok(l.haze>=0&&l.haze<=0.26);
  assert.deepEqual(cinematicLight(t,false),outdoorLight(t));
 }
});
test("all seven interiors have distinct lighting and safe fallback",()=>{
 const ids=["farmacia","mercado","taller","central","laboratorio","repetidor","evacuacion"];
 assert.equal(new Set(ids.map(id=>interiorLight(id).tint)).size,7);
 assert.deepEqual(interiorLight("__proto__"),interiorLight("taller"));
 for(const id of ids){const l=interiorLight(id);assert.ok(l.shade>0&&l.shade<0.7);assert.ok(l.power<=1);assert.match(l.color,/^#[0-9a-f]{6}$/);}
});
test("shadow profile is bounded and indoors independent of time",()=>{
 assert.deepEqual(shadowProfile(0,true),shadowProfile(180,true));
 for(let t=-360;t<720;t+=3){const s=shadowProfile(t);assert.ok(Math.abs(s.dx)<=20);assert.ok(s.dy>=3&&s.dy<=8);assert.ok(s.alpha>=0&&s.alpha<=0.3);}
});
test("particle budget respects reduced motion and performance modes",()=>{
 assert.equal(weatherBudget("off",false,1920,1080,1),0);
 assert.equal(weatherBudget("full",true,1920,1080,1),0);
 assert.equal(weatherBudget("full",false,1920,1080,0),0);
 assert.equal(weatherBudget("soft",false,3840,2160,1),42);
 assert.equal(weatherBudget("full",false,3840,2160,1),110);
 assert.ok(weatherBudget("full",false,1280,720,0.5)<weatherBudget("full",false,1280,720,1));
});
