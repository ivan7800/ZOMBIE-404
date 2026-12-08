// All functions deterministic and independent from Phaser/Web Audio.
export const PALETTES = Object.freeze({
  fabrica:Object.freeze({floor:0x41494b,alternate:0x343b3c,wall:0x788681,fixture:0x62716c,accent:0xbba16d}),
  refugio_oculto:Object.freeze({floor:0x5e5742,alternate:0x494737,wall:0x968a6b,fixture:0x7d7254,accent:0xe1c48c}),
  casa:Object.freeze({floor:0x615448,alternate:0x504438,wall:0x97816c,fixture:0x897152,accent:0xe1bb80}),
  masoveria:Object.freeze({floor:0x575843,alternate:0x454935,wall:0x8c8969,fixture:0x7d7651,accent:0xc2b67d}),
  tunel:Object.freeze({floor:0x39464a,alternate:0x2d393c,wall:0x65777b,fixture:0x586465,accent:0x8ac2b8}),
  hospital:Object.freeze({floor:0x50625e,alternate:0x3f514f,wall:0x819890,fixture:0x607a72,accent:0xb6d5bd}),
  estacion:Object.freeze({floor:0x5a554a,alternate:0x49463d,wall:0x938775,fixture:0x7d735f,accent:0xd9bd80}),
  cementerio:Object.freeze({floor:0x494b3f,alternate:0x353c34,wall:0x818273,fixture:0x63664e,accent:0xa8aa7a}),
  farmacia: Object.freeze({floor:0x53615b,alternate:0x46554e,wall:0x829087,fixture:0x71968b,accent:0x9fd4b5}),
  mercado: Object.freeze({floor:0x645844,alternate:0x5a503e,wall:0x93846a,fixture:0x8e7047,accent:0xe5c17b}),
  taller: Object.freeze({floor:0x494b4c,alternate:0x3b4042,wall:0x737a7b,fixture:0x676d72,accent:0xd6a76b}),
  central: Object.freeze({floor:0x3e4e4b,alternate:0x344340,wall:0x6f8179,fixture:0x536d68,accent:0x8ed0bd}),
  laboratorio: Object.freeze({floor:0x4b4846,alternate:0x393d3c,wall:0x777a73,fixture:0x6f7772,accent:0xb7c87d}),
  repetidor: Object.freeze({floor:0x45463f,alternate:0x383b35,wall:0x777263,fixture:0x6d674e,accent:0xd7a360}),
  evacuacion: Object.freeze({floor:0x4c4944,alternate:0x3b3e3a,wall:0x77766c,fixture:0x686c64,accent:0xd88969})
});
export const SOUND_EVENTS = Object.freeze({
 ui:Object.freeze({wave:"sine",start:425,end:330,duration:.06,volume:.035}),
 horn:Object.freeze({wave:'sawtooth',start:175,end:169,duration:.36,volume:.085}),
 radio:Object.freeze({wave:'triangle',start:680,end:890,duration:.12,volume:.035}),
 shot:Object.freeze({wave:'sawtooth',start:180,end:48,duration:.14,volume:.16}),
 shotgun:Object.freeze({wave:'triangle',start:132,end:34,duration:.24,volume:.22}),
 carbine:Object.freeze({wave:'square',start:235,end:67,duration:.13,volume:.13}),
 blast:Object.freeze({wave:'triangle',start:95,end:30,duration:.44,volume:.23}),
 scream:Object.freeze({wave:'sawtooth',start:690,end:120,duration:.48,volume:.065}),
 melee:Object.freeze({wave:'triangle',start:110,end:48,duration:.12,volume:.12}),
 bite:Object.freeze({wave:'sawtooth',start:75,end:35,duration:.25,volume:.11}),
 loot:Object.freeze({wave:'sine',start:390,end:660,duration:.15,volume:.075}),
 door:Object.freeze({wave:'triangle',start:125,end:69,duration:.25,volume:.09}),
 heal:Object.freeze({wave:'sine',start:310,end:510,duration:.3,volume:.075}),
 switch:Object.freeze({wave:'sine',start:420,end:580,duration:.12,volume:.06}),
 step:Object.freeze({wave:'triangle',start:72,end:45,duration:.075,volume:.022}),
 danger:Object.freeze({wave:'sawtooth',start:98,end:51,duration:.38,volume:.07})
});
export function soundRecipe(name){return Object.hasOwn(SOUND_EVENTS,name)?SOUND_EVENTS[name]:null;}
export function interiorPalette(id){return PALETTES[id]??PALETTES.taller;}
export function lightStrength(time){const n=((time%360)+360)%360/360;return Math.max(.16,Math.min(.75,.39+.27*Math.cos(n*Math.PI*2)));}
export function flicker(time,seed=0){return .7+.3*(.5+.5*Math.sin(time*8.1+seed*19)*Math.sin(time*2.7+seed));}

// Dawn and dusk use the same sun cycle as enemy visibility and audio.
export function outdoorLight(time) {
  const phase = ((time % 360) + 360) % 360 / 360;
  const darkness = Math.max(0, Math.min(1, (0.54 - lightStrength(time)) / 0.4));
  const horizon = Math.max(0, 1 - Math.min(Math.abs(phase - 0.23), Math.abs(phase - 0.77)) / 0.13);
  return {
    tint: `rgb(${Math.round(8 + 49 * horizon)}, ${Math.round(27 + 4 * horizon)}, ${Math.round(49 - 9 * horizon)})`,
    shade: 0.08 + darkness * 0.52 + horizon * 0.08,
    haze: darkness * 0.15,
  };
}

export function beamEdge(origin, heading, reach, spread, blocked) {
  const edge = [];
  for (let ray = 0; ray <= 12; ray++) {
    const angle = heading + spread * (ray / 6 - 1);
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    let end = origin;
    for (let radius = 0.24; radius <= reach; radius += 0.24) {
      const point = { x: origin.x + dx * radius, y: origin.y + dy * radius };
      if (blocked.has(`${Math.floor(point.x)},${Math.floor(point.y)}`)) break;
      end = point;
    }
    edge.push(end);
  }
  return edge;
}


// Weather is a deterministic visual/audio layer. No saved schema or AI changes.
// Smooth transitions between four autumn fronts over twelve simulation minutes.
const FRONTS = [
  {name:"Lluvia", rain:0.62, fog:0.16, wind:0.44, cloud:0.55},
  {name:"Temporal", rain:1, fog:0.27, wind:0.9, cloud:0.82},
  {name:"Niebla", rain:0.05, fog:0.83, wind:0.12, cloud:0.47},
  {name:"Claro", rain:0, fog:0.06, wind:0.2, cloud:0.08},
];
export function weatherAt(seconds) {
  const t=Number.isFinite(seconds)?seconds:0;
  const phase=((t%720)+720)%720/180;
  const i=Math.floor(phase), a=FRONTS[i], b=FRONTS[(i+1)%FRONTS.length];
  const x=phase-i, m=x*x*(3-2*x);
  const mix=k=>a[k]+(b[k]-a[k])*m;
  return {name:x<0.5?a.name:b.name,rain:mix("rain"),fog:mix("fog"),wind:mix("wind"),cloud:mix("cloud")};
}
export function cinematicLight(seconds, enabled=true) {
  const base=outdoorLight(Number.isFinite(seconds)?seconds:0);
  const w=enabled?weatherAt(seconds):{fog:0,cloud:0};
  return {...base,shade:Math.min(0.7,base.shade+w.cloud*0.09),haze:Math.min(0.26,base.haze+w.fog*0.11)};
}
// Display-only grading. Never modify lightStrength(), stealth or the simulation clock.
export function nightPresentation(base,time,inside=false){
 const t=Number.isFinite(time)?time:102;
 const dark=inside?0:Math.max(0,Math.min(1,(.54-lightStrength(t))/.38));
 const shade=Math.max(0,Math.min(.62,base.shade-dark*.095));
 return {...base,shade,vignette:inside?.055:.035+dark*.07,lampPower:.16+dark*.66,playerFill:.48+dark*.12};
}

const ROOM_LIGHTS=Object.freeze({
  fabrica:{tint:"#202c2e",shade:0.54,haze:0.06,color:"#b9c9b8",accent:"#d7a367",power:0.58},
  refugio_oculto:{tint:"#312b20",shade:0.32,haze:0.025,color:"#edce95",accent:"#afc5a4",power:0.72},
  casa:{tint:"#33281e",shade:0.45,haze:0.04,color:"#edc591",accent:"#a8bbab",power:0.65},
  masoveria:{tint:"#2e2f21",shade:0.48,haze:0.05,color:"#dbc481",accent:"#b0c1a0",power:0.61},
  tunel:{tint:"#12252b",shade:0.57,haze:0.065,color:"#86b5b4",accent:"#d3a776",power:0.50},
  hospital:{tint:"#172d29",shade:0.46,haze:0.05,color:"#b1d6c6",accent:"#e3ce9f",power:0.63},
  estacion:{tint:"#30271d",shade:0.43,haze:0.055,color:"#dfba80",accent:"#b2c2ad",power:0.61},
  cementerio:{tint:"#202a21",shade:0.55,haze:0.06,color:"#b5b28a",accent:"#92b9b0",power:0.52},
  farmacia:{tint:"#142820",shade:0.37,haze:0.035,color:"#b9e8c9",accent:"#e7d0a1",power:0.69},
  mercado:{tint:"#29221b",shade:0.46,haze:0.045,color:"#e5b772",accent:"#a9bf98",power:0.60},
  taller:{tint:"#1b2730",shade:0.48,haze:0.055,color:"#e4b47b",accent:"#82b4c6",power:0.59},
  central:{tint:"#20202a",shade:0.51,haze:0.045,color:"#d28b68",accent:"#8fd3c4",power:0.56},
  laboratorio:{tint:"#152b32",shade:0.44,haze:0.055,color:"#92dcd7",accent:"#c6e4bb",power:0.72},
  repetidor:{tint:"#25202a",shade:0.53,haze:0.065,color:"#db996a",accent:"#98bfd3",power:0.55},
  evacuacion:{tint:"#282124",shade:0.49,haze:0.04,color:"#e5a078",accent:"#b0c6d2",power:0.63},
});
export function interiorLight(id){return {...(Object.hasOwn(ROOM_LIGHTS,id)?ROOM_LIGHTS[id]:ROOM_LIGHTS.taller)};}
export function shadowProfile(seconds, inside=false) {
  if(inside)return {dx:4,dy:3,alpha:0.26};
  const t=Number.isFinite(seconds)?seconds:0;
  const phase=((t%360)+360)%360/360;
  const sun=Math.max(0,Math.cos(phase*Math.PI*2));
  return {dx:Math.sin(phase*Math.PI*2)*(8+sun*11),dy:3+sun*5,alpha:Math.min(0.3,0.17+sun*0.13)};
}
export function weatherBudget(level, reduced, width, height, rain) {
  if(level==="off"||reduced||!Number.isFinite(rain)||rain<=0.04)return 0;
  const area=Math.max(0,Number.isFinite(width*height)?width*height:0);
  return Math.round(Math.min(level==="soft"?42:110, Math.max(12,area/12000))*Math.min(1,rain));
}
