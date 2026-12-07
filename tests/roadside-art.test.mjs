import test from 'node:test';
import assert from 'node:assert/strict';
import {paintVehicle,paintFieldVehicle,paintSupply,FIELD_VEHICLES,SUPPLY_KINDS} from '../src/art/roadsideArt.mjs';
function record(fn){const commands=[];fn(Object.fromEntries(['box','line','poly','slab'].map(k=>[k,(...a)=>commands.push([k,...a])])));return commands;}
function bounds(cmd){const [k,...a]=cmd;return k==='box'?[[a[1],a[2]],[a[1]+(a[3]??1)-1,a[2]+(a[4]??1)-1]]:k==='line'?[[a[1],a[2]],[a[3],a[4]]]:k==='poly'?a[1]:[[a[0]-a[2],a[1]-2*a[3]-a[4]],[a[0]+a[2],a[1]]];}
const frames=[...Array.from({length:8},(_,v)=>p=>paintVehicle(p,v)),...Array.from({length:4},(_,v)=>p=>paintVehicle(p,v*2,true)),...FIELD_VEHICLES.flatMap(id=>[false,true].map(used=>p=>paintFieldVehicle(p,id,used))),...SUPPLY_KINDS.flatMap(id=>[false,true].map(used=>p=>paintSupply(p,id,used)))];
test('30 existing frame slots, including medical alias',()=>assert.equal(frames.length,30));
test('all drawing commands are integer and inside the 64px atlas',()=>{for(const draw of frames)for(const cmd of record(draw))for(const [x,y] of bounds(cmd))assert.ok(Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&x<64&&y>=0&&y<64,JSON.stringify(cmd));});
test('vehicle headings and wrecks are deterministic and distinct',()=>{const a=frames.slice(0,12).map(draw=>{const c=record(draw);assert.deepEqual(c,record(draw));return JSON.stringify(c);});assert.equal(new Set(a).size,12);});
test('field vehicle identities and used states remain distinct',()=>assert.equal(new Set(frames.slice(12,18).map(draw=>JSON.stringify(record(draw)))).size,6));
test('all supplies keep distinct full and empty states, medical aliases match',()=>{for(const k of SUPPLY_KINDS)assert.notDeepEqual(record(p=>paintSupply(p,k,false)),record(p=>paintSupply(p,k,true)));for(const used of [false,true])assert.deepEqual(record(p=>paintSupply(p,'medicine',used)),record(p=>paintSupply(p,'med',used)));});
test('invalid sprite ids, headings and flags fail closed',()=>{assert.throws(()=>record(p=>paintVehicle(p,8)));assert.throws(()=>record(p=>paintVehicle(p,0,1)));assert.throws(()=>record(p=>paintFieldVehicle(p,'unknown',false)));assert.throws(()=>record(p=>paintSupply(p,'__proto__',false)));});
