import test from "node:test";
import assert from "node:assert/strict";
import { padFrame } from "../src/core/gamepad.mjs";
import { activeSlot, selectSlot, saveGame, loadGame, clearGame, CURRENT_KEY } from "../src/core/save.mjs";
import { newRun, applyInjury } from "../src/core/expedition.mjs";
function db(){const map=new Map();return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};}
const pad = (indices=[],axes=[0,0],mapping="standard") => ({connected:true,mapping,axes,buttons:Array.from({length:16},(_,i)=>({pressed:indices.includes(i),value:indices.includes(i)?1:0}))});
test("standard gamepad uses dead zone and directional movement",()=>{
  assert.deepEqual(padFrame(pad([], [0.2,-0.2])).held,[]);
  assert.deepEqual(padFrame(pad([4], [0.8,-0.8])).held,["up","right","sprint"]);
  assert.deepEqual(padFrame(pad([13,14])).held,["down","left"]);
});
test("gamepad actions only trigger on press edges",()=>{
  const first=padFrame(pad([0,2,7,9,11]));
  assert.deepEqual(first.actions,["interact","reload","shoot","pause","lamp"]);
  assert.deepEqual(padFrame(pad([0,2,7,9,11]),first.buttons).actions,[]);
  assert.deepEqual(padFrame(pad([7]),[]).actions,["shoot"]);
});
test("disconnect and unknown mapping cannot drive the player",()=>{
  assert.equal(padFrame(null).connected,false);
  assert.deepEqual(padFrame(pad([0,7],[1,1],"")).held,[]);
  assert.deepEqual(padFrame(pad([0,7],[1,1],"")).actions,[]);
});
test("menu navigation has separate confirm and back actions",()=>{
  assert.deepEqual(padFrame(pad([12,0])).menu,["previous","confirm"]);
  assert.deepEqual(padFrame(pad([1])).menu,["back"]);
});
test("slot 1 reads legacy keys and other slots stay independent",()=>{
  const store=db();const a=newRun("campaign","story");const b=newRun("free","nightmare");
  assert.equal(activeSlot(store),1);saveGame(a,store);assert.ok(store.getItem(CURRENT_KEY));
  assert.equal(selectSlot(2,store),true);assert.equal(loadGame(store),null);
  saveGame(b,store);b.time=42;saveGame(b,store);
  assert.equal(loadGame(store).time,42);assert.equal(loadGame(store,1).mode,"campaign");
  assert.equal(selectSlot(3,store),true);assert.equal(loadGame(store),null);
  assert.equal(selectSlot(5,store),false);assert.equal(activeSlot(store),3);
});
test("clearing a slot leaves other saves and recovery untouched",()=>{
  const store=db();saveGame(newRun("campaign","story"),store);
  selectSlot(2,store);const b=newRun("free","survival");saveGame(b,store);b.time=9;saveGame(b,store);
  assert.equal(clearGame(store),true);assert.equal(loadGame(store),null);assert.ok(loadGame(store,1));
});
test("terminal snapshot and backup are scoped to active slot",()=>{
  const store=db();saveGame(newRun("campaign","story"),store);selectSlot(2,store);
  const run=newRun("free","survival");saveGame(run,store);run.time=1;saveGame(run,store);
  while(!run.gameOver)applyInjury(run,100);
  saveGame(run,store);store.setItem(CURRENT_KEY+"-slot-2","broken");
  assert.equal(loadGame(store).gameOver,true);assert.equal(loadGame(store,1).gameOver,false);
});
