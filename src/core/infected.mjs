// Role profiles are pure and independent of rendering and save storage.
const ROLES=Object.freeze({
 walker:Object.freeze({speed:1,sight:0,hearing:1,memory:2.8,damage:0,cooldown:1.45}),
 runner:Object.freeze({speed:1.55,sight:0,hearing:1,memory:2.8,damage:0,cooldown:0.9}),
 brute:Object.freeze({speed:0.78,sight:0,hearing:1,memory:2.8,damage:5,cooldown:1.45}),
 screecher:Object.freeze({speed:1,sight:0,hearing:1,memory:2.8,damage:0,cooldown:1.45}),
 lurker:Object.freeze({speed:0.64,sight:1,hearing:1,memory:2.8,damage:0,cooldown:1.45}),
 sleeper:Object.freeze({speed:1.08,sight:-0.45,hearing:1,memory:3.2,damage:0,cooldown:1.45}),
 crawler:Object.freeze({speed:0.66,sight:-0.8,hearing:1.15,memory:4.2,damage:-3,cooldown:1.8}),
 tracker:Object.freeze({speed:1.13,sight:-1.1,hearing:1.45,memory:5.2,damage:0,cooldown:1.45}),
});
export function normalizeRole(role){return Object.hasOwn(ROLES,role)?role:"walker";}
export function infectedProfile(role,distance=Infinity){
 const id=normalizeRole(role),p=ROLES[id];
 return {...p,speed:id==="lurker"&&distance<2.8?1.9:p.speed};
}
export function sleeping(enemy){return enemy.role==="sleeper"&&enemy.awake!==true;}
export function shouldWake(enemy,{distance,visible,heard,alerted=false}){
 return sleeping(enemy)&&(!!heard||!!alerted||(visible&&distance<2.25));
}
export function remotePatrolRole(index,day){
 return index>=6?(day>=4&&day%4===0?"tracker":day%3===0?"sleeper":day%3===1?"crawler":"runner"):null;
}
// Alerts require a direct witness; recipients cannot recursively amplify them.
export function nearbyAlert(source,ally,hearing,distance){
 return ally!==source&&ally.alive&&distance<Math.min(7,5.5*hearing);
}


// Intent state is ephemeral: no hidden player coordinates, no saved path pointers.
// A search has at most two local waypoints and a fixed deadline.
const SEARCH_OFFSETS=[[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,1],[-1,-1],[1,-1]];
const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function investigationTarget(anchor,id,step,blocked,width,height){
 const seed=[...String(id)].reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,0);
 const ax=Math.floor(anchor.x),ay=Math.floor(anchor.y);
 for(let i=0;i<SEARCH_OFFSETS.length;i++){
  const [dx,dy]=SEARCH_OFFSETS[(seed+step*3+i)%SEARCH_OFFSETS.length];
  const x=ax+dx,y=ay+dy;
  if(x>=0&&y>=0&&x<width&&y<height&&!blocked.has(x+","+y))return {x:x+.5,y:y+.5};
 }
 return null;
}
export function advanceInvestigation(intent,enemy,now,blocked,width,height){
 if(!intent||!Number.isFinite(now))return null;
 if(intent.phase==="siege")return gap(enemy,intent.destination)<.7||now>=intent.until?null:intent;
 if(intent.phase==="search"){
  if(now>=intent.until)return null;
  if(gap(enemy,intent.destination)>=.45)return intent;
  if((intent.searchStep??0)>=1)return null;
  const destination=investigationTarget(intent.anchor,enemy.id,1,blocked,width,height);
  return destination?{...intent,destination,searchStep:1,recalc:0,waypoint:null}:null;
 }
 if(now>=intent.until)return null;
 if(gap(enemy,intent.destination)>=.6)return intent;
 const anchor={...intent.destination};
 const destination=investigationTarget(anchor,enemy.id,0,blocked,width,height);
 return destination?{phase:"search",anchor,destination,searchStep:0,until:now+3.6,recalc:0,waypoint:null}:null;
}
// Quiet movement and darkness affect sight, independently of visual settings.
export function stealthVisibility({light,inside,lit,moving,sprint,driving,fog}){
 const base=inside?1:.66+Math.max(0,Math.min(1,light))*.4;
 const cover=inside?0:Math.min(.10,Math.max(0,fog)*.10);
 const quiet=!lit&&!driving&&!sprint?(moving?.025:.06):0;
 return Math.max(.60,base-cover-quiet);
}
export function movementNoise(moving,sprint,inside){
 return !moving?0:sprint?4.7:inside?1.35:0.85;
}
export function noiseLabel(noise){return noise>=6?"ALTO":noise>=2.5?"MEDIO":noise>0.15?"BAJO":"SILENCIO";}
export function groupSeparation(enemy,allies){
 let x=0,y=0;
 for(const other of allies){
  if(other===enemy||!other.alive||sleeping(other))continue;
  const d=gap(enemy,other);
  if(d>=.62)continue;
  if(d<.001){x+=String(enemy.id)<String(other.id)?-.15:.15;continue;}
  const weight=(.62-d)/.62;
  x+=(enemy.x-other.x)/d*weight;y+=(enemy.y-other.y)/d*weight;
 }
 const length=Math.hypot(x,y);
 return length>.35?{x:x*.35/length,y:y*.35/length}:{x,y};
}
