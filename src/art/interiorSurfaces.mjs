// Original room materials. Keep the existing floor crop and wall silhouette.
export const ROOM_MATERIALS=Object.freeze({"fabrica":["concrete","metal"],"refugio_oculto":["earth","stone"],"casa":["wood","plaster"],"masoveria":["terracotta","stone"],"tunel":["concrete","concrete"],"hospital":["tile","tile"],"estacion":["terrazzo","plaster"],"cementerio":["stone","stone"],"farmacia":["tile","plaster"],"mercado":["terrazzo","tile"],"taller":["concrete","metal"],"central":["rubber","metal"],"laboratorio":["tile","tile"],"repetidor":["wood","plaster"],"evacuacion":["concrete","plaster"]});
function rng(seed){return n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>12)%n;};}
function validate(site,ramp){if(!Object.hasOwn(ROOM_MATERIALS,site)||!Array.isArray(ramp)||ramp.length!==4||!ramp.every(c=>/^#[0-9a-f]{6}$/i.test(c)))throw new RangeError("Invalid interior material");}
function mod(x,n){return ((x%n)+n)%n;}
export function roomFloorPixels(site,variant,ramp){
 validate(site,ramp);if(!Number.isInteger(variant)||variant<0||variant>5)throw new RangeError("Invalid floor variant");
 const material=ROOM_MATERIALS[site][0],id=Object.keys(ROOM_MATERIALS).indexOf(site),random=rng(317+id*1739+variant*911);
 const grid=Array.from({length:16},()=>Array(32).fill(null));
 const inside=(x,y)=>y>=0&&y<16&&x>=16-Math.min(y+1,16-y)*2&&x<16+Math.min(y+1,16-y)*2;
 const put=(x,y,c)=>{if(inside(x,y))grid[y][x]=c;};
 for(let y=0;y<16;y++)for(let x=0;x<32;x++)if(inside(x,y)){
  const u=x+2*y,v=-x+2*y;let shade=1;
  if(material==="wood"){shade=mod(u,8)===0?0:mod(v+Math.floor(u/8)*5,24)===0?0:random(8)===0?2:1;}
  else if(material==="tile"||material==="terracotta"||material==="stone"){const size=material==="stone"?16:12;shade=mod(u,size)===0||mod(v,size)===0?0:mod(u,size)===1||mod(v,size)===1?2:1;if(material==="terracotta"&&mod(Math.floor(u/size)+Math.floor(v/size),2))shade=shade===1?2:shade;}
  else if(material==="rubber"){shade=mod(u,16)===0||mod(v,16)===0?0:mod(x,3)===0&&mod(y,2)===0?2:1;}
  else if(material==="terrazzo"){shade=random(8)===0?3:random(4)===0?0:1;}
  else shade=random(7)===0?2:random(6)===0?0:1;
  put(x,y,ramp[shade]);
 }
 // Worn areas stay inside the diamond; no new walkability information.
 const cx=10+random(13),cy=5+random(6);
 if(variant===3||variant===5){for(let y=cy-2;y<=cy+2;y++)for(let x=cx-5;x<=cx+5;x++)if(((x-cx)/5)**2+((y-cy)/2)**2<=1)put(x,y,site==="taller"?"#303f40":ramp[0]);for(let x=cx-3;x<=cx+1;x++)put(x,cy-1,site==="taller"?"#708285":ramp[2]);}
 else if(variant===2||variant===4){for(let i=0;i<9;i++)put(cx-4+i,cy+Math.floor(i/3)-(i>5?2:0),ramp[0]);for(let i=0;i<3;i++)put(cx+i,cy+2+i,ramp[0]);}
 else{for(let i=0;i<9;i++)put(cx+random(7)-3,cy+random(5)-2,ramp[i%3===0?3:2]);}
 if(site==="evacuacion"&&variant===2)for(let i=0;i<5;i++)put(12+i,7+Math.floor(i/2),"#79533e");
 return grid;
}
export function roomWallPixels(site,axis,high,ramp){
 validate(site,ramp);if(![-1,1].includes(axis)||typeof high!=="boolean")throw new RangeError("Invalid wall variant");
 const material=ROOM_MATERIALS[site][1],h=high?17:4,id=Object.keys(ROOM_MATERIALS).indexOf(site),random=rng(829+id*509+(axis+1)*137+Number(high)*31);
 const grid=Array.from({length:64},()=>Array(64).fill(null));
 // Exact legacy quadrilateral at pixel centres: (32,48), (32+16*axis,56).
 for(let x=axis<0?16:32;x<(axis<0?32:48);x++){
  const u=Math.abs(x+.5-32),bottom=48+u/2,top=bottom-h;
  for(let y=0;y<64;y++)if(y+.5>=top&&y+.5<bottom){
   const z=Math.floor(y+.5-top),col=Math.floor(u);let shade=1;
   if(z===0)shade=3;else if(z===h-1)shade=0;
   else if(material==="tile")shade=z%5===0||mod(col+Math.floor(z/5)*4,8)===0?0:z%5===1?2:1;
   else if(material==="stone")shade=z%4===0||mod(col+Math.floor(z/4)*3,7)===0?0:random(5)===0?2:1;
   else if(material==="metal")shade=col%5===0?0:col%5===1?2:1;
   else shade=random(7)===0?2:1;
   if(high&&z>=h-5&&random(4)===0)shade=0;
   if(high&&material==="plaster"&&z>=4&&z<12&&col===5+Math.floor(z/4))shade=0;
   grid[y][x]=ramp[shade];
  }
 }
 return grid;
}
function paintGrid(p,grid,ox,oy){for(let y=0;y<grid.length;y++)for(let x=0;x<grid[y].length;){const color=grid[y][x];let end=x+1;while(end<grid[y].length&&grid[y][end]===color)end++;if(color!==null)p.box(color,ox+x,oy+y,end-x,1);x=end;}}
export function paintRoomFloor(p,site,variant,ramp){paintGrid(p,roomFloorPixels(site,variant,ramp),16,24);}
export function paintRoomWall(p,site,axis,high,ramp){paintGrid(p,roomWallPixels(site,axis,high,ramp),0,0);}
