import test from "node:test";
import assert from "node:assert/strict";
import {newRun,prepareRun} from "../src/core/expedition.mjs";
import {fieldEvents,resolveFieldEvent} from "../src/core/fieldEvents.mjs";
import {siteVisible} from "../src/core/visuals.mjs";
import {SITES,BASE} from "../src/core/community.mjs";
import {generateWorld} from "../src/core/world.mjs";
import {nextStep} from "../src/core/survival.mjs";
import {interiorBlocked} from "../src/core/interiors.mjs";
const fresh=()=>newRun("free","story");
const inv=s=>s.community.survivors[s.community.active].inventory;
test("industrial and secret refuge locations and survivor camps are reachable",()=>{
 const {blocked}=generateWorld();
 for(const p of [...SITES.filter(s=>["fabrica","refugio_oculto"].includes(s.id)),...fieldEvents.filter(e=>e.trade)])assert.ok(nextStep(BASE,p,blocked),p.id);
 const s=fresh();
 assert.equal(s.interiors.fabrica.zombies.length,3);
 assert.equal(s.interiors.refugio_oculto.zombies.length,0);
 for(const z of s.interiors.fabrica.zombies)assert.ok(!interiorBlocked("fabrica").has(Math.floor(z.x)+","+Math.floor(z.y)));
 const secret=SITES.find(s=>s.id==="refugio_oculto");
 assert.equal(siteVisible(secret,BASE),false);assert.equal(siteVisible(secret,secret),true);
});
test("help costs a real bandage, increases morale and cannot be repeated",()=>{
 const s=fresh();s.community.morale=50;inv(s).items={bandage:1};
 assert.equal(resolveFieldEvent(s,"elisenda",false).amount,1);
 assert.equal(inv(s).items.bandage,0);assert.equal(s.player.med,0);assert.equal(s.community.morale,56);
 assert.equal(resolveFieldEvent(prepareRun(s),"elisenda",true),null);
});
test("exchange is atomic and never consumes items when the bag cannot hold reward",()=>{
 const s=fresh();inv(s).capacity=7;inv(s).items={bandage:1,ammo:6};
 assert.equal(resolveFieldEvent(s,"elisenda",true).amount,0);assert.deepEqual(inv(s).items,{bandage:1,ammo:6});assert.equal(s.fieldEvents.includes("elisenda"),false);
 inv(s).items={bandage:1};assert.equal(resolveFieldEvent(s,"elisenda",true).amount,2);
 assert.equal(inv(s).items.ration,2);assert.equal(inv(s).items.bandage,0);
});
test("railway trade requires payment and respects single-use persistence",()=>{
 const s=fresh();inv(s).items={scrap:1};
 assert.equal(resolveFieldEvent(s,"miquel",true).amount,0);assert.equal(inv(s).items.scrap,1);
 inv(s).items={scrap:2};assert.equal(resolveFieldEvent(s,"miquel",true).amount,2);assert.equal(inv(s).items.scrap,0);assert.equal(inv(s).items.fuelcan,2);
 assert.equal(resolveFieldEvent(prepareRun(s),"miquel",false),null);
});
test("older saves obtain new rooms but preserve previous cleared rooms",()=>{
 const s=fresh();s.interiors.hospital.zombies=[];delete s.interiors.fabrica;delete s.interiors.refugio_oculto;
 const r=prepareRun(s);assert.equal(r.interiors.hospital.zombies.length,0);assert.equal(r.interiors.fabrica.zombies.length,3);assert.equal(r.interiors.refugio_oculto.zombies.length,0);
});
