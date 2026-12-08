import test from 'node:test';
import assert from 'node:assert/strict';
import {requests,takeRequest,availability,interactRequest,requestPoint,prepareRequests} from '../src/core/requests.mjs';
import {newRun,prepareRun} from '../src/core/expedition.mjs';
import {generateWorld} from '../src/core/world.mjs';
import {interiorBlocked} from '../src/core/interiors.mjs';
import {gridRoute} from '../src/core/survival.mjs';

test('twenty optional stories, two outcomes each, reachable locations and reload at every step',()=>{
  assert.equal(new Set(requests.map(q=>q.id)).size,20);
  for(const q of requests) for(const option of [0,1]) {
    let s=newRun('free','story');
    assert.ok(takeRequest(s,q.id));assert.equal(takeRequest(s,q.id),false);
    for(const step of q.steps) {
      const inside=step.site;
      const target=requestPoint(s);
      assert.ok(target);
      const blocked=inside?interiorBlocked(inside):generateWorld().blocked;
      assert.ok(gridRoute(inside?{x:4.5,y:5.5}:{x:12,y:12},step,blocked,inside?9:34,inside?7:34),q.id);
      s.inside=inside?{siteId:inside,x:step.x,y:step.y}:null;
      if(!inside) Object.assign(s.player,{x:step.x,y:step.y});
      const c={visible:()=>true,threat:false,noise:0};
      if(step.requirement==='clear') assert.equal(interactRequest(s,{...c,threat:true}).ok,false);
      if(step.requirement==='quiet') assert.equal(interactRequest(s,{...c,noise:5}).ok,false);
      if(step.requirement==='dial') assert.equal(interactRequest(s,c,1).ok,false);
      if(['scrap','fuelcan','bandage'].includes(step.requirement)) s.community.survivors[0].inventory.items[step.requirement]=1;
      assert.equal(interactRequest(s,c,0).ok,true,q.id);
      s=prepareRun(structuredClone(s));
    }
    const c={visible:()=>true,noise:0,threat:false};
    assert.equal(interactRequest(s,c).choose.length,2);
    assert.ok(interactRequest(s,c,option).ok);
    assert.equal(s.requests.completed[q.id],option);
    assert.equal(takeRequest(s,q.id),false);
  }
});
test('future acts and invalid saved requests',()=>{
  const s=newRun('campaign','story');
  assert.equal(availability(s,requests.find(q=>q.id==='amanecer')),false);
  assert.deepEqual(prepareRequests({active:'oops',step:80,completed:{broken:1}}),{active:null,step:0,completed:{}});
});
