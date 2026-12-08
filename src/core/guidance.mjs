import {BASE,SITES} from './community.mjs';
import {locations} from './world.mjs';
import {getInterior} from './interiors.mjs';

export const evidence = {
  central:['registro'], laboratorio:['protocolo','muestras'],
  repetidor:['mapa_cables','fusibles'], evacuacion:['manifiesto','baterias_radio']
};
export function destination(s,stage,manual) {
  const bag=s.community.survivors[s.community.active].inventory.items;
  if(s.inside) {
    const site=s.inside.siteId, room=getInterior(site);
    const ids=stage===1 && !bag.fuelcan ? room.supplies.filter(item=>item.kind==='fuel').map(item=>item.id) :
      ['central','laboratorio','repetidor','evacuacion'][stage-3]===site ? evidence[site] : [];
    const box=room.supplies.find(item=>ids.includes(item.id) && !s.interiors[site].taken.includes(item.id));
    if(box) return {x:box.x+.5,y:box.y+.5,name:box.id.replaceAll('_',' '),action:'Examinar'};
    if(ids.length && stage>=3)
      return {x:4.5,y:3.5,name:'Decisión del grupo',action:'Decidir'};
    return {x:4.5,y:5.5,name:'Salida al valle',action:'Salir'};
  }
  if(manual) return manual;
  if(stage===1 && !bag.fuelcan) {
    const stocked=SITES.filter(site=>getInterior(site.id)?.supplies.some(item=>item.kind==='fuel' && !s.interiors[site.id].taken.includes(item.id)));
    const site=stocked.find(item=>item.id==='taller') ?? stocked.find(item=>item.id==='mercado') ?? stocked[0];
    if(site) return {...site,action:'Entrar a buscar combustible'};
    return {...BASE,name:'Can Lluc',action:'Revisar el almacén y los maleteros'};
  }
  const loc=locations.find(item=>item.stage===stage);
  if(loc) return {...loc,action:['Recoger el transmisor','Alimentar la radio','Transmitir'][stage] ?? 'Entrar'};
  return {...BASE,name:'Can Lluc',action:'Abrir el refugio'};
}
