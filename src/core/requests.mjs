// Each note names a real place or container in the existing valley.
import {BASE,SITES} from './community.mjs';
import {getInterior} from './interiors.mjs';
import {consumeItem} from './survival.mjs';
import {syncEquipment} from './equipment.mjs';

const outside=(name,x,y,action,text,requirement='')=>({name,x,y,action,text,requirement});
const room=(site,box,action,text,requirement='')=>{
  const item=getInterior(site).supplies.find(item=>item.id===box);
  return {...outside(getInterior(site).name,item.x+.5,item.y+.5,action,text,requirement),site};
};
const home=(action,text,requirement='')=>outside('Can Lluc',BASE.x,BASE.y,action,text,requirement);
const result=(label,resource,amount)=>({label,resource,amount});
const request=(id,title,caller,reason,steps,options)=>({id,title,caller,reason,steps,options});

export const requests=[
  request('guardia','El relevo que nunca llegó','Aina','Faltan las dosis de la guardia del domingo. La hoja de reparto podría explicar quién las tiene.',[
    room('farmacia','botiquin','Leer el turno','Un nombre aparece tachado. Bajo el papel hay un recibo del hospital.'),
    room('hospital','carro_curas','Cotejar el recibo','Las ampollas siguen frías. Hay también una caja de mantas.')],
    [result('Guardar las ampollas','medicine',3),result('Arropar a los evacuados','morale',7)]),
  request('noria','El agua de la noria','Pau','El huerto depende de una bomba que pierde la presión al anochecer.',[
    room('taller','caja','Copiar la posición de las juntas','Dos juntas pequeñas; la grande está montada al revés.'),
    outside('Acequia de Can Lluc',13.5,15.5,'Reparar el sello','El tubo vuelve a llenarse. Puedes alimentar uno de los dos ramales.','scrap')],
    [result('Regar el huerto','food',4),result('Llenar las cubas de enfermería','medicine',2)]),
  request('silbato','Dos silbidos cortos','Laia','Se oye el silbato de la escuela en una parada abandonada. Los motores ahogan la respuesta.',[
    outside('Parada escolar',32.5,16.5,'Escuchar sin hacer ruido','Una mujer contesta desde la cuneta: dos cortos, uno largo.','quiet'),
    outside('Camino de les Comes',29.5,15.5,'Responder a la señal','La maestra ofrece sus últimas provisiones a cambio de noticias de los niños.','clear')],
    [result('Compartir el recuento de pasajeros','morale',8),result('Aceptar pan para la masía','food',3)]),
  request('identidades','Los nombres del andén','Laia','Las familias siguen esperando un tren que ya pasó. El jefe de estación guardaba una copia del manifiesto.',[
    room('estacion','consigna','Abrir el libro de viajeros','Hay seis nombres y una nota: dos personas bajaron antes del túnel.'),
    room('tunel','caja_repuestos','Comparar la lista con el relevo','En la pared hay dos firmas más. Nadie quedó en las vías.')],
    [result('Leer los nombres por radio','morale',9),result('Usar la lista para repartir raciones','food',3)]),
  request('turno','La llave del turno de noche','Pau','La fábrica conserva herramientas en una jaula. Una soldadora dejó instrucciones en el taller.',[
    room('taller','caja','Buscar el croquis','El candado se abre desde dentro. La cuerda llega al puesto de seguridad.'),
    room('fabrica','armario_seguridad','Tirar de la cuerda','El cierre se levanta. De la jaula solo cabe sacar una caja.','clear')],
    [result('Cargar herramientas','materials',5),result('Recuperar el depósito de reserva','fuel',3)]),
  request('cinta','La última cara de la cinta','Aina','En Casa 7 quedó un mensaje para la hija del guarda. La cinta tiene dos caras.',[
    room('casa','despensa_familiar','Escuchar la cara A','«Si me oyes, busca el magnetófono del comedor». Al fondo suenan las campanas.'),
    room('casa','botiquin_casa','Dar la vuelta a la cinta','Una niña dicta dónde dejó las llaves para su padre. El mensaje sigue intacto.','quiet'),
    home('Entregar la grabación','Pau sostiene el casete sin atreverse a darle al botón.')],
    [result('Reunir a las familias para escucharla','morale',8),result('Seguir la pista del armario','materials',3)]),
  request('humo','Una chimenea sin casa','Laia','Desde Can Roure se ve una columna de humo. Averigua si alguien pide ayuda.',[
    outside('Camino de Can Roure',5.5,28.5,'Examinar las brasas','La madera está mojada: alguien quiere producir humo, no calor.'),
    room('masoveria','conservas','Buscar al guardés','Un hombre se protege tras un arcón. Su mano tiene una quemadura.','bandage')],
    [result('Pedirle que señale el granero','food',4),result('Ayudarle a enviar una señal','morale',9)]),
  request('pila','La pila del marcapasos','Aina','Una enfermera llama desde el apeadero. Su equipo de monitorización se ha quedado sin corriente.',[
    room('hospital','armario_urgencias','Recuperar el adaptador','Las pinzas sirven para una batería de mantenimiento.'),
    room('estacion','deposito_mantenimiento','Dar corriente al monitor','La enfermera recupera el pulso del paciente. Hay cajas preparadas para el traslado.','clear')],
    [result('Recoger el material clínico','medicine',4),result('Dedicar el viaje a tranquilizar a la familia','morale',10)]),
  request('campanas','El toque de difuntos','Laia','Alguien toca las campanas del cementerio siguiendo un horario que solo conoce el sepulturero.',[
    room('cementerio','herramientas_enterrador','Leer el calendario','A cada nombre le corresponde una campanada. Hoy falta la de Mercè.'),
    outside('Camino del camposanto',7.5,28.5,'Escuchar la última campana','Un golpe llega desde el camino y alguien deja un hatillo bajo la verja.','quiet')],
    [result('Llevar los nombres a las familias','morale',9),result('Repartir el hatillo','food',3)]),
  request('serra','La frecuencia de socorro','Pau','Dos estaciones se pisan en la misma banda. Encuentra la frecuencia que anotó el operador.',[
    room('central','registro','Leer el parte del operador','Margen del registro: «Socorro en 93,4. El 96,4 solo repite estática».'),
    room('repetidor','mapa_cables','Sintonizar la frecuencia del parte','La emisora responde al indicativo del valle.','dial')],
    [result('Pedir un alijo sanitario','medicine',3),result('Pedir combustible','fuel',3)]),
  request('trinquete','Bajo el eje','Pau','Un vagón bloquea el paso a la ambulancia. No se moverá hasta encontrar la manivela.',[
    room('estacion','deposito_mantenimiento','Recuperar la manivela','Los dientes encajan con el torno de la vía muerta.'),
    outside('Vía muerta',30.5,27.5,'Tensar el torno','El vagón retrocede lo suficiente para dejar libre un carril.','clear')],
    [result('Dar paso a la ambulancia','medicine',3),result('Dar paso al camión cisterna','fuel',3)]),
  request('frio','La cadena de frío','Aina','El dispensario necesita conservar los antibióticos. El mercado aún tiene una cámara aislada.',[
    room('mercado','despensa','Comprobar el termómetro','La aguja está subiendo: el compresor necesita combustible.'),
    room('mercado','surtidor','Arrancar la cámara','El motor tose y vuelve a arrancar. Solo queda un estante libre.','fuelcan')],
    [result('Conservar las dosis','medicine',5),result('Conservar alimentos frescos','food',6)]),
  request('negativos','Los negativos de Núria','Aina','Un carrete muestra los primeros cierres de carretera. Alguien raspó los números de las cajas.',[
    room('casa','botiquin_casa','Revelar el carrete junto al lavabo','En el último fotograma aparece la puerta del laboratorio, todavía abierta.'),
    room('laboratorio','protocolo','Comparar las fechas','La orden de cierre fue anterior a la primera llamada médica.')],
    [result('Hacer pública la cronología','morale',10),result('Usar los registros de suministros','medicine',4)]),
  request('fogones','El comedor del domingo','Aina','Hay gente en el antiguo comedor. Antes de encender el fuego necesitan saber si la entrada es segura.',[
    room('masoveria','conservas','Leer la nota de cocina','El grupo se reunirá donde cruza el camino de Can Roure.'),
    outside('Cruce de Can Roure',5.5,26.5,'Asegurar la entrada','La cocinera puede abrir la puerta sin atraer a los infectados.','clear')],
    [result('Servir primero a los niños','morale',8),result('Preparar raciones para el regreso','food',4)]),
  request('tierra','Tierra en los bolsillos','Laia','El guarda dejó pequeñas bolsas con tierra en dos refugios. Una lleva semillas mezcladas con ceniza.',[
    room('masoveria','herramientas_huerto','Identificar las semillas','Judía del ganxet: las bolsas con hilo azul aún pueden sembrarse.'),
    room('refugio_oculto','reserva_font','Separar las bolsas','Queda suficiente para la siembra o para una cena de todo el grupo.')],
    [result('Entregar simiente a los hortelanos','food',5),result('Preparar una comida de despedida','morale',11)]),
  request('sifon','El sifón inundado','Pau','La bomba del túnel se ha detenido. Un mensaje pintado en el muro indica dónde desviar el agua.',[
    room('tunel','caja_repuestos','Leer las marcas del nivel','La flecha azul señala la galería baja. La roja vuelve hacia la estación.'),
    room('tunel','combustible_bomba','Reconectar el desagüe','El agua desciende y deja al descubierto unas cajas del ferrocarril.','scrap')],
    [result('Llevar recambios','materials',5),result('Recuperar las latas de gasóleo','fuel',3)]),
  request('nombres','La pizarra de urgencias','Aina','Una lista de altas quedó incompleta. Cruza el tablón de la clínica con la libreta de la farmacia.',[
    room('hospital','carro_curas','Copiar las tres iniciales','Dos pacientes recibieron el alta. El tercero fue trasladado sin pasar por recepción.'),
    room('farmacia','caja','Buscar las recetas','La medicación del tercero aparece firmada al día siguiente. Sobrevivió.')],
    [result('Dar la noticia por radio','morale',10),result('Preparar las siguientes dosis','medicine',3)]),
  request('cables','Los cables de la luz roja','Pau','El piloto del repetidor sigue rojo con el motor parado. Comprueba qué alimenta la línea auxiliar.',[
    room('repetidor','fusibles','Seguir el cable auxiliar','La línea no va a la antena: termina en la caseta del guarda.'),
    outside('Caseta del guarda',10.5,20.5,'Escuchar tras la puerta','Una radio pequeña repite un boletín de evacuación.','quiet')],
    [result('Conservar la radio para el grupo','morale',8),result('Desmontar el equipo auxiliar','materials',4)]),
  request('paso','El paso de Font Seca','Laia','El viejo camino permitiría evitar la fábrica. Comprueba ambos extremos antes de enviar a las familias.',[
    outside('Hito de Font Seca',13.5,29.5,'Comprobar la senda','Las marcas de cal giran antes de la barrera.'),
    room('refugio_oculto','primeros_auxilios_font','Comprobar el otro acceso','La salida sigue libre. Puedes reservar el camino para el primer convoy.','clear')],
    [result('Guiar a los enfermos','medicine',3),result('Guiar a los porteadores','food',5)]),
  request('amanecer','La mesa de los ausentes','Aina','Antes del último convoy, la comunidad quiere recuperar dos recuerdos que quedaron atrás.',[
    room('cementerio','reserva_guardia','Recoger el retrato','Al dorso se lee «Can Lluc, vendimia del 89».'),
    room('evacuacion','manifiesto','Recuperar las firmas','Las firmas del reverso coinciden con los nombres del retrato.'),
    home('Preparar la mesa','Pau ha dejado un sitio libre junto a la radio.')],
    [result('Celebrar la vuelta de los vivos','morale',12),result('Reservar provisiones para los que faltan','food',5)])
];
const byId=new Map(requests.map(q=>[q.id,q]));
export function prepareRequests(raw) {
  const completed={};
  for(const q of requests) if([0,1].includes(raw?.completed?.[q.id])) completed[q.id]=raw.completed[q.id];
  const q=byId.get(raw?.active);
  const active=q && !Object.hasOwn(completed,q.id) ? q.id : null;
  const step=active && Number.isInteger(raw?.step) ? Math.min(q.steps.length,Math.max(0,raw.step)) : 0;
  return {active,step,completed};
}
export function availability(s,q) {
  if(s.mode==='free') return true;
  return q.steps.every(step=>!step.site || !({central:!s.finale,laboratorio:s.campaign.act3==='locked',repetidor:s.campaign.act4==='locked',evacuacion:s.campaign.act5==='locked'})[step.site]);
}
export function takeRequest(s,id) {
  const q=byId.get(id), r=s.requests;
  if(!q || r.active || Object.hasOwn(r.completed,id) || !availability(s,q)) return false;
  r.active=id;r.step=0;return true;
}
export function activeRequest(s) {return byId.get(s.requests?.active);}
export function requestPoint(s) {
  const q=activeRequest(s); if(!q) return null;
  const step=q.steps[Math.min(s.requests.step,q.steps.length-1)];
  if(s.inside && s.inside.siteId!==step.site) return {x:4.5,y:5.5,name:'Salida al valle',action:'Salir'};
  if(!s.inside && step.site) return {...SITES.find(site=>site.id===step.site),action:'Entrar'};
  return {...step,action:s.requests.step===q.steps.length?'Decidir':step.action};
}
export function atRequest(s,visible) {
  const q=activeRequest(s); if(!q || s.vehicle.driving) return false;
  const step=q.steps[Math.min(s.requests.step,q.steps.length-1)];
  const p=s.inside??s.player;
  return (s.inside?.siteId??'')===(step.site??'') && Math.hypot(step.x-p.x,step.y-p.y)<1.5 && visible(p,step);
}
export function interactRequest(s,context,option) {
  const q=activeRequest(s),r=s.requests;
  if(!q || !atRequest(s,context.visible)) return {ok:false,text:'Acércate al destino marcado.'};
  if(r.step===q.steps.length) {
    if(![0,1].includes(option)) return {choose:q.options.map(o=>o.label),text:q.steps.at(-1).text};
    const reward=q.options[option];
    if(reward.resource==='morale') s.community.morale=Math.min(100,s.community.morale+reward.amount);
    else s.community.resources[reward.resource]+=reward.amount;
    r.completed[q.id]=option;r.active=null;r.step=0;
    const text=q.title+' · '+reward.label;
    s.community.logs.push(text);return {ok:true,text};
  }
  const step=q.steps[r.step], condition=step.requirement;
  if(condition==='quiet' && context.noise>1) return {ok:false,text:'Guarda silencio. Deja de correr y espera a que cese el ruido.'};
  if(condition==='clear' && context.threat) return {ok:false,text:'Hay un infectado cerca. Distráelo o despeja el lugar.'};
  if(condition==='dial' && option!==0) return option===1 ? {ok:false,text:'Solo estática. Consulta la frecuencia anotada en el diario.'} : {choose:['93,4 MHz','96,4 MHz'],text:'Sintoniza el canal anotado en el registro.'};
  if(['bandage','fuelcan','scrap'].includes(condition)) {
    const inv=s.community.survivors[s.community.active].inventory;
    if(!consumeItem(inv,condition,1)) return {ok:false,text:'Necesitas '+({bandage:'una venda',fuelcan:'un bidón',scrap:'una pieza'})[condition]+'. Puedes recogerlo en Can Lluc.'};
    syncEquipment(s);
  }
  r.step++;s.community.logs.push(q.title+' · '+step.text);
  return {ok:true,text:step.text};
}
