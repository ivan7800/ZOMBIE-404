import {INTERIOR_FIXTURES} from "./interiorArt.mjs";
// Native 128px furniture: family-specific silhouettes, projected surfaces and fine details.
export const HD_FIXTURE_IDS=Object.freeze(Object.entries(INTERIOR_FIXTURES).flatMap(([site,kinds])=>kinds.flatMap((kind,v)=>kind==="car"?[]:[`fixture:${site}:${v}`])));
const P={
 wood:["#372d25","#69533b","#97794e","#bd9c6a"],
 steel:["#2c3636","#485b57","#778982","#b3b8a4"],
 cloth:["#354039","#586b51","#8c9877","#b1b38c"],
 medical:["#394b48","#657f76","#a0b3a5","#d4d7bc"],
 electric:["#252d30","#424e4b","#65746c","#9ea99b"],
 rust:["#482f29","#7e4f37","#ad7b50","#c4a372"]
};
const DARK="#1e2826",PAPER="#c8b994",RED="#a95949",GREEN="#86b69b";
export function hdFixturePixels(site,v){
 if(!Object.hasOwn(INTERIOR_FIXTURES,site)||!Number.isInteger(v)||v<0||v>2||INTERIOR_FIXTURES[site][v]==="car")throw RangeError("Invalid HD fixture");
 const kind=INTERIOR_FIXTURES[site][v],id=Object.keys(INTERIOR_FIXTURES).indexOf(site),g=Array.from({length:128},()=>Array(128).fill(null));
 let seed=91+id*1979+v*379;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return(seed>>>12)%n;};
 const box=(c,x,y,w=1,h=1)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){if(i<0||i>=128||j<0||j>=128)throw RangeError("Fixture outside atlas "+site);g[j][i]=c;}};
 const line=(c,x,y,X,Y,size=1)=>{let dx=Math.abs(X-x),dy=-Math.abs(Y-y),sx=x<X?1:-1,sy=y<Y?1:-1,e=dx+dy;for(;;){box(c,x,y,size,size);if(x===X&&y===Y)break;const n=2*e;if(n>=dy){e+=dy;x+=sx;}if(n<=dx){e+=dx;y+=sy;}}};
 const poly=(c,pts,paint)=>{for(let y=Math.min(...pts.map(p=>p[1]));y<Math.max(...pts.map(p=>p[1]));y++){let e=[];for(let i=0;i<pts.length;i++){const [x1,y1]=pts[i],[x2,y2]=pts[(i+1)%pts.length];if((y1>y+.5)!==(y2>y+.5))e.push(x1+(x2-x1)*(y+.5-y1)/(y2-y1));}e.sort((a,b)=>a-b);for(let i=0;i<e.length;i+=2)for(let x=Math.ceil(e[i]-.5);x<Math.ceil(e[i+1]-.5);x++)box(paint?paint(x,y):c,x,y);}};
 const mod=(a,b)=>((a%b)+b)%b;
 const slab=(x,y,w,d,h,pal,material="solid")=>{
  const shade=(base,x,y)=>{if(material==="wood")return mod(x+2*y,9)===0?pal[0]:rand(14)===0?pal[3]:base;if(material==="cloth")return (x+y)%5===0?pal[2]:rand(19)===0?pal[3]:base;if(material==="metal")return mod(x-2*y,13)===0?pal[0]:rand(23)===0?pal[3]:base;return rand(19)===0?pal[2]:base;};
  poly(pal[1],[[x-w,y-d-h],[x,y-h],[x,y],[x-w,y-d]],(X,Y)=>shade(pal[1],X,Y));
  poly(pal[0],[[x,y-h],[x+w,y-d-h],[x+w,y-d],[x,y]],(X,Y)=>shade(pal[0],X,Y));
  poly(pal[2],[[x-w,y-d-h],[x,y-2*d-h],[x+w,y-d-h],[x,y-h]],(X,Y)=>shade(pal[2],X,Y));
  line(pal[3],x-w,y-d-h,x,y-h);line(pal[0],x,y-h,x+w,y-d-h);line(pal[0],x,y-h,x,y-1);
 };
 const foot=(x,y,h,pal=P.steel)=>{line(DARK,x,y,x,y-h,3);line(pal[2],x+1,y-1,x+1,y-h);box(pal[0],x-1,y,5,2);};
 const screen=(x,y,w=17,h=12)=>{box(DARK,x,y,w,h);box("#4c6a61",x+2,y+2,w-4,h-4);line("#819d8c",x+3,y+3,x+w-5,y+3);for(let i=5;i<h-1;i+=2)line("#648277",x+3,y+i,x+w-4,y+i);box(GREEN,x+w-4,y+h-3,2);};
 const label=(x,y,w=7)=>{box(PAPER,x,y,w,4);for(let i=1;i<w-1;i+=2)box("#7d735e",x+i,y+1,1,2);};
 const cross=(x,y,c)=>{box(c,x+3,y,3,9);box(c,x,y+3,9,3);};
 const topTable=(pal=P.wood,material="wood")=>{foot(46,90,25,pal);foot(82,90,25,pal);foot(64,100,23,pal);slab(64,78,24,11,4,pal,material);};
 const bed=(medical)=>{foot(44,91,15);foot(83,91,15);foot(64,100,15);slab(64,88,25,12,4,P.steel,"metal");slab(64,82,23,11,6,medical?P.medical:P.cloth,"cloth");poly("#c6c6a8",[[42,64],[52,59],[63,65],[53,71]]);line("#e1dbc1",43,64,52,60);line(P.cloth[0],54,72,73,81);line(P.cloth[3],55,71,74,80);};
 const cabinet=(pal,material)=>{slab(64,98,22,11,29,pal,material);for(let j=0;j<3;j++){const y=65+j*8;line(pal[0],44,y,64,y+10,3);line(pal[3],44,y-1,64,y+9);for(let i=0;i<4;i++){const x=46+i*4,Y=y+Math.floor(i/2)-5;if((id+i+j+v)%6===0)continue;const c=[PAPER,GREEN,"#a47750","#a96751"][(i+j+id)%4];box(c,x,Y,3,6);box(pal[0],x,Y+3,3);box(pal[3],x,Y,2);}}line(pal[0],64,69,64,96,2);line(pal[3],66,77,82,69);box(pal[3],71,85,4,2);};
 poly("#202723",[[35,98],[62,84],[93,98],[66,110]]);
 switch(kind){
 case "hospitalbed":case "cot":
  bed(kind==="hospitalbed");
  if(kind==="hospitalbed"){line(P.steel[3],85,91,85,49,2);line(P.steel[2],77,51,92,51,2);poly("#9db9a5",[[78,54],[84,54],[84,64],[80,67],[78,64]]);line("#b4cab6",79,55,79,63);line("#829a8d",81,66,76,76);line(P.steel[2],43,77,43,65,2);line(P.steel[2],43,65,55,71,2);}
  else{poly(P.cloth[1],[[54,70],[71,61],[84,68],[67,80]]);line(P.cloth[3],55,70,68,77);for(let i=0;i<4;i++)line(P.cloth[0],59+i*4,68+i,65+i*4,72+i);}break;
 case "sofa":
  slab(64,98,24,11,8,P.wood,"wood");slab(64,90,23,11,8,P.cloth,"cloth");slab(50,82,11,7,15,P.cloth,"cloth");slab(73,76,11,5,15,P.cloth,"cloth");line(P.cloth[0],60,73,64,86,2);line(P.cloth[3],55,78,62,81);poly("#a2a27e",[[51,70],[59,66],[66,70],[58,75]]);line("#d0c59b",52,70,59,67);line(P.cloth[0],72,74,79,70);box(P.wood[0],76,91,5,3);break;
 case "tv":
  slab(64,98,20,10,19,P.wood,"wood");slab(64,77,17,9,16,P.electric,"metal");screen(49,54,23,16);box(P.steel[3],74,60,4,4);box(DARK,75,61,2,2);for(let i=0;i<3;i++)line(P.electric[0],73,67+i*2,77,65+i*2);line(P.steel[3],62,44,52,33);line(P.steel[3],62,44,74,34);line(P.wood[0],45,84,64,93,2);box(PAPER,53,88,6,2);break;
 case "table":case "workbench":case "lab":case "counter":case "tools":
  topTable(kind==="table"?P.wood:kind==="lab"?P.medical:P.steel,kind==="table"?"wood":"metal");
  if(kind==="table"){poly(PAPER,[[46,67],[56,62],[65,67],[55,73]]);for(let i=0;i<3;i++)line("#847961",50+i*2,66+i,56+i*2,69+i);poly("#877452",[[69,64],[75,61],[79,64],[74,68]]);box("#b6a581",70,60,7,5);box("#514735",72,61,3,2);}
  else if(kind==="lab"){for(let i=0;i<4;i++){box("#537f78",47+i*5,58+i%2,4,10);box(P.medical[3],47+i*5,56+i%2,4,2);box("#91b5a5",48+i*5,60+i%2,1,6);}slab(78,70,7,4,9,P.medical,"metal");box(DARK,74,56,7,4);box(GREEN,75,57,4,2);}
  else if(kind==="counter"){slab(76,72,9,4,9,P.electric,"metal");screen(69,55,13,9);poly(PAPER,[[47,67],[57,62],[65,67],[55,73]]);line("#8f8167",51,66,58,70);}
  else{line(P.steel[3],46,66,60,72,3);poly(P.steel[2],[[58,69],[63,68],[66,72],[63,76],[58,74]]);line("#bc8d59",66,64,78,70,3);box(DARK,76,68,5,4);if(kind==="tools"){slab(54,68,9,4,7,P.rust,"metal");line(P.steel[3],49,57,58,57,2);box(DARK,50,59,8,2);}}
  break;
 case "cupboard":case "medical":case "pharmacy":case "shelves":case "produce":case "supplies":
  cabinet(kind==="medical"||kind==="pharmacy"?P.medical:kind==="shelves"?P.steel:P.wood,kind==="medical"||kind==="pharmacy"||kind==="shelves"?"metal":"wood");
  if(kind==="medical"){box(PAPER,70,77,13,11);cross(72,78,RED);}
  if(kind==="pharmacy"){box(P.medical[3],68,64,14,9);cross(71,64,GREEN);}
  if(kind==="produce"){for(let i=0;i<8;i++){const x=46+i*2,Y=79+Math.floor(i/3);box(["#9d7444","#838e50","#c29c61"][i%3],x,Y,3,3);box("#c0b27a",x,Y);}}
  if(kind==="supplies"){slab(82,98,9,4,9,P.rust,"wood");label(78,84);}
  if(kind==="cupboard"){line(P.wood[0],43,69,43,87,3);box(P.wood[3],57,81,4,2);}break;
 case "press":case "motor":case "centrifuge":case "pipes":
  slab(64,98,23,11,13,P.steel,"metal");
  if(kind==="press"){foot(47,83,27);foot(80,83,27);slab(64,59,22,11,6,P.rust,"metal");line(P.steel[2],63,56,63,76,5);line(P.steel[3],64,58,64,75);box(RED,74,69,7,5);box(DARK,74,72,7,2);label(49,83);}
  else if(kind==="motor"){slab(64,84,18,8,15,P.rust,"metal");for(let i=0;i<6;i++)line(DARK,49+i*4,67+i,49+i*4,77+i);box(P.steel[3],70,64,8,6);line(DARK,76,78,86,86,3);line(P.steel[3],77,78,86,85);label(54,86);}
  else if(kind==="centrifuge"){slab(64,84,16,8,11,P.medical,"metal");poly("#405b56",[[49,63],[64,54],[80,63],[64,72]]);poly("#6b8780",[[54,63],[64,57],[74,63],[64,69]]);line("#b4c5b0",50,63,64,55);box(GREEN,62,61,4,4);box(RED,74,71,4,3);screen(65,77,11,7);label(47,83);}
  else{for(let i=0;i<3;i++){line(P.steel[0],44+i*10,84,44+i*10,58,7);line(P.steel[3],45+i*10,83,45+i*10,59,2);line(P.steel[2],44+i*10,58,57+i*10,64,4);line(P.steel[3],44+i*10,58,57+i*10,64);}box(RED,59,63,9,5);line(P.rust[3],60,63,66,63);}
  break;
 case "monitor":case "rack":case "radio":case "console":case "tickets":
  slab(64,98,21,11,kind==="rack"?31:19,P.electric,"metal");
  if(kind==="rack"){for(let i=0;i<5;i++){line(DARK,45,59+i*7,64,69+i*7,4);box(i%2?GREEN:RED,48,62+i*7,3,2);box(P.steel[2],58,65+i*7,4,2);box(P.electric[3],46,59+i*7);}}
  else if(kind==="radio"){slab(64,78,16,9,9,P.steel,"metal");screen(52,65,15,7);for(let i=0;i<4;i++)box(DARK,69,65+i*2,5);line(P.steel[3],77,64,77,35,2);line(P.steel[3],77,35,84,32);box(RED,70,72,4,3);}
  else{screen(48,57,20,13);poly(P.steel[2],[[48,74],[60,68],[76,76],[63,83]]);for(let j=0;j<3;j++)for(let i=0;i<5;i++)box(DARK,52+i*3,73+j*2+Math.floor(i/2),2,1);if(kind==="monitor"){line(P.steel[2],80,92,80,54,3);screen(74,54,12,8);}if(kind==="tickets")label(70,80,9);}
  break;
 case "bench":
  foot(42,92,17);foot(83,92,17);slab(64,84,25,11,4,P.wood,"wood");line(P.wood[0],39,65,83,85,9);line(P.wood[2],39,64,83,84,6);line(P.wood[3],40,64,82,83);line(P.wood[0],42,70,42,84,3);line(P.wood[0],81,88,81,95,3);break;
 case "altar":
  slab(64,98,23,11,21,P.wood,"wood");slab(64,77,25,12,4,P.medical,"solid");poly(PAPER,[[50,64],[62,58],[76,65],[64,72]]);line("#8c7654",62,59,64,71);for(let i=0;i<3;i++)line("#80775e",52+i*2,64+i,58+i*2,67+i);for(const x of [44,78]){box("#b7a481",x,60,4,11);box("#e4bd7e",x+1,58,2,3);}break;
 case "luggage":
  slab(60,98,18,9,12,P.wood,"wood");slab(72,86,13,7,11,P.rust,"wood");line(P.wood[3],56,74,66,79,2);line(P.steel[3],55,90,55,96,2);label(69,72,8);line(P.wood[0],49,82,67,91);box(P.steel[3],59,84,5,4);line(P.rust[3],72,78,81,74);box(DARK,72,72,4,2);break;
 }
 // Native scratches and a small location-specific tag on already painted surfaces.
 for(let i=0;i<14;i++){const x=43+rand(41),y=78+rand(20);const c=g[y][x];if(c&&c!=="#202723"&&rand(3)===0){const n=parseInt(c.slice(1),16);const a=[(n>>16)&255,(n>>8)&255,n&255].map(t=>Math.max(0,Math.min(255,t+(i%2?10:-12))));box("#"+a.map(t=>t.toString(16).padStart(2,"0")).join(""),x,y);}}
 box(["#9c7854","#7b927b","#a48e62"][v],62+id%3,92,3,1);box("#3b4235",64+id%3,94);
 return g;
}
export function paintHDFixture(ctx,site,v){const g=hdFixturePixels(site,v);for(let y=0;y<128;y++)for(let x=0;x<128;){const c=g[y][x];let end=x+1;while(end<128&&g[y][end]===c)end++;if(c!==null){ctx.fillStyle=c;ctx.fillRect(x,y,end-x,1);}x=end;}}
