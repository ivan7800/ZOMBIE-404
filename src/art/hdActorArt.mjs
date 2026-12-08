import {colorEyes} from "./infectedEyes.mjs";
// Native 48 x 64 pixel actors. Preserve all 17 identities and 13 frame IDs.
export const ACTOR_WIDTH=48, ACTOR_HEIGHT=64, ACTOR_FRAMES=13, ACTOR_SCALE=1;
export const ACTOR_PALETTES=Object.freeze({"aina":["#264747","#4f8882","#a9c2a6","#583e33","#d0a284"],"pau":["#553d2d","#9d6a41","#d4ad68","#3a3129","#c29a77"],"laia":["#423449","#805669","#c08d96","#29232e","#d09a80"],"mar":["#334939","#72804b","#a8ab6e","#4c352b","#bc936b"],"nuria":["#343f54","#596b87","#a4b7bc","#49392e","#c79c7c"],"elisenda":["#394b48","#8baba0","#d2d7b6","#473830","#c39d82"],"miquel":["#504330","#8c794b","#c7b17b","#44392b","#bca184"],"walker":["#354438","#586d50","#879169","#3a3b2f","#a1a47b"],"runner":["#57362f","#955241","#c47855","#442e2c","#a79371"],"screecher":["#483037","#865667","#c5928e","#502a33","#cab58a"],"lurker":["#23363d","#376470","#6c9492","#252d40","#8da38e"],"sleeper":["#3c463d","#66745b","#969a76","#3c3b30","#b3a78a"],"crawler":["#473a31","#78604c","#b09a73","#3c322e","#a7a286"],"tracker":["#343f3b","#5c7669","#9cae92","#2b3c36","#b5aa88"],"armored":["#3c403b","#69716a","#a6ac9c","#353b36","#b6aa89"],"patient_zero":["#423334","#775b50","#b8a085","#3e2e2e","#b8ac84"],"brute":["#393743","#686572","#97917d","#2b272b","#a2a17f"]});
const STYLES={"aina":["bob","jacket"],"pau":["cap","work"],"laia":["long","coat"],"mar":["tied","vest"],"nuria":["short","radio"],"elisenda":["long","medical"],"miquel":["cap","tool"],"walker":["ragged","torn"],"runner":["short","runner"],"screecher":["ragged","scream"],"lurker":["hood","lurker"],"sleeper":["ragged","torn"],"crawler":["ragged","crawler"],"tracker":["hood","tracker"],"armored":["helmet","armor"],"patient_zero":["bald","mutated"],"brute":["bald","heavy"]};
const survivors=new Set(["aina","pau","laia","mar","nuria","elisenda","miquel"]);
const INK="#182326",BOOT="#313839",SOLE="#777264",BLOOD="#814940";
export function actorPixels(id,frame){
 if(!Object.hasOwn(ACTOR_PALETTES,id)||!Number.isInteger(frame)||frame<0||frame>=ACTOR_FRAMES)throw new RangeError("Invalid actor frame");
 const [dark,cloth,light,hair,skin]=ACTOR_PALETTES[id], [hairStyle,clothing]=STYLES[id],human=survivors.has(id), heavy=["brute","armored","patient_zero"].includes(id);
 const g=Array.from({length:ACTOR_HEIGHT},()=>Array(ACTOR_WIDTH).fill(null));
 const box=(c,x,y,w=1,h=1)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){if(i<0||i>=ACTOR_WIDTH||j<0||j>=ACTOR_HEIGHT)throw RangeError("Actor pixel out of cell "+id+":"+frame+" "+i+","+j);g[j][i]=c;}};
 const line=(c,x,y,X,Y,size=1)=>{let dx=Math.abs(X-x),dy=-Math.abs(Y-y),sx=x<X?1:-1,sy=y<Y?1:-1,e=dx+dy;for(;;){box(c,x,y,size,size);if(x===X&&y===Y)break;const n=2*e;if(n>=dy){e+=dy;x+=sx;}if(n<=dx){e+=dx;y+=sy;}}};
 const poly=(c,pts)=>{for(let y=Math.min(...pts.map(p=>p[1]));y<Math.max(...pts.map(p=>p[1]));y++){let e=[];for(let i=0;i<pts.length;i++){const [x1,y1]=pts[i],[x2,y2]=pts[(i+1)%pts.length];if((y1>y+.5)!==(y2>y+.5))e.push(x1+(x2-x1)*(y+.5-y1)/(y2-y1));}e.sort((a,b)=>a-b);for(let i=0;i<e.length;i+=2){const l=Math.ceil(e[i]-.5),r=Math.ceil(e[i+1]-.5);if(r>l)box(c,l,y,r-l);}}};
 const back=[3,4,5,7,10,11,12].includes(frame),attack=frame===6||frame===7;
 const step=({1:-4,2:4,4:-4,5:4,8:-2,9:2,10:-2,11:2})[frame]??0,bob=step===0?0:1;
 if(id==="crawler"||(id==="sleeper"&&frame===12)){
  const s=id==="crawler"?Math.sign(step)*2:0;
  poly(INK,[[3,52],[8,44],[23,43],[34,39],[43,42],[46,49],[43,56],[26,61],[7,60]]);
  poly(dark,[[5,52],[10,47],[23,47],[24,56],[11,58]]);
  poly(cloth,[[17,46],[27,41],[35,43],[34,54],[24,57]]);
  line(light,19,46,28,43,2);line(dark,21,51,29,53,2);
  poly(hair,[[34,39],[40,38],[45,42],[45,49],[40,51],[34,47]]);
  poly(skin,[[36,43],[44,42],[45,47],[41,50],[36,48]]);
  box(INK,41,44,2,2);box("#c7b38e",43,46,2);
  poly(dark,[[29,51],[34,49],[40+s,55],[39+s,59],[35+s,59]]);
  poly(skin,[[36+s,55],[44+s,55],[45+s,58],[38+s,60]]);
  line(light,10,51,15,49);line(BOOT,7,56,15,57,2);
  if(id==="crawler"){line(BLOOD,13,51,19,54,2);box("#ad7560",17,52,2);}
  return g;
 }
 const runner=id==="runner",lurker=id==="lurker",headY=(heavy?5:lurker?16:runner?10:7)+bob,headX=heavy?17:runner?21:18,torso=heavy?23:25+bob,sw=heavy?15:runner?10:11;
 // Rear leg is shorter in perspective; frame IDs remain compatible.
 for(const side of [1,-1]){
  const hip=24+side*6,dy=side===1?step:-step,foot=hip+side*Math.floor(Math.abs(step)/2),fy=58-(side===1?Math.max(0,dy):Math.max(0,-dy));
  poly(INK,[[hip-5,41],[hip+5,41],[hip+5,48],[foot+5,fy-3],[foot+6,fy],[foot+5,fy+2],[foot-5,fy+2],[foot-6,fy-4],[hip-5,48]]);
  poly(dark,[[hip-3,42],[hip+3,42],[hip+3,49],[foot+3,fy-5],[foot-3,fy-5],[hip-3,49]]);
  line(cloth,hip-3,44,foot-3,fy-7);line(INK,hip+2,49,foot+2,fy-6);
  poly(BOOT,[[foot-3,fy-5],[foot+4,fy-5],[foot+5,fy-1],[foot+3,fy+1],[foot-4,fy+1]]);
  line(SOLE,foot-4,fy,foot+3,fy);box("#a4a08b",foot-1,fy-3,2);
 }
 const shL=24-sw,shR=24+sw;
 poly(INK,[[shL-3,torso+3],[shL,torso-1],[19,torso-3],[30,torso-3],[shR,torso],[shR+3,torso+4],[shR,torso+15],[33,44],[16,45],[shL,torso+14]]);
 poly(dark,[[shL,torso+1],[19,torso-1],[30,torso-1],[shR,torso+2],[shR-2,torso+15],[31,43],[17,43],[shL+2,torso+13]]);
 poly(cloth,[[shL+3,torso+3],[20,torso],[30,torso],[shR-3,torso+3],[32,torso+13],[19,torso+14]]);
 line(light,shL+3,torso+3,20,torso+1,2);line(light,22,torso+1,30,torso+2);line(dark,30,torso+6,32,torso+13,2);
 // Arms bend through the walking cycle, with individual sleeves and visible hand contours.
 const leftY=torso+12+(step>0?1:0),rightY=attack?torso+5:torso+13+(step<0?1:0);
 poly(INK,[[shL,torso+2],[shL+5,torso+4],[shL+4,leftY],[shL+3,leftY+5],[shL-3,leftY+5],[shL-4,leftY]]);
 poly(cloth,[[shL,torso+4],[shL+3,torso+5],[shL+2,leftY],[shL-2,leftY]]);
 box(light,shL,torso+5,2,3);poly(skin,[[shL-2,leftY],[shL+3,leftY],[shL+2,leftY+4],[shL-2,leftY+4]]);
 const reach=attack?Math.min(43,shR+7):shR+1;
 poly(INK,[[shR-3,torso+3],[shR+2,torso+3],[reach+3,rightY-1],[reach+3,rightY+5],[reach-3,rightY+6],[shR-4,torso+10]]);
 poly(cloth,[[shR-2,torso+4],[shR+1,torso+4],[reach,rightY],[reach-1,rightY+3],[shR-3,torso+10]]);
 line(light,shR-1,torso+4,reach,rightY);poly(skin,[[reach-2,rightY],[reach+2,rightY],[reach+2,rightY+4],[reach-2,rightY+5]]);
 if(attack&&human){line(INK,reach-2,rightY-2,46,rightY-5,2);line("#a0a99b",reach,rightY-2,46,rightY-5);box("#343c39",reach,rightY,2,3);}
 box("#3d352c",17,41,15,3);box("#b4a07b",24,41,4,2);box(INK,25,42,2);
 if(human&&!back){
  line(dark,23,torso+1,23,39);line(light,24,torso+3,24,37);
  box(dark,18,torso+6,5,4);line(light,18,torso+6,22,torso+6);box("#948464",29,torso+7,4,4);
 }else if(human){
  poly(INK,[[18,torso+1],[29,torso+1],[33,torso+5],[31,torso+14],[18,torso+14],[15,torso+5]]);
  poly("#645b47",[[18,torso+3],[29,torso+3],[30,torso+12],[18,torso+12]]);
  line("#a28c64",19,torso+4,27,torso+4);line("#877555",18,torso+9,29,torso+9);box("#c2a678",22,torso+9,3,2);
 }
 // Neck and tapered head, independently drawn at native resolution.
 box(dark,headX+4,headY+15,7,4);
 poly(INK,[[headX+1,headY+3],[headX+5,headY],[headX+12,headY+1],[headX+16,headY+5],[headX+15,headY+13],[headX+10,headY+18],[headX+4,headY+15],[headX,headY+9]]);
 poly(hair,[[headX+1,headY+3],[headX+5,headY+1],[headX+12,headY+2],[headX+14,headY+5],[headX+12,headY+10],[headX+2,headY+10]]);
 if(back){
  poly(hair,[[headX+2,headY+4],[headX+13,headY+4],[headX+13,headY+13],[headX+10,headY+16],[headX+4,headY+14]]);
  line(light,headX+4,headY+5,headX+7,headY+3);box(skin,headX+6,headY+15,5,2);
 }else{
  poly(skin,[[headX+5,headY+6],[headX+14,headY+5],[headX+14,headY+12],[headX+10,headY+16],[headX+5,headY+13],[headX+3,headY+9]]);
  box(hair,headX+5,headY+5,7,2);box(skin,headX+3,headY+9,3,3);
  box(human?INK:BLOOD,headX+8,headY+8,2,2);box(human?INK:"#d3b88c",headX+13,headY+8,1,2);
  box("#d7b08d",headX+11,headY+11,2,2);line(hair,headX+8,headY+14,headX+11,headY+14);
 }
 if(hairStyle==="long"||hairStyle==="bob"||hairStyle==="tied"){poly(hair,[[headX-2,headY+4],[headX+3,headY+3],[headX+4,headY+13],[headX+(hairStyle==="long"?0:2),headY+(hairStyle==="long"?21:16)],[headX-2,headY+13]]);line("#826c50",headX,headY+5,headX+1,headY+13);}
 if(hairStyle==="tied"){box(hair,headX-3,headY+10,4,8);box("#a19b72",headX-2,headY+10,3);}
 if(hairStyle==="cap"){poly(dark,[[headX-1,headY+1],[headX+4,headY-3],[headX+13,headY-2],[headX+16,headY+2],[headX+16,headY+5],[headX,headY+5]]);line(light,headX+3,headY-1,headX+12,headY);box(dark,headX+10,headY+4,9,2);}
 if(hairStyle==="hood"){poly(dark,[[headX-3,headY+5],[headX+1,headY-2],[headX+12,headY-2],[headX+17,headY+4],[headX+15,headY+8],[headX+9,headY+3],[headX+3,headY+7],[headX+1,headY+17],[headX-3,headY+13]]);line(light,headX-1,headY+5,headX+3,headY+1);}
 if(hairStyle==="bald"){poly(skin,[[headX+2,headY+4],[headX+5,headY+1],[headX+12,headY+2],[headX+14,headY+5],[headX+7,headY+6]]);box("#907a60",headX+5,headY+3,4);}
 if(hairStyle==="helmet"){poly("#88928a",[[headX-2,headY+3],[headX+3,headY-2],[headX+12,headY-2],[headX+17,headY+4],[headX+16,headY+8],[headX-2,headY+8]]);line("#bec1a9",headX+3,headY,headX+12,headY+1);box(INK,headX+1,headY+7,15,3);}
 // Individual field equipment, not merely recolored identical silhouettes.
 if(human)switch(clothing){
 case "jacket":box("#c6baa0",26,torso+6,5,5);box("#875545",28,torso+7,2,2);break;
 case "work":line("#b09a6b",19,torso+3,19,torso+10,2);box("#9d8a60",27,torso+9,6,3);break;
 case "coat":line(light,18,torso+3,18,39,2);box("#a98f81",28,torso+9,3,3);break;
 case "vest":poly(dark,[[15,torso+2],[20,torso+2],[20,torso+12],[15,torso+11]]);line(light,16,torso+3,16,torso+9);break;
 case "radio":box("#293c3d",17,torso+5,7,9);box("#a8bd9e",19,torso+7,3,2);line("#6f8a86",18,torso+5,18,torso);break;
 case "medical":box("#d8d1b3",27,torso+5,6,6);box("#a95d4d",29,torso+5,2,6);box("#a95d4d",27,torso+7,6,2);break;
 case "tool":box("#7a674c",27,torso+10,6,4);line("#a7a795",29,torso+9,31,torso+6,2);break;
 }
 else{
  // Clothing tears and asymmetry differentiate infected roles without changing gameplay.
  line(INK,shL+3,torso+9,shL+5,torso+13,2);box(BLOOD,22,torso+7,4,5);box("#a2755b",25,torso+9,2,2);
  if(clothing==="armor"){poly("#66736b",[[12,torso],[35,torso],[37,torso+7],[32,torso+15],[15,torso+15],[11,torso+8]]);line("#b8c0aa",14,torso+2,33,torso+2,2);line("#394b43",15,torso+9,33,torso+9,3);}
  if(clothing==="mutated"){poly("#a19070",[[7,torso+3],[14,torso],[17,torso+6],[13,torso+13],[7,torso+11]]);line("#c0ab82",9,torso+4,12,torso+8,2);box("#81745e",34,torso+3,5,10);}
  if(clothing==="heavy"){line(light,shL-1,torso+5,shL+5,torso+5,2);box(dark,35,torso+8,5,4);}
  if(clothing==="scream"&&!back){box(INK,headX+8,headY+11,6,5);line("#c0ab92",headX+9,headY+11,headX+13,headY+11);}
  if(clothing==="tracker"){box("#344d46",headX-3,headY+3,4,8);box("#344d46",headX+14,headY+3,4,8);line("#98aa91",headX-2,headY+4,headX-2,headY+9);}
 }
 return g;
}
export function paintHDActor(ctx,id,frame,eyes=0){
 const g=colorEyes(actorPixels(id,frame),id,frame,eyes);
 for(let y=0;y<ACTOR_HEIGHT;y++)for(let x=0;x<ACTOR_WIDTH;){const c=g[y][x];let end=x+1;while(end<ACTOR_WIDTH&&g[y][end]===c)end++;if(c!==null){ctx.fillStyle=c;ctx.fillRect(x,y,end-x,1);}x=end;}
}
