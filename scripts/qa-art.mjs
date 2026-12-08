import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {HD_DETAILS,hdDetailPixels} from '../src/art/hdWorldArt.mjs';
import {HD_BUILDINGS,hdBuildingPixels} from '../src/art/hdArchitecture.mjs';
import {HD_FIXTURE_IDS,hdFixturePixels} from '../src/art/hdInteriorArt.mjs';
import {atlasLayout} from '../src/art/atlasLayout.mjs';
import {EYE_PALETTES,colorEyes} from '../src/art/infectedEyes.mjs';
import {actorPixels} from '../src/art/hdActorArt.mjs';
import {HD_VEHICLES,hdVehiclePixels} from '../src/art/hdVehicleArt.mjs';
// SVG contact sheets are exact native art, not gameplay screenshots.
const groups=[
 ['hd-buildings',Object.keys(HD_BUILDINGS).map(k=>['building:'+k,hdBuildingPixels(k)])],
 ['hd-details',HD_DETAILS.map(k=>['detail:'+k,hdDetailPixels(k)])],
 ['hd-furniture',HD_FIXTURE_IDS.map(name=>{const [,s,v]=name.split(':');return [name,hdFixturePixels(s,+v)];})],
 ['hd-vehicles',HD_VEHICLES.map(name=>[name,hdVehiclePixels(name)])],
 ['hd-infected-eyes',Object.keys(EYE_PALETTES).flatMap(id=>[0,1,2].map(level=>[id+':eye'+level,colorEyes(actorPixels(id,0),id,0,level)]))]
];
const dir=resolve('qa-artifacts');await mkdir(dir,{recursive:true});
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
for(const [name,frames] of groups){
 const cols=Math.min(6,frames.length),cell=148,rows=Math.ceil(frames.length/cols),W=cols*cell,H=rows*158;
 const svg=[`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" shape-rendering="crispEdges"><rect width="${W}" height="${H}" fill="#192321"/>`];
 for(const [i,[id,g]] of frames.entries()){
  const x0=i%cols*cell+10,y0=Math.floor(i/cols)*158+7;svg.push(`<g transform="translate(${x0} ${y0})"><rect width="128" height="128" fill="#26302d"/>`);
  for(let y=0;y<g.length;y++)for(let x=0;x<g[y].length;){const c=g[y][x];let end=x+1;while(end<g[y].length&&g[y][end]===c)end++;if(c!==null)svg.push(`<rect x="${x}" y="${y}" width="${end-x}" height="1" fill="${c}"/>`);x=end;}
  svg.push(`<text x="0" y="142" fill="#e1d7bc" font-family="monospace" font-size="9">${esc(id)}</text></g>`);
 }
 svg.push('</svg>');await writeFile(resolve(dir,name+'.svg'),svg.join(''));
}
const names=groups.filter(([name])=>name!=='hd-infected-eyes').flatMap(([,frames])=>frames.map(([id])=>id));const layout=atlasLayout(names,128,128,8);await writeFile(resolve(dir,'hd-atlas-budget.json'),JSON.stringify({frames:names.length,width:layout.width,height:layout.height,rgbaBytes:layout.width*layout.height*4,scope:'native HD world atlas only; not total GPU memory',visualAcceptance:'manual review required'},null,2));
console.log('Native HD contact sheets generated: '+names.length+' frames');
