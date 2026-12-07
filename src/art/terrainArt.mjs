// Original terrain artwork, constrained to the existing 32 x 16 diamond.
export const OUTDOOR_TERRAIN = Object.freeze(['road','grass','woods','verge','fringe']);
const palettes = {
 road:['#303637','#3e4543','#484d49','#555a53','#686b60'],
 grass:['#28372d','#354635','#40533b','#536345','#6d744b'],
 woods:['#1b2e2a','#293d33','#354b38','#465a40','#58684b'],
 verge:['#333a31','#44483a','#54533e','#67644b','#817653'],
 fringe:['#202c27','#2c3930','#374439','#49533f','#62674b']
};
function rng(seed){return n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>12)%n;};}
export function terrainPixels(kind,variant){
 if(!OUTDOOR_TERRAIN.includes(kind)||!Number.isInteger(variant)||variant<0||variant>5)throw new RangeError('Unknown terrain variant');
 const random=rng(731+variant*1381+OUTDOOR_TERRAIN.indexOf(kind)*7919), palette=palettes[kind];
 const grid=Array.from({length:16},()=>Array(32).fill(null));
 const inside=(x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&y>=0&&y<16&&x>=16-Math.min(y+1,16-y)*2&&x<16+Math.min(y+1,16-y)*2;
 const put=(x,y,c)=>{if(inside(x,y))grid[y][x]=c;};
 const line=(x,y,ex,ey,c)=>{const dx=Math.abs(ex-x),dy=-Math.abs(ey-y),sx=x<ex?1:-1,sy=y<ey?1:-1;let err=dx+dy;for(;;){put(x,y,c);if(x===ex&&y===ey)break;const e=2*err;if(e>=dy){err+=dy;x+=sx;}if(e<=dx){err+=dx;y+=sy;}}};
 const patch=(cx,cy,rx,ry,c)=>{for(let y=cy-ry;y<=cy+ry;y++)for(let x=cx-rx;x<=cx+rx;x++)if(((x-cx)/rx)**2+((y-cy)/ry)**2<=1)put(x,y,c);};
 for(let y=0;y<16;y++)for(let x=0;x<32;x++)if(inside(x,y))put(x,y,palette[random(8)===0?2:1]);
 // Broad mottled regions give the surface material rather than isolated speckles.
 for(let i=0;i<4;i++)patch(6+random(20),3+random(10),3+random(6),1+random(2),palette[1+random(2)]);
 for(let i=0;i<16;i++)put(random(32),random(16),palette[random(5)]);
 if(kind==='road'){
  if(variant===0||variant===2||variant===4){
   const x=6+random(5),y=5+random(4);
   line(x,y,x+5,y+2,palette[0]);line(x+5,y+2,x+10,y-1,palette[0]);line(x+10,y-1,x+15,y+1,palette[0]);
   line(x+5,y+2,x+7,y+5,palette[0]);line(x+10,y-1,x+12,y-3,palette[0]);
   line(x+1,y+1,x+4,y+2,palette[4]);
  }else if(variant===3||variant===5){
   const cx=14+random(5),cy=7+random(2);
   patch(cx,cy,8,3,'#454c47');patch(cx,cy,7,2,'#263b3d');patch(cx,cy,5,1,'#40565a');
   line(cx-4,cy-1,cx+1,cy-1,'#72827c');put(cx+3,cy,'#627771');
  }else{
   patch(16,8,6,3,'#343a36');patch(16,8,4,2,'#292f2e');line(12,9,16,10,'#65685c');
  }
  for(let i=0;i<6;i++){const x=random(32),y=random(16);put(x,y,palette[4]);}
 }else{
  const leaf=['#77613e','#957244','#b08a50','#584632','#866447'];
  const moss=kind==='woods'||kind==='fringe'?'#465942':'#596447';
  for(let i=0;i<4;i++){const x=8+random(16),y=4+random(8);patch(x,y,2+random(3),1,moss);}
  if(kind==='verge'||variant===4){patch(16,8,7,2,'#5a503b');patch(17,8,5,1,'#66583e');}
  for(let i=0;i<(kind==='woods'?8:5);i++){
   const x=6+random(20),y=3+random(10),c=leaf[random(leaf.length)];put(x,y,c);put(x+1,y+(i%2),leaf[(i+2)%leaf.length]);
  }
  for(let i=0;i<3;i++){
   const x=8+random(16),y=5+random(9);put(x,y,palette[0]);put(x+1,y,palette[0]);line(x,y-1,x-1,y-2,palette[3]);put(x+1,y-2,palette[4]);
  }
  if(variant===5){line(9,7,18,11,'#443a2b');line(10,7,18,10,'#897454');line(15,9,17,7,'#645139');}
 }
 return grid;
}
export function paintOutdoorTerrain(p,kind,variant){
 const grid=terrainPixels(kind,variant);
 for(let y=0;y<16;y++)for(let x=0;x<32;){const color=grid[y][x];let end=x+1;while(end<32&&grid[y][end]===color)end++;if(color!==null)p.box(color,16+x,24+y,end-x,1);x=end;}
}
