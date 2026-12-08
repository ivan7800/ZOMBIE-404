const defaults: Record<string,[string,string]> = {
  up:["Arriba","KeyW"], down:["Abajo","KeyS"], left:["Izquierda","KeyA"], right:["Derecha","KeyD"],
  sprint:["Correr","ShiftLeft"],interact:["Interactuar","KeyE"],attack:["Golpear","Space"],shoot:["Disparar / claxon","KeyG"],
  lamp:["Linterna","KeyL"],heal:["Vendar","KeyF"],reload:["Recargar","KeyT"],vehicle:["Coche","KeyV"],
  weapon:["Cambiar arma","KeyC"],charge:["Carga","KeyX"],save:["Guardar","KeyP"],base:["Refugio","KeyB"],
  switch:["Cambiar superviviente","KeyQ"],deposit:["Depositar","KeyR"]
};
const directions:Record<string,string>={ArrowUp:"up",ArrowDown:"down",ArrowLeft:"left",ArrowRight:"right"};
const allowed=(code:string)=>/^(Key[A-Z]|Digit[0-9]|Space|ShiftLeft|ShiftRight)$/.test(code);
const label=(code:string)=>code.replace(/^Key|^Digit/,"").replace("Space","Espacio").replace("ShiftLeft","Mayús izq.").replace("ShiftRight","Mayús der.");

export function setupBindings(playing:()=>boolean,action:(name:string)=>void,toggleSprint:()=>boolean) {
  const panel=document.querySelector<HTMLElement>("#bindings")!;
  const held=new Set<string>(), pressed=new Set<string>();
  const mapping=Object.fromEntries(Object.entries(defaults).map(([id,v])=>[id,v[1]]));
  try {
    const saved=JSON.parse(localStorage.getItem("zombie404-bindings")??"null");
    if(saved && Object.keys(mapping).every(id=>allowed(saved[id])) &&
      new Set(Object.keys(mapping).map(id=>saved[id])).size===Object.keys(mapping).length)
      for(const id of Object.keys(mapping)) mapping[id]=saved[id];
  } catch {}
  const buttons=new Map<string,HTMLButtonElement>();
  let awaiting="", sprinting=false;
  function refresh() {
    for(const [id,b] of buttons) b.textContent=defaults[id][0]+" · "+(id===awaiting?"Pulsa una tecla":label(mapping[id]));
  }
  for(const id of Object.keys(defaults)) {
    const b=document.createElement("button");b.type="button";b.className="secondary";buttons.set(id,b);
    b.onclick=()=>{awaiting=id;refresh();};panel.append(b);
  }
  refresh();
  const resolve=(code:string)=>directions[code] ?? Object.keys(mapping).find(id=>mapping[id]===code);
  const reset=()=>{held.clear();pressed.clear();sprinting=false;awaiting="";refresh();};
  function updateHeld(){
    held.clear();for(const code of pressed){const id=resolve(code);if(id && (id!=="sprint" || !toggleSprint()))held.add(id);}
    if(toggleSprint() && sprinting)held.add("sprint");
  }
  window.addEventListener("keydown",event=>{
    if(awaiting && panel.contains(document.activeElement)) {
      event.preventDefault();event.stopImmediatePropagation();
      if(event.code==="Escape"){awaiting="";refresh();return;}
      if(!allowed(event.code)) return;
      const used=Object.keys(mapping).find(id=>mapping[id]===event.code);
      if(used) mapping[used]=mapping[awaiting];
      mapping[awaiting]=event.code;awaiting="";refresh();
      try{localStorage.setItem("zombie404-bindings",JSON.stringify(mapping));}catch{}
      return;
    }
    if(!playing()) return;
    const id=resolve(event.code);
    if(!id) return;
    event.preventDefault();
    if(id==="sprint" && toggleSprint() && !event.repeat) sprinting=!sprinting;
    pressed.add(event.code);updateHeld();
    if(!event.repeat && !["up","down","left","right","sprint"].includes(id)) action(id);
  });
  window.addEventListener("keyup",event=>{pressed.delete(event.code);updateHeld();});
  window.addEventListener("blur",reset);
  document.addEventListener("visibilitychange",reset);
  return {held,reset,label:(id:string)=>label(mapping[id]??id)};
}
