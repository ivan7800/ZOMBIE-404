import { setupBindings } from "./ui/bindings";
import { setupGameplaySettings } from "./ui/gameplaySettings";
import "@fontsource/barlow-condensed/latin-700.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import Phaser from "phaser";
import { setupDisplay } from "./ui/display";
import { AudioDirector } from "./audio/AudioDirector";
import { GameScene } from "./scenes/GameScene";
import { activeSlot, selectSlot, clearGame, loadGame } from "./core/save.mjs";
import { setupGamepad } from "./ui/gamepad";
import "./style.css";

const element = <T extends HTMLElement>(id: string) =>
  document.getElementById(id) as T;
const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: "game",
  backgroundColor: "#111916",
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: 1280,
    height: 800,
  },
  render: {
    pixelArt: true,
    antialias: false,
    roundPixels: true,
    powerPreference: "low-power",
  },
  fps: { target: 60, forceSetTimeOut: false },
  scene: [GameScene],
});
const scene = () => game.scene.getScene("GameScene") as GameScene;
const audio = new AudioDirector();
const touch = new Set<string>();
game.registry.set("touch", touch);
const padHeld = new Set<string>();
game.registry.set("padHeld", padHeld);
const sticks = {move:{x:0,y:0}, aim:{x:0,y:0}};
game.registry.set("sticks", sticks);
setupDisplay(game.registry);
setupGameplaySettings(game.registry);
const overlay = element("overlay");
const hud = element("hud");
const intro = element("intro");
const newGame = element<HTMLButtonElement>("newGame");
const continueGame = element<HTMLButtonElement>("continueGame");
const subtitle = element("game-subtitle");
const difficultyHint = element("difficultyHint");
const difficulty = element<HTMLSelectElement>("difficulty");
const notebook = element<HTMLDialogElement>("notebook");
const radio = element<HTMLDialogElement>("radio");
const act2 = element<HTMLDialogElement>("act2");
const act3 = element<HTMLDialogElement>("act3");
const act4 = element<HTMLDialogElement>("act4");
const act5 = element<HTMLDialogElement>("act5");
const fieldEvent = element<HTMLDialogElement>("field-event");
let pendingFieldEvent = "";
const volume = element<HTMLInputElement>("volume");
const mixChannels = ["music", "ambience", "effects","infected","ui"] as const;
const sound = element<HTMLButtonElement>("soundToggle");

let menu = "title";
let tab = "inventory";
let ready = false;
const saveSlot = element<HTMLSelectElement>("saveSlot");
const saveSummary = element("saveSummary");
function refreshSlots() {
  const active = activeSlot();
  saveSlot.value = String(active);
  saveSlot.disabled = menu !== "title" && menu !== "dead";
  for (const option of Array.from(saveSlot.options)) {
    const slot = Number(option.value);
    const saved = loadGame(undefined, slot);
    option.textContent = `Partida ${slot} · ${saved ? (saved.gameOver ? "Finalizada" : "Día " + (saved.community?.day ?? 1)) : "Vacía"}`;
  }
  const saved = loadGame();
  saveSummary.textContent = saved ? (saved.gameOver ? "La comunidad ha caído." : `${saved.mode === "free" ? "Supervivencia libre" : "Campaña"} · Día ${saved.community?.day ?? 1} · ${saved.difficulty ?? "survival"}`) : "Ranura libre. Las otras partidas no se modifican.";
}
saveSlot.addEventListener("change", () => { if (!saveSlot.disabled && !selectSlot(Number(saveSlot.value))) intro.textContent = "No se pudo seleccionar la ranura."; refreshMenu(); });
function refreshMenu() {
  const inProgress = ["pause", "ending", "complete"].includes(menu);
  newGame.disabled = !ready;
  refreshSlots();
  const saved = loadGame();
  continueGame.textContent =
    menu === "complete"
      ? "Seguir explorando"
      : inProgress
        ? "Reanudar"
        : "Continuar";
  continueGame.disabled = !ready || (!inProgress && (!saved || saved.gameOver));
}
function showMenu(message: string, reason: string) {
  touch.clear();
  padHeld.clear();
  audio.setPlaying(false);
  menu = reason;
  subtitle.textContent =
    {
      pause: "PARTIDA EN PAUSA",
      ending: "FIN DEL ACTO I",
      complete: "CAMPAÑA COMPLETADA",
      dead: "CAN LLUC HA CAÍDO",
    }[reason] ?? "TIERRA MUERTA";
  intro.textContent = message;
  hud.hidden = true;
  overlay.classList.add("show");
  refreshMenu();
  (continueGame.disabled ? newGame : continueGame).focus();
}
function hideMenu() {
  audio.setPlaying(true);
  menu = "playing";
  overlay.classList.remove("show");
  hud.hidden = false;
  (document.activeElement as HTMLElement | null)?.blur();
}

game.events.on("ready-to-play", () => {
  ready = true;
  refreshMenu();
});
game.events.on("show-overlay", showMenu);
game.events.on("sound", (name: string, pan=0) => audio.play(name, pan));
game.events.on("infected-voice",(family:string,variant:number,spatial:{gain:number;pan:number;cutoff:number})=>audio.infectedVoice(family,variant,spatial));
game.events.on("tension", (level: number) => audio.tension(level));
let chapterTimer = 0;
game.events.on("chapter", (title: string, line: string) => {
  const card = element("chapter-card");
  element("chapter-title").textContent = title;
  element("chapter-line").textContent = line;
  card.hidden = false;
  window.clearTimeout(chapterTimer);
  chapterTimer = window.setTimeout(() => {
    card.hidden = true;
  }, 4200);
});
game.events.on("ambience", (inside: boolean, night: boolean, weather: string) =>
  audio.ambience(inside, night, weather),
);

newGame.addEventListener("click", () => {
  const saved = loadGame();
  if (
    saved &&
    !saved.gameOver &&
    !window.confirm("¿Sustituir la partida guardada?")
  )
    return;
  if (!clearGame()) {
    intro.textContent =
      "El navegador impide borrar el guardado. Puedes seguir jugando durante esta sesión.";
  }
  audio.unlock();
  if (
    scene().startRun(
      false,
      element<HTMLSelectElement>("mode").value,
      difficulty.value,
    )
  )
    hideMenu();
});
continueGame.addEventListener("click", () => {
  audio.unlock();
  if (["pause", "ending", "complete"].includes(menu)) {
    scene().resume();
    hideMenu();
  } else if (scene().startRun(true, "campaign", "survival")) hideMenu();
  else {
    intro.textContent = "No se ha podido recuperar la partida.";
    refreshMenu();
  }
});
difficulty.addEventListener("change", () => {
  difficultyHint.textContent =
    {
      story:
        "Más suministros, menos patrullas y retirada a la masía tras una herida crítica.",
      survival: "Muerte permanente de los supervivientes.",
      nightmare:
        "Los infectados ven y oyen más lejos. Menos cartuchos, más patrullas y asedios más duros.",
    }[difficulty.value] ?? "";
});

function refreshAudio() {
  sound.textContent = audio.isEnabled ? "Sonido activo" : "Sonido silenciado";
  sound.setAttribute("aria-pressed", String(!audio.isEnabled));
  volume.value = String(Math.round(audio.level * 100));
  for(const channel of mixChannels)element<HTMLInputElement>("mix-"+channel).value=String(Math.round(audio.mixLevel(channel)*100));
}
sound.addEventListener("click", () => {
  audio.toggle();
  audio.unlock();
  refreshAudio();
});
volume.addEventListener("input", () => {
  audio.setLevel(Number(volume.value) / 100);
  audio.unlock();
});
for(const channel of mixChannels){const slider=element<HTMLInputElement>("mix-"+channel);slider.addEventListener("input",()=>{audio.setMixLevel(channel,Number(slider.value)/100);audio.unlock();});}
refreshAudio();
document.addEventListener("click",event=>{if(event.target instanceof Element && event.target.closest("button")) audio.play("ui");});

for (const button of document.querySelectorAll<HTMLButtonElement>(
  "[data-move]",
)) {
  const direction = button.dataset.move!;
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    touch.add(direction);
    button.setPointerCapture(event.pointerId);
  });
  for (const event of ["pointerup", "pointercancel", "lostpointercapture"]) {
    button.addEventListener(event, () => touch.delete(direction));
  }
}
for (const button of document.querySelectorAll<HTMLButtonElement>(
  "[data-action]",
)) {
  button.addEventListener("click", () =>
    scene().action(button.dataset.action!),
  );
}

const mapZoom=element<HTMLSelectElement>("mapZoom");
const mapLayer=element<HTMLSelectElement>("mapLayer");
const mapScroll=element("mapScroll");
const fieldMap=element<HTMLCanvasElement>("fieldMap");
mapZoom.onchange=()=>{ fieldMap.style.width=(100*Number(mapZoom.value))+"%"; };
mapLayer.onchange=()=>renderNotebook();
fieldMap.onclick=event=>{
  const bounds=fieldMap.getBoundingClientRect();
  const data=scene().notebook("map").map;
  if(!data) return;
  element("notebookNotice").textContent=scene().markMap((event.clientX-bounds.left)/bounds.width*data.size,(event.clientY-bounds.top)/bounds.height*data.size);
  renderNotebook();
};
function renderNotebook(focusAction?: string) {
  const data = scene().notebook(tab);
  element("notebookSummary").textContent = data.summary;
  notebook.dataset.section=tab;
  const meters=element("notebookMeters");
  meters.replaceChildren();
  const values=("meters" in data ? data.meters : []) ?? [];
  meters.hidden=!values.length;
  for(const value of values){
    const label=document.createElement("label");
    const meter=document.createElement("meter");
    meter.min=0;meter.max=Math.max(1,value.max);meter.value=Math.max(0,Math.min(value.max,value.value));
    label.textContent=`${value.label} · ${value.value}/${value.max}`;
    meter.setAttribute("aria-label",value.label);label.append(meter);meters.append(label);
  }
  for (const button of document.querySelectorAll<HTMLButtonElement>(
    "[data-tab]",
  )) {
    button.setAttribute("aria-pressed", String(button.dataset.tab === tab));
  }
  const list = element("notebookRows");
  list.replaceChildren();
  let category="";
  for (const row of data.rows as {
    title: string;
    detail?: string;
    action?: string;
    button?: string;
    disabled?: boolean;
    category?: string;
  }[]) {
    if(row.category && row.category!==category){
      category=row.category;
      const heading=document.createElement("li");heading.className="notebook-category";heading.textContent=category;list.append(heading);
    }
    const entry = document.createElement("li");
    const text = document.createElement("span");
    const title = document.createElement("strong");
    title.textContent = row.title;
    text.append(title);
    if (row.detail) {
      const detail = document.createElement("small");
      detail.textContent = row.detail;
      text.append(detail);
    }
    entry.append(text);
    if (row.action) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "secondary";
      button.textContent = row.button ?? "";
      button.disabled = !!row.disabled;
      const action = row.action;
      button.addEventListener("click", () => {
        element("notebookNotice").textContent =
          scene().notebookAction(action) ?? "";
        renderNotebook(action);
      });
      entry.append(button);
      list.append(entry);
      if (action === focusAction)
        (button.disabled
          ? notebook.querySelector<HTMLButtonElement>('[aria-pressed="true"]')
          : button
        )?.focus();
    } else list.append(entry);
  }
  const canvas = element<HTMLCanvasElement>("fieldMap");
  canvas.hidden = mapScroll.hidden = element("mapTools").hidden = !data.map;
  if (data.map) {
    const ctx = canvas.getContext("2d")!;
    const m = data.map;
    const size = canvas.width / m.size;
    ctx.fillStyle = "#26372b";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#596057";
    for(const key of m.roads){const [x,y]=key.split(",").map(Number);ctx.fillRect(x*size,y*size,size+0.5,size+0.5);}
    ctx.strokeStyle="#b9a97b55";ctx.lineWidth=1;
    ctx.strokeRect(0,0,26*size,26*size);
    const marker = (x: number, y: number, color: string, radius: number) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x * size, y * size, radius, 0, Math.PI * 2);
      ctx.fill();
    };
    if(mapLayer.value!=="route") for (const site of m.sites) marker(site.x, site.y, "#9cba9e", 6);
    for (const goal of m.goals)
      marker(
        goal.x,
        goal.y,
        goal.stage === m.stage ? "#f4bd73" : "#8b856f",
        goal.stage === m.stage ? 8 : 4,
      );
    if(mapLayer.value==="all") for (const loot of m.loot) marker(loot.x, loot.y, "#ad835f", 3);
    if(mapLayer.value==="all") for (const find of m.fieldEvents) marker(find.x, find.y, "#8ee3ea", 4);
    if(m.route?.length) {
      ctx.strokeStyle="#f1bf79";ctx.lineWidth=1.5;ctx.beginPath();
      m.route.forEach((point,index)=>{if(index)ctx.lineTo(point.x*size,point.y*size);else ctx.moveTo(point.x*size,point.y*size);});
      ctx.stroke();
    }
    if(m.destination){ctx.strokeStyle="#ffe8b2";ctx.strokeRect(m.destination.x*size-5,m.destination.y*size-5,10,10);}
    if (m.vehicle) marker(m.vehicle.x, m.vehicle.y, "#93b6ba", 5);
    marker(m.base.x, m.base.y, "#efe0b9", 7);
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    const x = m.player.x * size,
      y = m.player.y * size;
    ctx.beginPath();
    ctx.moveTo(x - 9, y);
    ctx.lineTo(x + 9, y);
    ctx.moveTo(x, y - 9);
    ctx.lineTo(x, y + 9);
    ctx.stroke();
  }
}
game.events.on("open-notebook", (section: string) => {
  touch.clear();
  tab = section;
  element("notebookNotice").textContent = "";
  renderNotebook();
  notebook.showModal();
});
for (const button of document.querySelectorAll<HTMLButtonElement>(
  "[data-tab]",
)) {
  button.addEventListener("click", () => {
    tab = button.dataset.tab!;
    element("notebookNotice").textContent = "";
    renderNotebook();
  });
}
game.events.on("radio-choice", () => {
  touch.clear();
  radio.showModal();
});
game.events.on("act2-choice", () => {
  touch.clear();
  act2.showModal();
});
game.events.on("act3-choice", () => {
  touch.clear();
  act3.showModal();
});
game.events.on("act4-choice", () => {
  touch.clear();
  act4.showModal();
});
game.events.on("act5-choice", () => {
  touch.clear();
  act5.showModal();
});
game.events.on(
  "field-event",
  (event: {
    id: string;
    name: string;
    detail: string;
    quiet: string;
    loud: string;
  }) => {
    touch.clear();
    pendingFieldEvent = event.id;
    element("field-event-title").textContent = event.name;
    element("field-event-detail").textContent = event.detail;
    element("field-event-quiet").textContent = event.quiet;
    element("field-event-loud").textContent = event.loud;
    fieldEvent.showModal();
  },
);
for (const choice of ["quiet", "loud"]) {
  element(`field-event-${choice}`).addEventListener("click", () => {
    fieldEvent.close();
    scene().finishFieldEvent(pendingFieldEvent, choice === "loud");
  });
}
const requestChoice=element<HTMLDialogElement>("request-choice");
game.events.on("request-choice",(text:string,options:string[])=>{
  touch.clear();
  element("request-detail").textContent=text;
  element("request-first").textContent=options[0];
  element("request-second").textContent=options[1];
  requestChoice.showModal();
});
for(const [index,id] of ["request-first","request-second"].entries())
  element(id).addEventListener("click",()=>{requestChoice.close();scene().requestInteraction(index);});
const briefing = element<HTMLDialogElement>("briefing");
game.events.on("briefing", () => { touch.clear(); briefing.showModal(); });
for (const choice of ["carry","leave"]) element("brief-"+choice).addEventListener("click", () => {
  if (scene().finishBriefing(choice === "carry")) briefing.close();
  else element("brief-carry").textContent = "Sin espacio o sin existencias · puedes reservarla";
});
for (const panel of [notebook, radio, act2, act3, act4, act5, fieldEvent, briefing, requestChoice]) {
  panel.querySelector("[data-close]")!.addEventListener("click", () => {
    panel.close();
    scene().closePanel();
  });
  panel.addEventListener("close", () => scene().closePanel());
}
element("transmit").addEventListener("click", () => {
  radio.close();
  scene().finishAct("signal");
});
element("disconnect").addEventListener("click", () => {
  radio.close();
  scene().finishAct("silence");
});
element("inviteGroup").addEventListener("click", () => {
  act2.close();
  scene().finishActTwo("invite");
});
element("observeGroup").addEventListener("click", () => {
  act2.close();
  scene().finishActTwo("observe");
});
element("warnRefuges").addEventListener("click", () => {
  act3.close();
  scene().finishActThree("warn");
});
element("concealResearch").addEventListener("click", () => {
  act3.close();
  scene().finishActThree("conceal");
});
element("evacuateStation").addEventListener("click", () => {
  act4.close();
  scene().finishActFour("station");
});
element("evacuateMasia").addEventListener("click", () => {
  act4.close();
  scene().finishActFour("masia");
});
element("signalOutside").addEventListener("click", () => {
  act5.close();
  scene().finishActFive("alarm");
});
element("isolateValley").addEventListener("click", () => {
  act5.close();
  scene().finishActFive("isolate");
});

window.addEventListener("keydown", (event) => {
  if(menu==="playing" && event.key==="Escape" && !event.repeat && !document.querySelector("dialog[open]")) {
    event.preventDefault(); scene().pause(); return;
  }
  if (
    menu === "playing" &&
    !notebook.open &&
    !radio.open &&
    !act2.open &&
    !act3.open &&
    !act4.open &&
    !act5.open &&
    !fieldEvent.open && !briefing.open &&
    ["Tab", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(
      event.key,
    )
  ) {
    if (
      event.key === "Tab" &&
      !event.shiftKey &&
      document.activeElement === document.body
    ) {
      event.preventDefault();
      scene().action("notebook");
    }
    if (event.key.startsWith("Arrow")) event.preventDefault();
  }
});
window.addEventListener("blur", () => {
  touch.clear();
  padHeld.clear();
  if (ready) scene().keysReset();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && ready && menu === "playing") {
    touch.clear();
    scene().keysReset();
    scene().persist(false);
  }
});
window.addEventListener("pagehide", () => {
  if (ready && menu === "playing") scene().persist(false);
});

window.addEventListener("keydown", () => game.registry.set("lastInput","keyboard"));
window.addEventListener("pointerdown", event => game.registry.set("lastInput",event.pointerType==="touch" ? "touch" : "keyboard"));
game.events.on("rumble",(strength:number)=>{
  const pad=Array.from(navigator.getGamepads?.() ?? []).find(p=>p?.connected && p.mapping==="standard");
  pad?.vibrationActuator?.playEffect("dual-rumble",{duration:65,weakMagnitude:strength,strongMagnitude:strength/2})?.catch(()=>{});
});
const bindings=setupBindings(()=>ready && menu==="playing" && !document.querySelector("dialog[open]"),name=>scene().action(name),()=>game.registry.get("toggleSprint")===true);
game.registry.set("bindings",bindings);
setupGamepad({
  held: padHeld,
  sticks,
  deadzone: () => game.registry.get("stickZone") ?? 0.2,
  status: element("gamepadStatus"),
  isPlaying: () => ready && menu === "playing",
  markActive: () => game.registry.set("lastInput","pad"),
  action: name => scene().action(name),
  menuRoot: () => document.querySelector<HTMLElement>("dialog[open]") ?? (menu !== "playing" ? overlay : null),
  back: () => {
    const panel = document.querySelector<HTMLDialogElement>("dialog[open]");
    if (panel) { panel.close(); scene().closePanel(); }
    else if (["pause", "ending", "complete"].includes(menu) && !continueGame.disabled) continueGame.click();
  },
});
refreshSlots();

if (
  "serviceWorker" in navigator &&
  /^https?:$/.test(location.protocol) &&
  import.meta.env.PROD
) {
  navigator.serviceWorker
    .register("./sw.js")
    .catch((error) => console.warn("Modo sin conexión no disponible.", error));
}
