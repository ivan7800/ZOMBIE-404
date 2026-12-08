import {lightStrength} from './atmosphere.mjs';

// The director only selects sounds, music pressure and radio leads. It never places an enemy.
export function pace(now,lastContact,range,state,noise,weather) {
  const injured=state.player.hp<32 || state.player.stamina<12;
  if(range<2) return injured?'crisis':'persecución';
  if(range<4) return 'amenaza';
  if(now-lastContact<16) return 'recuperación';
  if(noise>5 || range<6) return 'sospecha';
  if(lightStrength(now)<.34 || weather==='Temporal') return 'inquietud';
  return 'calma';
}
export const fieldReports=[
  {id:'guardia',fits:s=>s.community.resources.medicine<=2,message:'Hospital comarcal a Can Lluc. ¿Ha aparecido la hoja de guardia?'},
  {id:'noria',fits:s=>s.community.facilities.garden>0,message:'Pau al habla. La noria está perdiendo presión otra vez.'},
  {id:'fogones',fits:s=>s.community.resources.food<5,message:'Aquí Can Roure. Tenemos fogones. Nos falta saber si el cruce está libre.'},
  {id:'identidades',fits:s=>s.player.x>22 && s.player.y>18,message:'Control de estación. Tengo los nombres de los últimos pasajeros.'},
  {id:'campanas',fits:s=>s.player.y>21,message:'Laia al aparato. ¿Has oído las campanas? Hoy falta un toque.'},
  {id:'silbato',fits:s=>s.player.x>19,message:'Dos silbidos cerca de la parada. Hay alguien al otro lado.'},
  {id:'cinta',fits:s=>!!s.briefing,message:'Pau de nuevo. La hija del guarda dejó una cinta en Casa 7.'}
];
export const epilogues={
  rescue:'El camión espera hasta que sube la última persona. Nadie quiere ser el primero en soltar la verja.',
  costly_signal:'En el puesto de socorro escriben los nombres de los que llegan. Para los otros queda una hoja doblada en el bolsillo de Pau.',
  last_voice:'La última transmisión llega sin indicativo. En Can Lluc alguien contesta con tres golpes sobre la mesa.',
  closed_valley:'Se apaga la antena. Laia anota los turnos de mañana en el reverso de una postal.',
  buried_signal:'La frecuencia queda en blanco. La hija del guarda entierra la cinta bajo la encina y marca la corteza con una raya.'
};
