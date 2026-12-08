// Personal profiles and optional daily assignments; independent of UI.
const PROFILES=Object.freeze({
 aina:{trait:"Protectora",description:"Prioriza a los heridos.",preferred:"medical"},
 pau:{trait:"Pragmático",description:"Confía en el trabajo y las reparaciones.",preferred:"maintenance"},
 laia:{trait:"Inquieta",description:"Necesita explorar y recuperar la calma.",preferred:"garden"},
 mar:{trait:"Reservada",description:"Conoce los caminos y la vigilancia.",preferred:"guard"},
 nuria:{trait:"Metódica",description:"Mantiene la disciplina y el contacto.",preferred:"guard"},
 elisenda:{trait:"Solidaria",description:"Busca proteger a los enfermos.",preferred:"medical"},
 miquel:{trait:"Perseverante",description:"Reconstruye lo que otros abandonan.",preferred:"maintenance"}
});
export const JOBS=Object.freeze({rest:"Descanso",garden:"Huerto",medical:"Enfermería",maintenance:"Mantenimiento",guard:"Vigilancia"});
const order=Object.keys(JOBS);
const clamp=v=>Math.max(0,Math.min(100,Math.round(v)));
const bounded=(n,fallback)=>Number.isFinite(n)?clamp(n):fallback;
export function personProfile(p){return Object.hasOwn(PROFILES,p.id)?PROFILES[p.id]:{trait:"Superviviente",description:"Busca un lugar seguro.",preferred:"rest"};}
const pair=(a,b)=>[a.id,b.id].sort().join(":");
export function ensurePeople(c){
 for(const p of c.survivors){
  p.job=Object.hasOwn(JOBS,p.job)?p.job:"rest";
  p.stress=bounded(p.stress,20);p.trust=bounded(p.trust,60);
 }
 const old=c.relationships&&typeof c.relationships==="object"?c.relationships:{};
 const next={};
 for(let i=0;i<c.survivors.length;i++)for(let j=i+1;j<c.survivors.length;j++){
  const key=pair(c.survivors[i],c.survivors[j]);
  next[key]=bounded(Object.hasOwn(old,key)?old[key]:undefined,50);
 }
 c.relationships=next;return c;
}
export function bond(c,a,b){return a===b?100:bounded(c.relationships?.[pair(a,b)],50);}
export function jobAvailable(c,job){
 return job==="rest"||job==="guard"||job==="garden"&&c.facilities.garden>0||job==="medical"&&c.facilities.infirmary>0||job==="maintenance"&&c.facilities.workshop>0;
}
export function cycleJob(c,id){
 ensurePeople(c);const p=c.survivors.find(s=>s.id===id);
 if(!p||!p.alive||p===c.survivors[c.active])return {ok:false,message:"Solo puedes asignar tareas a supervivientes vivos que estén en el refugio."};
 const available=order.filter(j=>jobAvailable(c,j));
 p.job=available[(available.indexOf(p.job)+1)%available.length];
 return {ok:true,message:p.name+" · "+JOBS[p.job]};
}
export function assignmentText(c,p){
 if(!p.alive)return "Fallecido";
 if(p===c.survivors[c.active])return "Expedición · tarea en pausa";
 return JOBS[p.job]??JOBS.rest;
}
export function expeditionMultiplier(p){const rank=p.xp>=90?.02:p.xp>=30?.01:0;return 1+(p.id==="laia"?.045:p.id==="mar"?.025:0)+rank;}
export function dailyPeople(c,shortage){
 ensurePeople(c);
 const living=c.survivors.filter(p=>p.alive),active=c.survivors[c.active];
 let garden=0,medical=0,maintenance=0,guard=0;const notes=[];
 for(const p of living){
  const job=p===active?"rest":p.job;
  const working=p!==active&&job!=="rest"&&jobAvailable(c,job)&&p.hp>=40&&p.fatigue<=65&&p.stress<85&&!shortage;
  if(working){
   const previousXp=p.xp??0;
   p.xp=Math.min(9999,previousXp+1);
   p.fatigue=clamp(p.fatigue+12);
   p.stress=clamp(p.stress+(personProfile(p).preferred===job?-4:3));
   if(job==="garden"&&!garden){garden=1;c.resources.food++;notes.push(p.name+" aporta 1 ración del huerto");}
   if(job==="medical"&&!medical){
    const target=living.filter(q=>q.hp<100||q.infection>0).sort((a,b)=>a.hp-b.hp)[0];
    if(target&&c.resources.medicine>0){medical=1;c.resources.medicine--;target.hp=Math.min(100,target.hp+8);target.infection=Math.max(0,(target.infection??0)-5);notes.push(p.name+" atiende a "+target.name);}
   }
   if(job==="maintenance"&&!maintenance){maintenance=1;notes.push(p.name+" mantiene el refugio");}
   if(job==="guard"&&!guard){guard=1;notes.push(p.name+" vigila Can Lluc");}
   if(previousXp<30&&p.xp>=30)notes.push(p.name+" ha ganado confianza en su tarea · Experimentado");
   if(previousXp<90&&p.xp>=90)notes.push(p.name+" ya conoce cada rincón del refugio · Veterano");
  }else if(p!==active&&job==="rest")p.stress=clamp(p.stress-5);
  p.stress=clamp(p.stress+(shortage?12:c.morale<30?4:-2));
  p.trust=clamp(p.trust+(shortage?-5:c.morale>=60?2:0));
 }
 if(maintenance)c.morale=clamp(c.morale+2);
 const routineIndex=(c.day-1)%living.length;
 const person=living[routineIndex];
 const routines={
  aina:["deja agua hervida junto a la enfermería","anota las vendas que quedan","cubre con una manta a quien descansa"],
  pau:["revisa dos veces el cierre del portón","ordena las herramientas por tamaño","deja una nota junto a la radio"],
  laia:["señala un camino nuevo en el mapa","recoge hojas de la entrada","pregunta si alguien ha oído la acequia"],
  mar:["cambia el turno de vigilancia sin hacer ruido","limpia el barro del umbral","escucha un minuto junto a la valla"],
  nuria:["reparte las tareas del amanecer","cuenta las mantas secas","anota quién vuelve de guardia"],
  elisenda:["deja una taza tibia en la enfermería","comprueba la reserva de agua","ordena el material de cura"],
  miquel:["ajusta una bisagra que chirriaba","separa las piezas que aún sirven","mira el cielo desde el cobertizo"]
 };
 if(person){const choices=routines[person.id]??["ayuda a mantener el refugio en calma"];
  notes.push(person.name+" "+choices[(c.day-1)%choices.length]);}
 for(let i=0;i<living.length;i++)for(let j=i+1;j<living.length;j++){
  const a=living[i],b=living[j];c.relationships[pair(a,b)]=clamp(bond(c,a,b)+(shortage?-3:a.stress<60&&b.stress<60?1:0));
 }
 if(notes.length)c.logs.push("Día "+c.day+": "+notes.join(" · ")+".");
 return {garden,medical,maintenance,guard};
}
export function mourn(c,fallen){
 ensurePeople(c);
 for(const p of c.survivors.filter(s=>s.alive)){p.stress=clamp(p.stress+12+Math.floor(bond(c,p,fallen)/10));p.trust=clamp(p.trust-4);}
}
