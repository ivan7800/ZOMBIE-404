// Eye light is painted into alternate native actor cells, never drawn above world occluders.
export const EYE_PALETTES=Object.freeze({
 walker:["#a44138","#ffb28a","#ff4534"],runner:["#ba5032","#ffca86","#ff6935"],screecher:["#b43d40","#ffb1a3","#ff3e42"],
 lurker:["#993f43","#ff9c88","#f42d41"],sleeper:["#943a35","#ffab91","#f43d32"],crawler:["#aa4439","#ffad78","#f64932"],
 tracker:["#b0593b","#ffd18e","#fb7841"],armored:["#a94e37","#ffb77d","#ff5333"],patient_zero:["#bc4754","#ffddae","#ff3452"],brute:["#a34431","#ffad68","#ff502a"]
});
const rear=new Set([3,4,5,7,10,11,12]);
export function eyePoints(id,frame){
 if(!Object.hasOwn(EYE_PALETTES,id)||!Number.isInteger(frame)||frame<0||frame>12)return [];
 if(id==="crawler")return [[41,44]];
 if(rear.has(frame))return [];
 const heavy=["brute","armored","patient_zero"].includes(id);
 const bob=[1,2,4,5,8,9,10,11].includes(frame)?1:0;
 const x=heavy?17:id==="runner"?21:18,y=(heavy?5:id==="lurker"?16:id==="runner"?10:7)+bob+8;
 return [[x+8,y],[x+13,y]];
}
export function eyeFrame(id,frame,level){
 const base=id+":"+frame;
 return (level===1||level===2)&&eyePoints(id,frame).length?base+":eyes"+level:base;
}
const finite=(x,d=0)=>Number.isFinite(x)?x:d;
const clamp=x=>Math.max(0,Math.min(1,finite(x)));
export function eyeLevel({visible,range,shade,fog=0,rain=0,time=0,seed=0,reduced=false,lighting="full",dormant=false}){
 if(!visible||dormant||!Number.isFinite(range)||range<0||range>8)return 0;
 const darkness=lighting==="off"?0:clamp(shade)*(lighting==="soft"?.58:1);
 const pulse=reduced?0:Math.sin(finite(time)*1.3+finite(seed)*.7)*.035;
 const score=darkness-clamp(fog)*.14-clamp(rain)*.04-range*.012+pulse;
 return score>=.35?2:1;
}
export function colorEyes(grid,id,frame,level){
 if(level!==1&&level!==2)return grid;
 const p=eyePoints(id,frame),palette=EYE_PALETTES[id];
 for(const [x,y] of p){
  if(grid[y]?.[x]!==null&&grid[y]?.[x]!==undefined)grid[y][x]=palette[level-1];
  if(level===2&&grid[y+1]?.[x]!==null&&grid[y+1]?.[x]!==undefined)grid[y+1][x]=palette[2];
 }
 return grid;
}
