// Original facade and roof surface artwork for the existing 64px building frames.
const profiles = Object.freeze({
  fabrica:'metal', refugio_oculto:'wood', casa:'plaster', masoveria:'stone',
  tunel:'concrete', hospital:'tile', estacion:'stone', cementerio:'stone',
  masia:'stone', radio:'metal', fuel:'metal', shelter:'wood', central:'concrete',
  research:'tile', relay:'metal', evacuation:'wood', farmacia:'plaster', mercado:'stone'
});
export const BUILDING_MATERIALS = profiles;
const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
function surface(points, callback){
  for(let y=0;y<64;y++)for(let x=0;x<64;x++){
    const px=x+.5,py=y+.5;let inside=false;
    for(let i=0,j=points.length-1;i<points.length;j=i++){
      const [a,b]=points[i],[c,d]=points[j];
      if((b>py)!==(d>py)&&px<(c-a)*(py-b)/(d-b)+a)inside=!inside;
    }
    if(inside)callback(x,y);
  }
}
function noise(x,y,seed){let n=Math.imul(x+17,374761393)^Math.imul(y+11,668265263)^Math.imul(seed+1,1274126177);n=Math.imul(n^(n>>>13),1274126177);return (n^(n>>>16))>>>0;}
export function facadeDetails(kind,w,d,h,foot,colors){
  if(!Object.hasOwn(profiles,kind))throw new Error('Unknown building material');
  const material=profiles[kind],seed=Object.keys(profiles).indexOf(kind),out=[];
  for(const side of [-1,1]){
    const points=[[32,foot-h],[32+side*w,foot-d-h],[32+side*w,foot-d],[32,foot]];
    surface(points,(x,y)=>{
      const u=Math.abs(x+.5-32),v=y+.5-(foot-h-u*d/w);
      if(u<1||u>w-1||v<1||v>h-1)return;
      const row=Math.floor(v),col=Math.floor(u),n=noise(col,row,seed+side+2),base=colors[side===-1?1:0];
      const light=mix(base,colors[3],side===-1?.48:.29),dark=mix(base,'#1b2525',.48),mid=mix(base,colors[2],.32);
      let c=null;
      if(material==='stone'){
        const offset=Math.floor(row/4)%2*3;
        if(row%4===0||(col+offset)%6===0&&row%4!==1)c=dark;
        else if(row%4===1&&n%5!==0)c=light;
        else if(n%7===0)c=mid;
      }else if(material==='metal'){
        if(col%4===0)c=dark;else if(col%4===1)c=light;
        if(row>h-5&&n%5===0)c='#76543c';
        if(row%7===2&&col%4===2)c=mid;
      }else if(material==='wood'){
        if(row%3===0)c=dark;else if(row%3===1&&n%3!==0)c=light;
        else if(n%6===0)c=mid;
      }else if(material==='tile'){
        if(row%5===0||col%6===0)c=dark;else if(row%5===1&&n%4!==0)c=light;
        else if(n%11===0)c=mid;
      }else{
        if(n%7===0)c=mid;
        if((col+seed)%7===0&&row>3&&row<h-3&&n%3!==0)c=dark;
        if(material==='plaster'&&row>h-5&&(col+seed)%5<2)c='#796649';
      }
      if(row>=h-3&&n%6===0)c=side===-1?'#65694a':'#414d3e';
      if(c)out.push({x,y,color:c});
    });
  }
  return out;
}
export function roofDetails(kind,w,d,y,colors,pitched){
  if(!Object.hasOwn(profiles,kind))throw new Error('Unknown building material');
  const out=[],seed=Object.keys(profiles).indexOf(kind);
  const planes=pitched?[
    [[32-w-2,y-8],[24,y-22],[32+w+2,y-9],[32,y-1]],
    [[32-w-2,y-8],[24,y-22],[32,y-29],[32+w+2,y-9]]
  ]:[[[32-w-2,y-d-4],[32,y-2*(d+1)-3],[32+w+2,y-d-4],[32,y-3]]];
  const pixels=new Map();
  planes.forEach((plane,i)=>surface(plane,(x,py)=>{
    // Keep texture off the outer contour; the base painter owns its silhouette.
    const n=noise(x,py,seed),row=(py-y+Math.floor(x/2)+80)%4;
    const col=(x+Math.floor((py-y+80)/4)*2+80)%5;
    let c=null;
    if(pitched){
      if(row===0)c=i?'#59372e':'#754332';
      else if(col===0)c=i?'#81513c':'#b26f4c';
      else if(row===1&&n%3!==0)c=i?'#a56b47':'#cf8c58';
      else if(n%17===0)c='#6b6647';
    }else{
      const metal=profiles[kind]==='metal';
      if((metal?col:row)===0)c=mix(colors[2],colors[0],.57);
      else if((metal?col:row)===1&&n%4!==0)c=mix(colors[2],colors[3],.38);
      else if(n%13===0)c='#66674d';
    }
    if(c)pixels.set(py*64+x,{x,y:py,color:c});
  }));
  out.push(...pixels.values());return out;
}
export function paintSurfaceDetails(p,details){for(const {x,y,color} of details)p.box(color,x,y);}
