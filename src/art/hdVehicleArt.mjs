// Native period hatchback, same heading IDs and foot anchor as the legacy atlas.
export const HD_VEHICLES=Object.freeze([...Array.from({length:8},(_,v)=>"car:"+v),...Array.from({length:4},(_,v)=>"wreck:"+v)]);
export function hdVehiclePixels(frame){
 if(!HD_VEHICLES.includes(frame))throw new RangeError("Invalid vehicle");
 const [kind,key]=frame.split(":"),wreck=kind==="wreck",v=Number(key)*(wreck?2:1),angle=v*Math.PI/4,c=Math.cos(angle),s=Math.sin(angle);
 const g=Array.from({length:128},()=>Array(128).fill(null));
 let seed=1209+v*113+(wreck?7231:0);const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return(seed>>>12)%n;};
 const box=(color,x,y,w=1,h=1)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){if(i<0||j<0||i>=128||j>=128)throw new RangeError("vehicle cell overflow");g[j][i]=color;}};
 const line=(color,x,y,X,Y,size=1)=>{let dx=Math.abs(X-x),dy=-Math.abs(Y-y),sx=x<X?1:-1,sy=y<Y?1:-1,e=dx+dy;for(;;){box(color,x,y,size,size);if(x===X&&y===Y)break;const n=2*e;if(n>=dy){e+=dy;x+=sx;}if(n<=dx){e+=dx;y+=sy;}}};
 const poly=(color,pts,paint)=>{for(let y=Math.min(...pts.map(p=>p[1]));y<Math.max(...pts.map(p=>p[1]));y++){let e=[];for(let i=0;i<pts.length;i++){const [x1,y1]=pts[i],[x2,y2]=pts[(i+1)%pts.length];if((y1>y+.5)!==(y2>y+.5))e.push(x1+(x2-x1)*(y+.5-y1)/(y2-y1));}e.sort((a,b)=>a-b);for(let i=0;i<e.length;i+=2)for(let x=Math.ceil(e[i]-.5);x<Math.ceil(e[i+1]-.5);x++)box(paint?paint(x,y):color,x,y);}};
 const pr=(u,v,h=0)=>{const X=u*c-v*s,Y=u*s+v*c;return [64+Math.round((X-Y)*32),96+Math.round((X+Y)*16)-h];};
 const plane=(color,pts,paint)=>poly(color,pts.map(p=>pr(...p)),paint);
 const edge=(color,a,b,size=1)=>line(color,...pr(...a),...pr(...b),size);
 const mark=(color,a,w=2,h=2)=>{const [x,y]=pr(...a);box(color,x,y,w,h);};
 const p=wreck?["#563d31","#96664b","#b78e68","#c7a179"]:["#304c46","#60847b","#9daf9a","#c6cfb0"];
 poly("#111819aa",[[34,98],[62,88],[94,98],[70,108]]);
 // Axle elevation -2 pixels relative to ground, contact patch reaches ground but never below y110.
 for(const u of [-.43,.43])for(const v of [-.35,.35]){const [x,y]=pr(u,v,2);poly("#242a27",[[x-5,y-5],[x+4,y-5],[x+6,y],[x+4,y+4],[x-3,y+4],[x-6,y]]);box("#6d786c",x-1,y-2,4,3);box("#a0a494",x,y-1,2);}
 plane("#202a28",[[.7,-.35,2],[.7,.35,2],[-.7,.35,2],[-.7,-.35,2]]);
 for(const b of [-.35,.35])plane(p[0],[[.66,b,2],[-.66,b,2],[-.66,b,10],[.66,b,10]]);
 for(const u of [-.66,.66])plane(p[1],[[u,-.35,2],[u,.35,2],[u,.35,10],[u,-.35,10]]);
 plane(p[1],[[.66,-.35,10],[.66,.35,10],[-.66,.35,10],[-.66,-.35,10]],()=>rand(23)===0?p[2]:p[1]);
 plane("#395352",[[.32,-.29,10],[.32,.29,10],[.12,.25,18],[.12,-.25,18]]);
 plane("#2d4142",[[-.49,-.29,10],[-.49,.29,10],[-.35,.25,18],[-.35,-.25,18]]);
 for(const b of [-1,1]){
  plane("#304746",[[.32,b*.29,10],[-.49,b*.29,10],[-.35,b*.25,18],[.12,b*.25,18]]);
  edge("#83a19a",[-.35,b*.25,17],[.12,b*.25,17]);edge(p[0],[-.11,b*.28,10],[-.11,b*.26,17],2);
  edge(p[3],[.52,b*.34,10],[-.55,b*.34,10]);edge("#202a28",[-.12,b*.35,4],[-.12,b*.35,10]);mark("#c3b991",[-.20,b*.35,8],3,1);
  edge(p[0],[.57,b*.35,3],[-.55,b*.35,3]);mark(p[2],[.25,b*.37,12],3,2);
 }
 plane(p[2],[[.12,-.25,18],[.12,.25,18],[-.35,.25,18],[-.35,-.25,18]],()=>rand(19)===0?p[3]:p[2]);
 edge(wreck?"#8b674b":"#d4d7b8",[.10,-.23,18],[-.33,-.23,18]);edge("#8fa49b",[.30,-.25,12],[.30,.25,12]);edge("#202a28",[.69,-.29,4],[.69,.29,4],2);edge("#666e62",[-.69,-.29,4],[-.69,.29,4],2);
 for(const b of [-.24,.24]){mark(wreck?"#8c7c53":"#d6bd82",[.65,b,8],4,3);mark("#a45242",[-.65,b,8],3,3);}
 mark("#cabf9b",[-.69,0,6],4,2);
 if(wreck){for(const [u,v] of [[.49,.12],[.57,-.2],[-.43,.18],[-.12,-.17]])mark("#6b4533",[u,v,Math.abs(u)>.35?10:18],3,2);edge("#b8aa87",[.21,-.19,14],[.29,.15,12]);edge("#51615c",[.30,.15,12],[.24,.18,14]);}
 return g;
}
export function paintHDVehicle(ctx,frame){const g=hdVehiclePixels(frame);for(let y=0;y<128;y++)for(let x=0;x<128;){const color=g[y][x];let end=x+1;while(end<128&&g[y][end]===color)end++;if(color!==null){ctx.fillStyle=color;ctx.fillRect(x,y,end-x,1);}x=end;}}
