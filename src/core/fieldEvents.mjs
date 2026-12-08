import { pickupEquipment, activeInventory, syncEquipment } from "./equipment.mjs";
import { addItem, consumeItem, ITEMS } from "./survival.mjs";
import { clamp } from "./rules.mjs";
import { packResource } from "./logistics.mjs";

export const fieldEvents = [
  {
    id: "ambulancia",
    x: 9.5,
    y: 13.5,
    name: "La ambulancia",
    detail:
      "La puerta lateral cede unos centímetros. Hay una venda al alcance. Para abrir el armario tendrás que romper el cierre.",
    quiet: "Sacar una venda",
    loud: "Forzar el armario · hasta 3 vendas",
    resource: "medicine",
    amount: 3,
    noise: 13,
  },
  {
    id: "furgon",
    x: 16.5,
    y: 9.5,
    name: "El furgón de la Guardia",
    detail:
      "El portón está atascado. Dos cartuchos han caído al asfalto. La caja de munición sigue dentro.",
    quiet: "Recoger 2 cartuchos",
    loud: "Forzar el portón · hasta 6 cartuchos",
    resource: "ammo",
    amount: 6,
    quietAmount: 2,
    noise: 16,
  },
  {
    id: "caseta",
    x: 10.5,
    y: 20.5,
    name: "La caseta del guarda",
    detail:
      "La luz sigue encendida. Hay una ración junto a la ventanilla y más comida tras una persiana oxidada.",
    quiet: "Sacar una ración",
    loud: "Levantar la persiana · hasta 3 raciones",
    resource: "food",
    amount: 3,
    noise: 11,
  },
  {
    id: "generador",
    x: 19.5,
    y: 14.5,
    name: "El generador abandonado",
    detail:
      "Un bidón está suelto. Hay un segundo bajo la carcasa del generador. El metal vibrará por toda la carretera.",
    quiet: "Llevar un bidón",
    loud: "Abrir la carcasa · hasta 2 bidones",
    resource: "fuel",
    amount: 2,
    noise: 14,
  },
];

// Added encounters preserve the original IDs and one-time rewards.
fieldEvents.push(
  {id:"autobus",x:32.5,y:16.5,name:"El autobús escolar",detail:"Entre los asientos queda una ración. El maletero se abre haciendo ruido.",quiet:"Recoger una ración",loud:"Forzar el maletero · hasta 3 raciones",resource:"food",amount:3,noise:12},
  {id:"torreta",x:17.5,y:31.5,name:"La torre de vigilancia",detail:"Hay un cartucho en el suelo. La caja metálica contiene más.",quiet:"Recoger un cartucho",loud:"Forzar la caja · hasta 4 cartuchos",resource:"ammo",amount:4,noise:15},
  {id:"escondite",x:31.5,y:24.5,name:"El alijo oculto",detail:"Una lona cubre herramientas olvidadas. Levantar la chapa hará ruido.",quiet:"Recoger una pieza",loud:"Levantar la chapa · hasta 3 piezas",resource:"materials",amount:3,noise:10,hidden:true}
);
// Both options are explicit exchanges, not loud/quiet looting.
fieldEvents.push(
  {id:"elisenda",x:26.5,y:16.5,name:"Elisenda · La sanitaria",detail:"Una superviviente pide una venda para curar a su compañero. Puede ofrecerte dos raciones a cambio de otra venda, o agradecerte la ayuda sin comerciar.",quiet:"Donar 1 venda · +6 moral",loud:"Cambiar 1 venda por 2 raciones",trade:{quiet:{cost:"bandage",count:1,morale:6},loud:{cost:"bandage",count:1,give:"ration",amount:2}}},
  {id:"miquel",x:23.5,y:31.5,name:"Miquel · El ferroviario",detail:"Miquel conserva un pequeño depósito de combustible. Necesita comida o piezas para reparar su refugio.",quiet:"Cambiar 1 ración por 1 bidón",loud:"Cambiar 2 piezas por 2 bidones",trade:{quiet:{cost:"ration",count:1,give:"fuelcan",amount:1},loud:{cost:"scrap",count:2,give:"fuelcan",amount:2}}},
  {id:"cisterna",x:24.5,y:12.5,name:"La cisterna de la cooperativa",detail:"El depósito está sellado. El agua clara ocupa dos bidones pequeños. La válvula oxidada podría abrir el conducto principal.",quiet:"Llenar una botella · 1 agua",loud:"Abrir la válvula · hasta 4 aguas",resource:"water",amount:4,noise:10},
  {id:"lluvia",x:14.5,y:30.5,name:"Agua de lluvia",detail:"Unas garrafas limpias siguen bajo el alero. La canaleta principal está atascada de hojas.",quiet:"Recoger 1 agua",loud:"Desatascar la canaleta · hasta 3 aguas",resource:"water",amount:3,noise:7},
  {id:"hogar",x:27.5,y:6.5,name:"La casa cerrada",detail:"Una nota en la cocina pide que nadie beba del pozo. En la despensa quedan alimentos secos y agua embotellada.",quiet:"Recoger 1 botella de agua",loud:"Buscar en la despensa · hasta 2 aguas",resource:"water",amount:2,noise:8}
);
function resolveTrade(state,event,loud){
  const offer=event.trade[loud?"loud":"quiet"];
  const inv=activeInventory(state);
  // Transaction on a copy: failed payment or insufficient capacity cannot lose items.
  const draft={capacity:inv.capacity,items:{...inv.items}};
  if(!consumeItem(draft,offer.cost,offer.count))
    return {amount:0,noise:0,message:"No llevas los suministros necesarios."};
  if(offer.give&&!addItem(draft,offer.give,offer.amount))
    return {amount:0,noise:0,message:"No hay espacio para completar el intercambio."};
  inv.items=draft.items;
  syncEquipment(state);
  if(offer.morale)state.community.morale=clamp(state.community.morale+offer.morale,0,100);
  state.fieldEvents.push(event.id);
  const message=event.name+" · "+(offer.give?"Recibido: "+offer.amount+" "+ITEMS[offer.give].name+".":"Has ayudado a los supervivientes · moral mejorada.");
  state.community.logs.push(message);
  return {amount:offer.amount??1,noise:0,message};
}
export function fieldEventVisible(event,position){
  return !event.hidden || (!!position && Math.hypot(event.x-position.x,event.y-position.y)<5);
}

export function prepareFieldEvents(value) {
  const source = Array.isArray(value) ? value : [];
  return fieldEvents.map(({ id }) => id).filter((id) => source.includes(id));
}

export function resolveFieldEvent(state, id, loud) {
  const event = fieldEvents.find((item) => item.id === id);
  if (!event || state.gameOver || state.fieldEvents.includes(id)) return null;
  if(event.trade)return resolveTrade(state,event,loud);
  const requested = loud ? event.amount : (event.quietAmount ?? 1);
  const amount = ["ammo", "medicine"].includes(event.resource)
    ? pickupEquipment(state, event.resource, requested)
    : (packResource(state.community, event.resource, requested).amount ?? 0);
  if (!amount)
    return { amount: 0, noise: 0, message: "Haz espacio en la mochila." };
  state.fieldEvents.push(id);
  const units = {
    medicine: "vendas",
    ammo: "cartuchos",
    food: "raciones",
    fuel: "bidones",
    water: "unidades de agua",
    materials: "piezas",
  };
  const message = `${event.name} · +${amount} ${units[event.resource]}.`;
  state.community.logs.push(
    message + (loud ? " El ruido se oyó desde la carretera." : ""),
  );
  return { amount, noise: loud ? event.noise : 0, message };
}
