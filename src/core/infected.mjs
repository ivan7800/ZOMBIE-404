// Role profiles are pure and independent of rendering and save storage.
const ROLES=Object.freeze({
 walker:Object.freeze({speed:1,sight:0,hearing:1,memory:2.8,damage:0,cooldown:1.45}),
 runner:Object.freeze({speed:1.55,sight:0,hearing:1,memory:2.8,damage:0,cooldown:0.9}),
 brute:Object.freeze({speed:0.78,sight:0,hearing:1,memory:2.8,damage:5,cooldown:1.45}),
 screecher:Object.freeze({speed:1,sight:0,hearing:1,memory:2.8,damage:0,cooldown:1.45}),
 lurker:Object.freeze({speed:0.64,sight:1,hearing:1,memory:2.8,damage:0,cooldown:1.45}),
 sleeper:Object.freeze({speed:1.08,sight:-0.45,hearing:1,memory:3.2,damage:0,cooldown:1.45}),
 crawler:Object.freeze({speed:0.66,sight:-0.8,hearing:1.15,memory:4.2,damage:-3,cooldown:1.8}),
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
 return index>=6?(day%3===0?"sleeper":day%3===1?"crawler":"runner"):null;
}
// Alerts require a direct witness; recipients cannot recursively amplify them.
export function nearbyAlert(source,ally,hearing,distance){
 return ally!==source&&ally.alive&&distance<Math.min(7,5.5*hearing);
}
