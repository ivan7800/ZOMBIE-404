// Spatially bounded, direct-witness-only alerts. No hidden player position or saved AI state.
const CELL=2;
const valid=p=>Number.isFinite(p?.x)&&Number.isFinite(p?.y);
const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const dormant=z=>z.role==="sleeper"&&z.awake!==true;
const key=(x,y)=>x+","+y;
export const HORDE_RECRUIT_CAP=3;
export function buildHordeIndex(enemies){
 const cells=new Map();
 for(const z of enemies){
  if(!z.alive||!valid(z))continue;
  const k=key(Math.floor(z.x/CELL),Math.floor(z.y/CELL));
  const bucket=cells.get(k);if(bucket)bucket.push(z);else cells.set(k,[z]);
 }
 return cells;
}
export function hordeNeighbors(index,point,radius){
 if(!valid(point)||!Number.isFinite(radius)||radius<0||radius>8)return [];
 const result=[];
 for(let y=Math.floor((point.y-radius)/CELL);y<=Math.floor((point.y+radius)/CELL);y++)
  for(let x=Math.floor((point.x-radius)/CELL);x<=Math.floor((point.x+radius)/CELL);x++)
   for(const z of index.get(key(x,y))??[])if(z.alive&&gap(point,z)<=radius)result.push(z);
 return result;
}
export function recruitHorde(index,witness,observed,{directSight,now,hearing=1,intents,canHear}){
 if(!directSight||!witness?.alive||dormant(witness)||!valid(witness)||!valid(observed)||!Number.isFinite(now)||!Number.isFinite(hearing)||hearing<=0||typeof canHear!=="function")return [];
 const radius=Math.min(5.5,3.8*hearing);
 return hordeNeighbors(index,witness,radius)
  .filter(ally=>ally!==witness&&!dormant(ally)&&!((intents.get(ally)?.until??-Infinity)>now)&&canHear(witness,ally))
  .sort((a,b)=>gap(witness,a)-gap(witness,b)||String(a.id).localeCompare(String(b.id)))
  .slice(0,HORDE_RECRUIT_CAP)
  .map(ally=>({ally,intent:{phase:"alert",destination:{x:observed.x,y:observed.y},until:now+3.4,recalc:0}}));
}
