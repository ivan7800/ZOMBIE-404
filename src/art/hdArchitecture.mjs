// Native 128px building drawings. Existing cell, footprint and normalized origin are preserved.
export const HD_BUILDINGS=Object.freeze({"fabrica":[19,13,"metal","flat","industrial"],"refugio_oculto":[12,13,"wood","flat","hidden"],"casa":[14,13,"wood","flat","home"],"masoveria":[16,13,"stone","flat","rural"],"tunel":[14,13,"concrete","flat","tunnel"],"hospital":[19,13,"tile","flat","hospital"],"estacion":[18,13,"stone","flat","station"],"cementerio":[13,13,"stone","flat","chapel"],"masia":[19,20,"stone","pitched","farm"],"radio":[16,13,"rust","flat","radio"],"fuel":[16,13,"metal","flat","fuel"],"shelter":[14,13,"wood","pitched","shelter"],"central":[15,13,"concrete","flat","central"],"research":[17,13,"tile","flat","research"],"relay":[10,13,"metal","flat","relay"],"evacuation":[15,13,"wood","flat","evac"],"farmacia":[12,13,"tile","flat","pharmacy"],"mercado":[14,13,"stone","flat","market"]});
const PALETTES={
 stone:["#49483e","#756951","#94876b","#b0a081"],
 wood:["#382e28","#65513b","#92714e","#bda17b"],
 metal:["#303d3d","#50605b","#78877a","#a0aa98"],
 concrete:["#343d3c","#596461","#79837a","#a0a698"],
 tile:["#435452","#697f77","#98aaa0","#c1cbb2"],
 rust:["#482e29","#784c39","#a36f4a","#c38b65"],
 roof:["#4c332c","#79503c","#9d6747","#c38b60"],
 base:["#282e2b","#41453a","#68634e","#98866a"]
};
export function hdBuildingPixels(kind){
 if(!Object.hasOwn(HD_BUILDINGS,kind))throw RangeError("Unknown HD building");
 const [lw,lh,mat,roof,role]=HD_BUILDINGS[kind],w=lw*2,d=Math.round(lw/2)*2,h=lh*2,foot=98,cx=64,top=foot-h;
 const g=Array.from({length:128},()=>Array(128).fill(null));
 let seed=711+Object.keys(HD_BUILDINGS).indexOf(kind)*3187;
 const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>12)%n;};
 const box=(c,x,y,W=1,H=1)=>{for(let j=y;j<y+H;j++)for(let i=x;i<x+W;i++){if(i<0||i>=128||j<0||j>=128)throw RangeError("Building pixel outside atlas");g[j][i]=c;}};
 const line=(c,x,y,X,Y,size=1)=>{let dx=Math.abs(X-x),dy=-Math.abs(Y-y),sx=x<X?1:-1,sy=y<Y?1:-1,e=dx+dy;for(;;){box(c,x,y,size,size);if(x===X&&y===Y)break;const n=2*e;if(n>=dy){e+=dy;x+=sx;}if(n<=dx){e+=dx;y+=sy;}}};
 const poly=(c,pts,paint)=>{for(let y=Math.min(...pts.map(p=>p[1]));y<Math.max(...pts.map(p=>p[1]));y++){let e=[];for(let i=0;i<pts.length;i++){const [x1,y1]=pts[i],[x2,y2]=pts[(i+1)%pts.length];if((y1>y+.5)!==(y2>y+.5))e.push(x1+(x2-x1)*(y+.5-y1)/(y2-y1));}e.sort((a,b)=>a-b);for(let i=0;i<e.length;i+=2)for(let x=Math.ceil(e[i]-.5);x<Math.ceil(e[i+1]-.5);x++)box(paint?paint(x,y):c,x,y);}};
 const m=(n,b)=>((n%b)+b)%b;
 const p=PALETTES[mat],b=PALETTES.base,sign=mat==="tile"?"#91bda5":"#c3a369";
 const face=(axis,pal,material)=>{const end=64+axis*w,edge=foot-d;const pts=[[64,foot],[end,edge],[end,edge-h],[64,top]];
  poly(pal[1],pts,(x,y)=>{const u=Math.abs(x+.5-64),z=Math.floor(y+.5-(top-u*d/w));let tone=axis<0?2:1;
   if(material==="stone"||material==="tile"){if(m(z,material==="tile"?8:6)===0||m(Math.floor(u)+(Math.floor(z/6)%2)*5,11)===0)tone=0;else if(rand(9)===0)tone=3;}
   else if(material==="wood"||material==="metal"){if(m(Math.floor(u),material==="wood"?5:8)===0)tone=0;else if(rand(7)===0)tone=3;}
   else if(rand(6)===0)tone=0;
   if(z>=h-7&&rand(3)===0)return ["#3c483a","#53604a","#565444"][rand(3)];
   return pal[tone];
  });
  line(pal[3],64,top,end,edge-h);line(b[0],64,foot,end,edge);
 };
 const slab=(x,y,W,D,H,pal)=>{
  poly(pal[1],[[x-W,y-D-H],[x,y-H],[x,y],[x-W,y-D]]);
  poly(pal[0],[[x,y-H],[x+W,y-D-H],[x+W,y-D],[x,y]]);
  poly(pal[2],[[x-W,y-D-H],[x,y-2*D-H],[x+W,y-D-H],[x,y-H]]);
  line(pal[3],x-W,y-D-H,x,y-H);
 };
 const window=(x,y,W,H,axis,lit=false)=>{
  const shift=Math.round(W/2)*axis;
  poly("#343b34",[[x,y],[x+W,y+shift],[x+W,y+shift+H],[x,y+H]]);
  poly(lit?"#b69a60":"#263d3d",[[x+2,y+2],[x+W-2,y+shift],[x+W-2,y+shift+H-2],[x+2,y+H-2]]);
  line("#a69d80",x,y,x+W,y+shift);line("#a69d80",x,y,x,y+H);
  line("#697e72",x+Math.floor(W/2),y+Math.floor(shift/2),x+Math.floor(W/2),y+Math.floor(shift/2)+H-1);
  line("#52665b",x+1,y+Math.floor(H/2),x+W-1,y+shift+Math.floor(H/2));
 };
 const mast=(x,y,height)=>{line("#404c47",x,y,x,y-height,2);line("#b0b3a0",x+1,y,x+1,y-height);for(let i=6;i<height;i+=9){line("#84978b",x-5,y-i,x+6,y-i);line("#52635b",x-4,y-i,x+1,y-i-4);}box("#bd6950",x,y-height-2,3,2);};
 const cross=(x,y,c)=>{box(c,x+3,y,4,12);box(c,x-1,y+4,12,4);};
 // Original foundation diamond (14,82)-(114,82), not a larger collision shape.
 poly("#353a30",[[14,82],[64,56],[114,82],[64,108]]);
 poly("#65614e",[[22,84],[64,62],[106,84],[64,106]],(x,y)=>rand(7)===0?b[3]:rand(5)===0?b[0]:b[2]);
 slab(64,104,w+4,d+4,8,b);face(-1,p,mat);face(1,p,mat);
 // Two face windows and a doorway, with physically projected lintels.
 window(64-w+5,top-d+8,Math.min(11,w-9),10,1,role==="farm");
 window(71,top+7,12,11,-1,role==="farm");
 if(w>=30)window(85,top+1,10,10,-1,role==="research");
 window(48,top+2,11,Math.min(20,h-4),1,role==="farm");
 line(p[0],64,top,64,foot-1);line(p[3],63,top,63,foot-2);
 if(roof==="pitched"){
  const rp=PALETTES.roof,ridge=Math.max(9,top-d*2-12);
  poly(rp[2],[[64-w-3,top-d],[64,ridge],[64+w+3,top-d],[64,top+2]],(x,y)=>{const u=Math.abs(x-64),stripe=m(y+Math.floor(u/2),6);return rp[stripe===0?0:stripe===1?3:rand(4)===0?1:2];});
  line(rp[3],64-w-3,top-d,64,ridge);line(rp[0],64,ridge,64,top+2);
  const chimneyY=Math.max(7,top-46);box(p[0],44,chimneyY,9,20);box(p[2],45,chimneyY,5,18);box(p[3],42,chimneyY-2,12,4);
 }else{
  const rp=role==="radio"?PALETTES.roof:p;
  slab(64,top,w+4,d+2,6,rp);
  const pts=[[64-w-4,top-d-8],[64,top-2*(d+2)-6],[64+w+4,top-d-8],[64,top-6]];
  poly(rp[2],pts,(x,y)=>{const u=x+2*y,v=-x+2*y;return rp[m(u,9)===0||m(v,13)===0?0:rand(7)===0?3:2];});
  line(sign,64,top-1,64+w-2,top-d);
 }
 // Distinct local landmarks, kept in original frame envelope.
 switch(role){
 case "industrial":box("#354746",26,64,22,17);for(let i=0;i<6;i++)line("#82918a",28,66+i*2,45,73+i*2);box("#495751",86,23,9,29);box("#929a81",85,22,11,4);line("#b8a067",29,87,54,99,2);break;
 case "hidden":poly("#657653",[[28,57],[40,51],[51,58],[39,65]]);for(let i=0;i<7;i++)box("#8b8b59",30+i*3,59+(i%3),2,2);line("#a38c64",34,66,50,73,3);break;
 case "home":box("#58745c",35,54,13,12);for(let i=0;i<5;i++)line("#92a17d",36,55+2*i,46,55+2*i);line("#574334",44,81,59,88,3);break;
 case "rural":box("#79684a",34,75,15,13);for(let i=0;i<5;i++)line("#b79d70",36,77+2*i,47,82+2*i);box("#657953",84,78,9,7);break;
 case "tunnel":box("#172626",36,61,24,24);line("#9ea99b",35,59,60,59,3);line("#5d706b",34,60,34,84,2);line("#b4a367",39,85,58,92,3);break;
 case "hospital":box("#d0d5bd",36,44,21,17);cross(42,46,"#b35b4c");line("#81b49e",71,69,96,55,3);box("#536b64",40,84,8,7);break;
 case "station":poly("#635843",[[18,76],[46,62],[76,77],[50,94]]);line("#c2b08a",18,76,50,94,2);line("#555244",20,77,20,96,2);box("#c4ac75",78,62,18,10);for(let i=0;i<4;i++)box("#4c4e3b",81+i*3,65,2,3);break;
 case "chapel":line("#a7a28a",64,14,64,36,4);line("#a7a28a",56,23,76,23,3);box("#4b5345",32,84,10,15);box("#8c957d",34,82,6,3);break;
 case "farm":line("#48382b",30,54,30,70,4);line("#aa8356",32,56,32,69);line("#98784f",48,73,56,78,3);line("#b09262",48,79,56,73,2);slab(64,108,12,6,4,b);box("#38554d",88,78,9,15);box("#748b77",87,76,11,4);line("#9d9c7d",90,80,90,90);break;
 case "radio":for(const x of [30,42]){box("#80503a",x,74,8,16);box("#d0ad70",x+2,76,4,4);line("#2d3b34",x+5,80,x+6,91);}box("#b18155",94,36,6,43);box("#e0c18c",85,32,19,9);box("#764839",87,34,15,5);break;
 case "fuel":for(let i=0;i<5;i++)line("#84968a",38,71+i*4,56,80+i*4);box("#c5a15e",76,74,9,12);line("#283a35",44,72,44,92,2);box("#9d704b",72,86,13,6);break;
 case "central":mast(80,52,38);box("#344542",44,68,14,11);box("#82b29b",47,70,8,3);line("#778a7c",78,36,60,58);break;
 case "shelter":mast(86,48,34);line("#c8b07b",41,77,56,84,2);break;
 case "relay":mast(86,88,76);line("#aeb6a1",92,12,106,88);line("#8b988a",62,34,110,34,2);line("#8b988a",72,54,108,54,2);break;
 case "research":for(let i=0;i<3;i++)box("#80ae9e",72+i*8,72-i*4,6,6);poly("#354f51",[[38,46],[60,34],[74,40],[52,52]]);for(let i=0;i<4;i++)line("#829b98",43+i*5,45-i*2,51+i*5,49-i*2);break;
 case "evac":box("#a85442",30,54,24,12);box("#e0c5a1",36,58,12,2);box("#e0c5a1",42,56,2,7);line("#a55c48",98,82,98,26,2);box("#ad6548",100,26,12,8);break;
 case "pharmacy":cross(36,58,"#86bda1");box("#aec3a1",36,74,12,3);break;
 case "market":for(let i=0;i<6;i++){box(i%2?"#c3a16b":"#a5684b",28+i*6,66+i*3,6,6);line("#d3b583",28+i*6,66+i*3,32+i*6,66+i*3);}break;
 }
 return g;
}
export function paintHDBuilding(ctx,kind){const g=hdBuildingPixels(kind);for(let y=0;y<128;y++)for(let x=0;x<128;){const c=g[y][x];let end=x+1;while(end<128&&g[y][end]===c)end++;if(c!==null){ctx.fillStyle=c;ctx.fillRect(x,y,end-x,1);}x=end;}}
