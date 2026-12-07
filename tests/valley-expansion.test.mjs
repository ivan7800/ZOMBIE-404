import test from "node:test";
import assert from "node:assert/strict";
import {MAP_SIZE,LEGACY_MAP_SIZE,validPosition} from "../src/core/rules.mjs";
import {generateWorld,locations,landmarks} from "../src/core/world.mjs";
import {SITES,BASE} from "../src/core/community.mjs";
import {newRun,prepareRun} from "../src/core/expedition.mjs";
import {INTERIOR_DEFS,enterInterior,exitInterior,scavengeContainer} from "../src/core/interiors.mjs";
const expansion=["hospital","estacion","cementerio"];
function reachable(blocked){
 const seen=new Set(),queue=[[BASE.x,BASE.y]];
 while(queue.length){const [x,y]=queue.shift(),key=x+","+y;if(seen.has(key)||x<0||y<0||x>=MAP_SIZE||y>=MAP_SIZE||blocked.has(key))continue;
 seen.add(key);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])queue.push([x+dx,y+dy]);}
 return seen;
}
test("valley extends east and south without moving campaign coordinates",()=>{
 assert.equal(MAP_SIZE,34);assert.equal(LEGACY_MAP_SIZE,26);
 assert.deepEqual(locations.map(o=>[o.x,o.y]),[[5,6],[19,7],[20,21],[6,20],[21,4],[17,17],[21,16]]);
 const {blocked,roads}=generateWorld();assert.ok(roads.has("28,28"));
 const reach=reachable(blocked);
 for(const site of SITES)assert.ok(reach.has(site.x+","+site.y),site.id);
 for(const id of expansion){const site=SITES.find(s=>s.id===id);assert.ok(site.x>=26||site.y>=26);assert.ok(validPosition(site.x,site.y,blocked));assert.ok(landmarks.some(l=>l.kind===id));}
});
test("existing saves acquire new interiors once, preserving previous loot and position",()=>{
 const s=newRun("campaign","story");s.player.x=12.5;s.player.y=12.5;s.interiors.farmacia.taken=["botiquin"];
 for(const id of expansion)delete s.interiors[id];
 const restored=prepareRun(s);
 assert.equal(restored.player.x,12.5);assert.deepEqual(restored.interiors.farmacia.taken,["botiquin"]);
 for(const id of expansion)assert.equal(restored.interiors[id].taken.length,0);
 restored.interiors.hospital.taken=["armario_urgencias"];
 assert.deepEqual(prepareRun(restored).interiors.hospital.taken,["armario_urgencias"]);
});
test("new rooms allow entry, loot and exit without campaign progression",()=>{
 for(const id of expansion){
  const s=newRun("campaign","story"),stage=s.stage;
  assert.ok(enterInterior(s,id));assert.ok(exitInterior(s));assert.ok(enterInterior(s,id));
  const box=INTERIOR_DEFS[id].supplies[0];s.inside.x=box.x+.5;s.inside.y=box.y+.5;
  assert.ok(scavengeContainer(s,box.id).ok);assert.ok(s.interiors[id].taken.includes(box.id));assert.equal(s.stage,stage);
 }
});
test("expanded coordinates persist through preparation",()=>{
 const s=newRun("free","story");s.player.x=29.5;s.player.y=12.5;
 const r=prepareRun(s);assert.equal(r.player.x,29.5);assert.equal(r.player.y,12.5);
});
