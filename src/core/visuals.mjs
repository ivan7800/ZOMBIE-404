// Stable visual-only props; never mutate collision or saved gameplay state.
export function visualProps(size=26){
 const result=[];const taken=new Set();
 for(let y=2;y<size-2;y++)for(let x=2;x<size-2;x++){
  const n=(x*92821+y*68917+x*y*317)%101;
  const road=Math.abs(x-12)<=1||Math.abs(y-12)<=1||(y===6&&x>2&&x<23);
  const reserved=(x>=9&&x<=15&&y>=9&&y<=15)||[[5,6],[19,7],[20,21],[6,20],[21,4],[17,17],[21,16]].some(([a,b])=>Math.abs(x-a)<=2&&Math.abs(y-b)<=2);
  if(reserved||taken.has(`${x},${y}`))continue;
  if(road&&n===4){result.push({x,y,kind:'car',variant:(x+y)%4});taken.add(`${x},${y}`);}
  else if(road&&n===15)result.push({x,y,kind:'barrier',variant:0});
  else if(road&&n===26)result.push({x,y,kind:'lamp',variant:0});
  else if(!road&&n<9)result.push({x,y,kind:'rubble',variant:n});
 }
 return result;
}
export function nightIntensity(seconds){const phase=((seconds%360)+360)%360/360;return Math.max(0,Math.min(1,(Math.cos(phase*2*Math.PI)+.15)/1.15));}

// Four walking poses per direction; keep legacy frame ids for idle/attack.
export function actorAnimationFrame(back,moving,attack,phase=0){
 if(attack)return back?7:6;
 if(!moving)return back?3:0;
 const index=((Math.floor(Number.isFinite(phase)?phase:0)%4)+4)%4;
 return (back?[4,10,5,11]:[1,8,2,9])[index];
}
export function sceneryAccent(x,y){
 if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||y<0)return null;
 const n=(x*73+y*151+x*y*17)%47;
 return n<7?(x+y*3)%4:null;
}

// Environmental storytelling: scenery never changes collision, loot or saves.
const ROOM_DETAILS = {
 farmacia:{sign:"FARMÀCIA · GUÀRDIA",note:"Una persiana a medio cerrar. El turno de guardia quedó sin terminar.",objects:["paper","glass","medicine","paper"]},
 mercado:{sign:"QUEVIURES · OBERT",note:"La lista de la compra quedó junto a una caja vacía.",objects:["bottle","paper","basket","bottle"]},
 taller:{sign:"TALLER · NO PASSEU",note:"Un parte de reparación y herramientas olvidadas junto al coche.",objects:["tools","oil","paper","tools"]},
 central:{sign:"CENTRAL · AVARIES",note:"Los partes de averías se amontonan junto a las líneas cortadas.",objects:["cable","paper","cable","glass"]},
 laboratorio:{sign:"LABORATORI · ACCÉS RESTRINGIT",note:"Las etiquetas de las muestras siguen ordenadas. El cristal del pasillo no.",objects:["glass","medicine","paper","glass"]},
 repetidor:{sign:"REPETIDOR · PERILL",note:"Un esquema de conexiones y fusibles abandonados en el suelo.",objects:["cable","tools","paper","cable"]},
 evacuacion:{sign:"EVACUACIÓ · SORTIDA",note:"Maletas abiertas y formularios esperan a quienes no llegaron.",objects:["paper","basket","bottle","paper"]},
 hospital:{sign:"HOSPITAL · URGÈNCIES",note:"Las listas de triaje siguen abiertas. Alguien dejó las luces encendidas.",objects:["medicine","paper","glass","medicine"]},
 estacion:{sign:"ESTACIÓ · VIA 1",note:"El último billete lleva una fecha que nadie quiere recordar.",objects:["paper","basket","bottle","cable"]},
 casa:{sign:"CARRER DELS TIL·LERS · 7",note:"La mesa sigue puesta para cuatro. Hay una mochila escolar junto a la puerta.",objects:["paper","basket","bottle","medicine"]},
 masoveria:{sign:"CAN ROURE · MASOVERIA",note:"Las conservas llevan etiquetas del otoño de 1998.",objects:["basket","tools","bottle","paper"]},
 tunel:{sign:"GALERIA · MANTENIMENT",note:"Las marcas de tiza terminan en la galería cerrada.",objects:["cable","oil","tools","glass"]},
 fabrica:{sign:"FÀBRICA · ACCÉS RESTRINGIT",note:"La cadena de montaje se detuvo con el turno de noche dentro.",objects:["oil","tools","cable","glass"]},
 refugio_oculto:{sign:"FONT SECA · REFUGI",note:"Dos tazas y una manta. Alguien dejó provisiones para el siguiente viajero.",objects:["paper","basket","bottle","medicine"]},
 cementerio:{sign:"CEMENTIRI · SANT ROC",note:"Un registro de entierros termina en una página sin nombres.",objects:["tools","paper","oil","basket"]}
};
export function roomDetails(id){
 if(!Object.hasOwn(ROOM_DETAILS,id))return null;
 const r=ROOM_DETAILS[id];
 return {sign:r.sign,note:r.note,objects:[...r.objects]};
}
export function roomDecorations(id, room, width=9, height=7){
 const r=roomDetails(id);
 if(!r||!room)return [];
 const reserved=new Set([...room.obstacles,...room.supplies.map(o=>[o.x,o.y])].map(p=>p.join(",")));
 // Door corridor, enemy starting cells, supplies and walls stay readable.
 for(const p of [[4,4],[4,5],[4,6],[3,3],[6,4]])reserved.add(p.join(","));
 const candidates=[[1,2],[7,2],[1,4],[7,5],[3,1],[5,1],[2,4],[5,3]];
 return candidates.filter(([x,y])=>x>0&&y>0&&x<width-1&&y<height-1&&!reserved.has([x,y].join(",")))
 .slice(0,4).map(([x,y],i)=>({x,y,frame:r.objects[i%r.objects.length]}));
}
export function impactProfile(age,blast,reduced){
 const t=Math.max(0,Number.isFinite(age)?age:0);
 const lifetime=blast?0.65:3;
 return {alpha:Math.max(0,Math.min(1,1-t/lifetime)),radius:reduced?12:(blast?21:12)+Math.min(t,0.5)*(blast?140:30),count:reduced?5:blast?24:10,ring:blast&&!reduced&&t<0.35};
}

// Secret sites are not listed at long range, but are always physically reachable.
export function siteVisible(site,position){return !site.hidden || (!!position&&Math.hypot(site.x-position.x,site.y-position.y)<5);}
