import {hasLineOfSight} from './survival.mjs';

// Find the last visible point on the in-game shot segment.
export function traceMiss(origin, direction, range, obstacles) {
  const length=Math.hypot(direction.x,direction.y);
  if (!length) return {...origin};
  const point=t=>({x:origin.x+direction.x*t/length,y:origin.y+direction.y*t/length});
  if (hasLineOfSight(origin,point(range),obstacles)) return point(range);
  let low=0, high=range;
  for(let i=0;i<10;i++) {
    const mid=(low+high)/2;
    if(hasLineOfSight(origin,point(mid),obstacles)) low=mid;
    else high=mid;
  }
  return point(low);
}
