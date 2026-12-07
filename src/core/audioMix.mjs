// Original sparse score and bounded audio controls. No external media or network.
export const MIX_DEFAULTS=Object.freeze({music:.45,ambience:.8,effects:1});
export function clampAudio(value,fallback=0){return typeof value==="number"&&Number.isFinite(value)?Math.max(0,Math.min(1,value)):fallback;}
export function normalizeMix(value){const x=value&&typeof value==="object"?value:{};return {music:clampAudio(Object.hasOwn(x,"music")?x.music:undefined,MIX_DEFAULTS.music),ambience:clampAudio(Object.hasOwn(x,"ambience")?x.ambience:undefined,MIX_DEFAULTS.ambience),effects:clampAudio(Object.hasOwn(x,"effects")?x.effects:undefined,MIX_DEFAULTS.effects)};}
export function nextMusicMode(previous,tension,inside,night){
 const t=clampAudio(tension);if(t>=.62||(previous==="threat"&&t>=.40))return "threat";
 if(t>=.25||(previous==="dread"&&t>=.15)||night)return "dread";
 return inside?"shelter":"valley";
}
const CUES=Object.freeze({
 shelter:{notes:[50,null,57,null,53,null,48,null],interval:1.75,volume:.028,duration:1.6},
 valley:{notes:[38,null,45,null,41,null,43,null],interval:1.60,volume:.032,duration:1.4},
 dread:{notes:[38,null,44,41,null,45,36,null],interval:1.15,volume:.034,duration:1.05},
 threat:{notes:[38,38,44,38,41,38,36,null],interval:.57,volume:.045,duration:.48}
});
export function musicCue(mode,step){
 const p=Object.hasOwn(CUES,mode)?CUES[mode]:CUES.valley;
 const n=Number.isFinite(step)?Math.floor(step):0,i=((n%p.notes.length)+p.notes.length)%p.notes.length,midi=p.notes[i];
 return {frequency:midi===null?null:440*2**((midi-69)/12),interval:p.interval,duration:p.duration,volume:p.volume};
}
export function stereoPan(sourceX,listenerX,range=320){if(![sourceX,listenerX,range].every(Number.isFinite)||range<=0)return 0;return Math.max(-1,Math.min(1,(sourceX-listenerX)/range));}
const VARIANTS=Object.freeze({
 "step-indoor":Object.freeze({base:"step",pitch:1.7,gain:1}),
 "step-road":Object.freeze({base:"step",pitch:1.25,gain:.9}),
 "step-grass":Object.freeze({base:"step",pitch:.72,gain:.75}),
 reload:Object.freeze({base:"door",pitch:2.5,gain:1}),
 engine:Object.freeze({base:"bite",pitch:.68,gain:.3})
});
export function effectVariant(name){return Object.hasOwn(VARIANTS,name)?VARIANTS[name]:{base:name,pitch:1,gain:1};}
