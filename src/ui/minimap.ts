type Point = {x:number,y:number};
type Site = Point & {id:string};
export function paintMinimap(canvas:HTMLCanvasElement, size:number, roads:Set<string>, sites:Site[],
  known:string[], base:Point, car:Point, player:Point, target:Point, heading:number) {
  const ctx=canvas.getContext("2d");
  if (!ctx) return;
  const scale=canvas.width/size;
  ctx.fillStyle="#14221e"; ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle="#46554a";
  for (const key of roads) {
    const [x,y]=key.split(",").map(Number);ctx.fillRect(x*scale,y*scale,scale,scale);
  }
  ctx.textAlign="center";ctx.font="bold 12px monospace";
  const mark=(at:Point,text:string,color:string)=>{ctx.fillStyle=color;ctx.fillText(text,at.x*scale,at.y*scale+4);};
  for (const site of sites) if(known.includes(site.id)) mark(site,"□","#bdccb0");
  if(known.includes("car")) mark(car,"V","#97c4de");
  mark(base,"⌂","#e3d4a9");mark(target,"◇","#ffcd7b");
  ctx.save();ctx.translate(player.x*scale,player.y*scale);ctx.rotate(heading);
  ctx.fillStyle="#fff";ctx.beginPath();ctx.moveTo(5,0);ctx.lineTo(-3,-3);ctx.lineTo(-3,3);ctx.closePath();ctx.fill();ctx.restore();
}
