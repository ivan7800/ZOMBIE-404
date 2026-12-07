import {HD_VEHICLES} from "./hdVehicleArt.mjs";
import {HD_FIXTURE_IDS} from "./hdInteriorArt.mjs";
import {HD_BUILDINGS} from "./hdArchitecture.mjs";
// Native 128px art for small environmental props; logical footprint remains 64px.
export const HD_WORLD_ATLAS="valles-1998-hd";
export const HD_CELL=128;
export const HD_DENSITY=2;
export const HD_DETAILS=Object.freeze(["paper","glass","medicine","bottle","basket","tools","oil","cable"]);
export function worldArtSpec(frame,legacyKey,logicalScale){
 const hd=typeof frame==="string"&&((frame.startsWith("detail:")&&HD_DETAILS.includes(frame.slice(7)))||(frame.startsWith("building:")&&Object.hasOwn(HD_BUILDINGS,frame.slice(9)))||HD_FIXTURE_IDS.includes(frame)||HD_VEHICLES.includes(frame));
 return {key:hd?HD_WORLD_ATLAS:legacyKey,scale:logicalScale/(hd?HD_DENSITY:1)};
}
export function hdDetailPixels(kind){
 if(!HD_DETAILS.includes(kind))throw new RangeError("Invalid HD detail");
 const g=Array.from({length:HD_CELL},()=>Array(HD_CELL).fill(null));
 const box=(c,x,y,w=1,h=1)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){if(i<0||j<0||i>=HD_CELL||j>=HD_CELL)throw RangeError("HD pixel out of cell");g[j][i]=c;}};
 const line=(c,x,y,X,Y,w=1)=>{let dx=Math.abs(X-x),dy=-Math.abs(Y-y),sx=x<X?1:-1,sy=y<Y?1:-1,e=dx+dy;for(;;){box(c,x,y,w,w);if(x===X&&y===Y)break;const n=2*e;if(n>=dy){e+=dy;x+=sx;}if(n<=dx){e+=dx;y+=sy;}}};
 const poly=(c,pts)=>{for(let y=Math.min(...pts.map(p=>p[1]));y<Math.max(...pts.map(p=>p[1]));y++){const edges=[];for(let i=0;i<pts.length;i++){const [x1,y1]=pts[i],[x2,y2]=pts[(i+1)%pts.length];if((y1>y+.5)!==(y2>y+.5))edges.push(x1+(x2-x1)*(y+.5-y1)/(y2-y1));}edges.sort((a,b)=>a-b);for(let i=0;i<edges.length;i+=2){const left=Math.ceil(edges[i]-.5),right=Math.ceil(edges[i+1]-.5);if(right>left)box(c,left,y,right-left);}}};
 const shadow=(pts)=>poly("#202723",pts);
 switch(kind){
 case "paper":
  shadow([[43,96],[63,84],[85,94],[66,104]]);
  poly("#897f62",[[49,91],[63,83],[80,91],[65,101]]);
  poly("#c6b995",[[49,89],[62,81],[80,89],[65,98]]);
  line("#e0cba1",50,89,62,82);line("#a79874",63,83,77,89);
  for(let i=0;i<5;i++)line("#776f59",53+i*2,88+i,62+i*2,92+i);
  poly("#ddd0aa",[[43,97],[51,91],[61,95],[53,101]]);
  poly("#7d7969",[[46,97],[51,94],[57,96],[52,99]]);
  box("#9c624a",65,88);box("#786b53",71,93);break;
 case "glass":
  for(const [x,y] of [[43,94],[54,86],[61,98],[70,92],[78,97],[82,86]]){
   shadow([[x,y+3],[x+8,y-2],[x+5,y+5]]);
   poly("#42615e",[[x,y],[x+7,y-5],[x+4,y+4]]);
   poly("#779e94",[[x+1,y],[x+6,y-4],[x+4,y+1]]);
   line("#c1d5bc",x+1,y,x+6,y-4);box("#a8c0ad",x+4,y+1);
  }break;
 case "medicine":
  shadow([[47,96],[63,83],[83,92],[68,102]]);
  poly("#728479",[[51,89],[64,81],[81,90],[67,98]]);
  poly("#c3c4a4",[[51,87],[64,79],[81,88],[67,96]]);
  poly("#b26a53",[[62,84],[65,82],[68,84],[65,86],[71,89],[68,91],[62,88],[59,90],[56,88],[59,86]]);
  for(let i=0;i<3;i++)line("#879481",68+i,85+i,73+i,87+i);
  poly("#a8ae8f",[[46,96],[52,92],[59,95],[53,99]]);
  for(let i=0;i<3;i++)box("#e0d2af",49+i*3,95,2);
  box("#a67e52",72,98,6,2);box("#dfc89f",72,97,5);break;
 case "bottle":
  for(const [x,y,c] of [[49,94,"#738e74"],[70,97,"#4f7564"]]){
   shadow([[x-2,y+2],[x+11,y-7],[x+14,y-2],[x+1,y+5]]);
   poly(c,[[x,y],[x+1,y-4],[x+10,y-9],[x+13,y-8],[x+14,y-5],[x+3,y+3]]);
   line("#a1ba92",x+2,y-3,x+10,y-7);line("#354e43",x+2,y+2,x+12,y-4);
   poly("#a8a17b",[[x+5,y-3],[x+8,y-5],[x+10,y-2],[x+7,y]]);
   line("#d0b98b",x+12,y-8,x+14,y-7,2);box("#e4d3a8",x+13,y-8);
  }break;
 case "basket":
  shadow([[43,94],[63,83],[85,94],[65,105]]);
  poly("#594936",[[44,91],[63,80],[83,91],[79,98],[65,105],[48,98]]);
  poly("#a18353",[[44,91],[63,80],[83,91],[64,102]]);
  poly("#554637",[[49,91],[63,83],[78,91],[64,99]]);
  for(let i=0;i<7;i++){line("#b49863",48+i*4,93+Math.floor(i/2),48+i*4,98+Math.floor(i/2));}
  line("#c6a872",45,91,64,101,2);line("#9d7c4c",64,101,82,91,2);
  for(let i=0;i<6;i++)line("#8b7048",52+i*3,89,52+i*3,94);
  line("#ba9d65",56,89,61,83);line("#ba9d65",61,83,70,88);break;
 case "tools":
  line("#303b38",49,97,72,86,5);line("#8d9c92",49,95,69,85,3);
  line("#c5c6a9",50,94,69,85);poly("#9ea99d",[[66,84],[71,80],[76,82],[74,87],[70,89],[67,87]]);
  poly("#303c37",[[71,82],[73,83],[71,85],[69,84]]);
  line("#6d4a36",62,99,79,94,4);line("#b77c50",63,98,77,94,2);
  line("#9da9a0",79,93,84,91,2);box("#c7cbb0",83,90,2);break;
 case "oil":
  poly("#222e2e",[[41,95],[47,89],[56,86],[69,87],[76,90],[85,96],[68,104],[50,101]]);
  poly("#364543",[[45,95],[56,89],[68,90],[79,95],[67,101],[52,99]]);
  poly("#455754",[[51,94],[59,90],[66,91],[62,95],[55,96]]);
  line("#829085",50,94,58,91);line("#5d7974",65,100,75,95);
  for(const [x,y] of [[44,98],[47,101],[82,98],[87,94],[56,103]])box("#283634",x,y,2,1);break;
 case "cable":
  line("#192521",44,94,55,85,4);line("#192521",55,85,70,95,4);line("#192521",70,95,80,87,4);
  line("#9c8256",45,93,55,86);line("#6f6850",56,86,70,95);line("#a99161",71,94,79,88);
  poly("#a59469",[[78,86],[83,83],[88,86],[83,90]]);
  line("#605b46",83,89,87,87);line("#aeb39c",87,84,90,83);line("#aeb39c",87,86,90,85);
  box("#807b60",56,88);box("#be9d61",65,92);break;
 }
 return g;
}
export function paintHDDetail(ctx,kind){
 const g=hdDetailPixels(kind);
 for(let y=0;y<HD_CELL;y++)for(let x=0;x<HD_CELL;){const c=g[y][x];let end=x+1;while(end<HD_CELL&&g[y][end]===c)end++;if(c!==null){ctx.fillStyle=c;ctx.fillRect(x,y,end-x,1);}x=end;}
}
