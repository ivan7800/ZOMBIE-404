// Discrete social decisions, saved in the community. No wall-clock progression.
import {ensurePeople,bond} from "./people.mjs";
import {inventoryFor} from "./survival.mjs";
import {BASE} from "./community.mjs";
const clamp=n=>Math.max(0,Math.min(100,n));
const has=(obj,key)=>Object.hasOwn(obj??{},key);
const RECRUITS=Object.freeze({
 elisenda:{name:"Elisenda",skill:"Sanitaria",hp:82,fatigue:20,xp:20,food:2,medicine:1,materials:0,description:"Ha puesto a salvo a su compañero. Busca una enfermería estable."},
 miquel:{name:"Miquel",skill:"Ferroviario",hp:86,fatigue:24,xp:20,food:2,medicine:0,materials:2,description:"Está dispuesto a abandonar su campamento si hay un lugar donde reparar las herramientas."}
});
const QUESTS=Object.freeze({
 aina:{title:"Una mano tendida",detail:"Completa el encuentro con Elisenda.",ready:s=>s.fieldEvents.includes("elisenda")},
 pau:{title:"Volver a la carretera",detail:"Construye el taller y conserva el coche al 80% o más.",ready:s=>s.community.facilities.workshop>=1&&s.vehicle.condition>=80},
 laia:{title:"Más allá del mapa",detail:"Recupera un suministro del refugio de Font Seca.",ready:s=>s.interiors.refugio_oculto?.taken.length>0}
});
export function ensureSocial(c){
 const old=c.socialDays&&typeof c.socialDays==="object"?c.socialDays:{};
 c.socialDays=Object.fromEntries(c.survivors.filter(p=>Number.isInteger(old[p.id])&&old[p.id]>=1&&old[p.id]<=c.day).map(p=>[p.id,old[p.id]]));
 c.personalQuests=Object.keys(QUESTS).filter(id=>Array.isArray(c.personalQuests)&&c.personalQuests.includes(id));
 return c;
}
const atBase=s=>!s.gameOver&&!s.inside&&!s.vehicle.driving&&Math.hypot(s.player.x-BASE.x,s.player.y-BASE.y)<2.5;
export function socialStatus(c,p){
 const active=c.survivors[c.active];
 if(!p?.alive||!active?.alive||p===active)return {available:false,conflict:false,bond:0};
 const value=bond(c,active,p),conflict=value<40||Math.max(active.stress??20,p.stress??20)>=70;
 return {available:c.socialDays?.[p.id]!==c.day&&c.socialDays?.[active.id]!==c.day,conflict,bond:value};
}
export function socialDecision(s,id,choice){
 const c=s.community,p=c.survivors.find(x=>x.id===id),active=c.survivors[c.active];
 if(!atBase(s))return {ok:false,message:"Regresa a Can Lluc."};
 ensurePeople(c);ensureSocial(c);
 const status=socialStatus(c,p);
 if(!status.available)return {ok:false,message:"No podéis mantener otra conversación significativa hoy."};
 if(!["listen","mediate","discipline"].includes(choice)||status.conflict!==(choice!=="listen"))return {ok:false,message:"Esa respuesta no corresponde al estado actual."};
 if(choice==="mediate"&&c.resources.food<1)return {ok:false,message:"Necesitas una ración del almacén para compartir."};
 const key=[active.id,p.id].sort().join(":");
 if(choice==="mediate"){
  c.resources.food--;c.relationships[key]=clamp(status.bond+12);
  p.stress=clamp(p.stress-12);active.stress=clamp(active.stress-8);
  p.trust=clamp(p.trust+6);active.trust=clamp(active.trust+3);c.morale=clamp(c.morale+3);
 }else if(choice==="discipline"){
  c.relationships[key]=clamp(status.bond-5);p.trust=clamp(p.trust-4);
  p.stress=clamp(p.stress+5);active.stress=clamp(active.stress+2);
 }else{
  c.relationships[key]=clamp(status.bond+4);p.stress=clamp(p.stress-5);active.stress=clamp(active.stress-3);p.trust=clamp(p.trust+2);
 }
 c.socialDays[active.id]=c.day;c.socialDays[p.id]=c.day;
 const message=choice==="mediate"?"Compartís una ración y habláis hasta recuperar la calma.":choice==="discipline"?"Impones el orden sin gastar provisiones. La tensión continúa.":"Escuchas a "+p.name+". El vínculo se fortalece.";
 c.logs.push("Día "+c.day+": "+active.name+" y "+p.name+" · "+message);
 return {ok:true,message};
}
export function recruitOptions(s){
 return Object.entries(RECRUITS).filter(([id])=>s.fieldEvents.includes(id)&&!s.community.survivors.some(p=>p.id===id)).map(([id,p])=>({
  id,...p,available:s.community.day>=3&&s.community.resources.food>=p.food&&s.community.resources.medicine>=p.medicine&&s.community.resources.materials>=p.materials
 }));
}
export function recruitContact(s,id){
 if(!atBase(s)||!has(RECRUITS,id))return {ok:false,message:"No puedes acoger a esa persona aquí."};
 const c=s.community,p=recruitOptions(s).find(x=>x.id===id);
 if(!p?.available)return {ok:false,message:"Requiere el encuentro completado, día 3 y suministros suficientes."};
 for(const k of ["food","medicine","materials"])c.resources[k]-=p[k];
 c.survivors.push({id,name:p.name,skill:p.skill,hp:p.hp,fatigue:p.fatigue,xp:p.xp,alive:true,bleed:0,infection:0,loaded:0,inventory:inventoryFor(p.skill),job:"rest",trust:60,stress:25});
 ensurePeople(c);ensureSocial(c);c.morale=clamp(c.morale+4);
 const message=p.name+" se une a Can Lluc. Ahora necesita una ración diaria como los demás.";
 c.logs.push("Día "+c.day+": "+message);return {ok:true,message};
}
export function skillRank(p){return p.xp>=90?"Veterano":p.xp>=30?"Experimentado":"Aprendiz";}
export function personalGoal(s,id){
 const q=has(QUESTS,id)?QUESTS[id]:null,p=s.community.survivors.find(x=>x.id===id);
 return q&&p?.alive?{title:q.title,detail:q.detail,claimed:s.community.personalQuests?.includes(id)??false,ready:q.ready(s)}:null;
}
export function claimPersonalGoal(s,id){
 if(!atBase(s))return {ok:false,message:"Regresa a Can Lluc."};
 const c=s.community;ensureSocial(c);const q=personalGoal(s,id);
 if(!q||q.claimed||!q.ready)return {ok:false,message:"Recuerdo no disponible."};
 const p=c.survivors.find(x=>x.id===id);p.xp=Math.min(9999,p.xp+12);p.trust=clamp(p.trust+8);p.stress=clamp(p.stress-8);c.personalQuests.push(id);
 const message=p.name+" · "+q.title+" · +12 XP.";c.logs.push(message);return {ok:true,message};
}
