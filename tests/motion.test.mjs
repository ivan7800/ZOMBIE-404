import test from 'node:test';
import assert from 'node:assert/strict';
import {travel,followAxis,radialStick} from '../src/core/motion.mjs';

test('60 s with reversals, diagonals and release at four simulation cadences', () => {
  const traces = [30,60,120,144].map(fps => {
    let x=0, y=0, vx=0, vy=0, camera=0, distance=0;
    for (let frame=0; frame<60*fps; frame++) {
      const t=frame/fps;
      const direction=t<20?1:t<40?-1:0;
      const dx=travel(vx,direction*3.7/Math.sqrt(2),1/fps);
      const dy=travel(vy,direction*3.7/Math.sqrt(2),1/fps);
      x+=dx.distance; y+=dy.distance; vx=dx.velocity; vy=dy.velocity;
      distance+=Math.hypot(dx.distance,dy.distance);
      const next=followAxis(camera,x*48,1/fps,12,3);
      assert.ok(Math.abs(next-camera)<4.4);
      camera=next;
    }
    assert.ok(Math.hypot(x,y)<1e-8);
    return distance;
  });
  assert.ok(Math.max(...traces)-Math.min(...traces)<0.02);
});
test('stick drift, partial deflection and diagonal maximum',()=>{
  assert.deepEqual(radialStick(.08,-.09),{x:0,y:0});
  assert.ok(Math.abs(radialStick(.6,0).x-.5)<1e-9);
  assert.ok(Math.abs(Math.hypot(...Object.values(radialStick(1,1)))-1)<1e-9);
});
