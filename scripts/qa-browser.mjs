import assert from "node:assert/strict";
import { discoverChromePage } from "./chrome-readiness.mjs";
import { spawn } from "node:child_process";
import { mkdtemp, rm, readFile, mkdir, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join, resolve, sep, extname } from "node:path";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../dist/", import.meta.url));
const profile = await mkdtemp(join(tmpdir(), "zombie404-chrome-"));
const prefix = "/ZOMBIE-404/";
const mime = {".html":"text/html",".js":"text/javascript",".css":"text/css",".png":"image/png",".webmanifest":"application/manifest+json",".woff2":"font/woff2",".woff":"font/woff"};
const server = createServer(async (req,res) => {
  try {
    const pathname = new URL(req.url, "http://localhost").pathname;
    if (!pathname.startsWith(prefix)) throw Error("scope");
    const path = resolve(root, decodeURIComponent(pathname.slice(prefix.length)) || "index.html");
    if (!path.startsWith(resolve(root) + sep)) throw Error("path");
    res.writeHead(200, {"Content-Type": mime[extname(path)] ?? "application/octet-stream", "Cache-Control":"no-store"});
    res.end(await readFile(path));
  } catch { if (!res.headersSent) res.writeHead(404); res.end(); }
});
const sleep = ms => new Promise(r=>setTimeout(r,ms));
async function wait(fn,label,ms=30000) {
  const deadline = Date.now()+ms; let last;
  while(Date.now()<deadline) {
    try { const result=await fn(); if(result)return result; } catch(e){last=e;}
    await sleep(100);
  }
  throw Error("Timeout: "+label+(last?": "+last.message:""));
}
let browser, ws, closed=false, browserError, browserExit;
let chromeStderr="";
let nextId=0; const pending=new Map(), errors=[];
function send(method,params={}) {
  const id=++nextId;
  return new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>{pending.delete(id);reject(Error("CDP timeout: "+method));},method==="Page.captureScreenshot"?60000:15000);
    pending.set(id,{resolve,reject,timer});
    ws.send(JSON.stringify({id,method,params}));
  });
}
async function evaluate(expression) {
  const r=await send("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true,userGesture:true});
  if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description??r.exceptionDetails.text);
  return r.result.value;
}
async function click(id) {
  const point=await evaluate("(()=>{const r=document.getElementById("+JSON.stringify(id)+").getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()");
  await send("Input.dispatchMouseEvent",{type:"mousePressed",...point,button:"left",clickCount:1});
  await send("Input.dispatchMouseEvent",{type:"mouseReleased",...point,button:"left",clickCount:1});
}
async function escape() {
  await send("Page.bringToFront");
  await wait(()=>evaluate("document.hasFocus() && document.visibilityState===\'visible\'"),"focus before Escape");
  await evaluate("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))");
  const key={key:"Escape",code:"Escape",windowsVirtualKeyCode:27,nativeVirtualKeyCode:27};
  await send("Input.dispatchKeyEvent",{type:"keyDown",...key});
  await sleep(120);
  await send("Input.dispatchKeyEvent",{type:"keyUp",...key});
}
async function capture(name) {
  const folder=resolve("qa-artifacts");
  await mkdir(folder,{recursive:true});
  console.log("Visual QA: capturing "+name);
  const result=await send("Page.captureScreenshot",{format:"png",fromSurface:true,captureBeyondViewport:false});
  const bytes=Buffer.from(result.data,"base64");
  assert.ok(bytes.length>10000,"rendered screenshot is not empty");
  await writeFile(join(folder,name+".png"),bytes);
}
const ready=()=>evaluate("Boolean(document.querySelector('#game canvas') && document.querySelector('#newGame') && !document.querySelector('#newGame').disabled)");
try {
  await new Promise((r,j)=>{server.once("error",j);server.listen(0,"127.0.0.1",r);});
  const url="http://127.0.0.1:"+server.address().port+prefix;
  browser=spawn(process.env.CHROME_BIN||"google-chrome",["--headless","--no-sandbox","--disable-dev-shm-usage","--disable-background-networking","--remote-debugging-port=0","--user-data-dir="+profile,"--window-size=1280,900","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","about:blank"],{stdio:["ignore","ignore","pipe"]});
  browser.once("error",e=>{browserError=e;});
  browser.once("exit",(code,signal)=>{browserExit={code,signal};});
  browser.stderr.on("data",chunk=>{chromeStderr=(chromeStderr+chunk.toString()).slice(-8192);});
  const page=await discoverChromePage({
    readPort:()=>readFile(join(profile,"DevToolsActivePort"),"utf8"),
    checkProcess:()=>{
      if(browserError)throw browserError;
      if(browserExit)throw Error("Chrome exited: "+JSON.stringify(browserExit));
    },
    fetchPages:async(port,timeoutMs)=>{
      const response=await fetch("http://127.0.0.1:"+port+"/json/list",{signal:AbortSignal.timeout(timeoutMs)});
      if(!response.ok)throw Error("DevTools HTTP "+response.status);
      return response.json();
    }
  });
  assert.ok(page?.webSocketDebuggerUrl);
  ws=new WebSocket(page.webSocketDebuggerUrl);
  ws.addEventListener("message",e=>{
    const m=JSON.parse(e.data);
    if(m.id&&pending.has(m.id)){
      const p=pending.get(m.id);pending.delete(m.id);clearTimeout(p.timer);
      if(m.error)p.reject(Error(m.error.message));else p.resolve(m.result);
    }
    if(m.method==="Runtime.exceptionThrown")errors.push(m.params.exceptionDetails.exception?.description??m.params.exceptionDetails.text);
  });
  await new Promise((r,j)=>{ws.addEventListener("open",r,{once:true});ws.addEventListener("error",j,{once:true});});
  await send("Page.enable");await send("Runtime.enable");
  await send("Page.bringToFront");
  await send("Emulation.setFocusEmulationEnabled",{enabled:true});
  await send("Emulation.setDeviceMetricsOverride",{width:1280,height:900,deviceScaleFactor:1,mobile:false});
  // Observe actual Web Audio source starts in this QA browser only; never instrument production code.
  await send("Page.addScriptToEvaluateOnNewDocument",{source:`(()=>{
    const p=globalThis.AudioBufferSourceNode?.prototype;if(!p)return;
    const start=p.start;window.__qaVoiceStarts=0;window.__qaVoiceActive=0;
    p.start=function(...args){const result=start.apply(this,args);
      if(this.buffer?.sampleRate===22050&&this.buffer.duration<2.6){
        const samples=this.buffer.getChannelData(0);
        if(samples.some(v=>Math.abs(v)>.1)){window.__qaVoiceStarts++;window.__qaVoiceActive++;this.addEventListener("ended",()=>window.__qaVoiceActive--,{once:true});}
      }return result;
    };
  })()`});
  await send("Page.navigate",{url});
  await wait(ready,"menu and Phaser canvas");
  assert.equal(await evaluate("document.querySelector('#continueGame').disabled"),true);
  await capture("01-menu");
  await click("newGame");
  await wait(()=>evaluate("!document.querySelector('#hud').hidden"),"new game");
  await sleep(500);
  await capture("02-can-lluc");
  const useKey={key:"e",code:"KeyE",windowsVirtualKeyCode:69,nativeVirtualKeyCode:69};
  await send("Input.dispatchKeyEvent",{type:"keyDown",...useKey});
  await send("Input.dispatchKeyEvent",{type:"keyUp",...useKey});
  await wait(()=>evaluate("document.querySelector('#briefing').open"),"short interaction opens briefing");
  await click("brief-leave");
  await wait(()=>evaluate("JSON.parse(localStorage.getItem('zombie404-save-v2')).briefing==='leave'"),"briefing choice saved");
  await escape();
  await wait(()=>evaluate("document.querySelector('#overlay').classList.contains('show')"),"pause");
  const saved=await evaluate("JSON.parse(localStorage.getItem('zombie404-save-v2'))");
  assert.equal(saved.version,2);assert.equal(saved.gameOver,false);
  await wait(()=>evaluate("Boolean(navigator.serviceWorker.controller)"),"service worker active");
  await send("Page.reload");
  await wait(ready,"reload");
  await evaluate("(()=>{const s=document.querySelector('#saveSlot');s.value='2';s.dispatchEvent(new Event('change'));})()");
  assert.equal(await evaluate("document.querySelector('#continueGame').disabled"),true);
  await evaluate("(()=>{const s=document.querySelector('#saveSlot');s.value='1';s.dispatchEvent(new Event('change'));})()");
  assert.equal(await evaluate("document.querySelector('#continueGame').disabled"),false);
  await evaluate("(()=>{window.__qaPad={connected:true,index:0,mapping:'standard',axes:[0,0],buttons:Array.from({length:16},()=>({pressed:false,value:0}))};Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>{window.__qaPoll=(window.__qaPoll||0)+1;return [window.__qaPad]}});document.querySelector('#continueGame').focus();})()");
  await wait(()=>evaluate("document.querySelector('#gamepadStatus').textContent.includes('conectado')"),"gamepad detected");
  const neutral = async()=>{
    const n=await evaluate("window.__qaPoll||0");
    await wait(()=>evaluate("document.hasFocus() && (window.__qaPoll||0)>="+(n+4)),"four gamepad polls while focused");
  };
  await neutral();
  await evaluate("window.__qaPad.buttons[0]={pressed:true,value:1}");
  await wait(()=>evaluate("!document.querySelector('#hud').hidden"),"resume using gamepad");
  await evaluate("window.__qaPad.buttons[0]={pressed:false,value:0}");
  await neutral();
  await evaluate("window.__qaPad.axes=[0.8,0]");
  await neutral();
  await sleep(900);
  await evaluate("window.__qaPad.axes=[0,0]");
  await neutral();
  await evaluate("window.__qaPad.buttons[9]={pressed:true,value:1}");
  await wait(()=>evaluate("document.querySelector('#overlay').classList.contains('show')"),"gamepad pause");
  await evaluate("window.__qaPad.buttons[9]={pressed:false,value:0}");
  const moved=await evaluate("JSON.parse(localStorage.getItem('zombie404-save-v2')).player");
  assert.ok(Math.hypot(moved.x-saved.player.x,moved.y-saved.player.y)>0.05,"gamepad moved survivor");
  await wait(()=>evaluate("document.querySelector('#overlay').classList.contains('show')"),"second pause");
  server.closeAllConnections();
  await new Promise(r=>server.close(r));closed=true;
  await send("Page.reload");
  await wait(ready,"offline PWA reload");
  await click("continueGame");
  await wait(()=>evaluate("!document.querySelector('#hud').hidden"),"offline resume");
  // Independent interior render fixture, after validating normal offline recovery.
  // Resume can expose the HUD before the browser delivers the first active frame.
  // Wait for the focused document and two animation frames, then use a genuine key.
  await send("Page.bringToFront");
  await wait(()=>evaluate("document.hasFocus() && document.visibilityState==='visible'"),"offline focus");
  await evaluate("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))");
  await escape();
  await wait(()=>evaluate("document.querySelector('#overlay').classList.contains('show')"),"pause for interior fixture");
  await evaluate("(()=>{const key='zombie404-save-v2';const s=JSON.parse(localStorage.getItem(key));s.inside={siteId:'taller',x:4.5,y:5.5};localStorage.setItem(key,JSON.stringify(s));})()");
  await send("Page.reload");
  await wait(ready,"interior fixture reload");
  await click("continueGame");
  await wait(()=>evaluate("!document.querySelector('#hud').hidden && document.querySelector('#place').textContent.toLowerCase().includes('taller')"),"interior rendered");
  await sleep(350);
  await capture("03-taller");
  // Exercise independent audio levels and their persistence without requiring speakers.
  // Exercise visual settings live while the pause menu is open.
  await escape();
  await wait(()=>evaluate("document.querySelector('#overlay').classList.contains('show')"),"visual settings pause");
  await evaluate("(()=>{for(const [id,value] of [['music',23],['ambience',61],['effects',84],['infected',79],['ui',45]]){const e=document.querySelector('#mix-'+id);e.value=String(value);e.dispatchEvent(new Event('input'));}})()");
  assert.deepEqual(await evaluate("JSON.parse(localStorage.getItem('zombie404-mix-v1'))"),{music:.23,ambience:.61,effects:.84,infected:.79,ui:.45});
  await evaluate("(()=>{const e=document.querySelector('#screen-lighting');e.value='off';e.dispatchEvent(new Event('input'));})()");
  await wait(()=>evaluate("document.querySelector('.scene-lighting').hidden"),"lighting disabled immediately");
  await evaluate("(()=>{const e=document.querySelector('#screen-lighting');e.value='full';e.dispatchEvent(new Event('input'));const w=document.querySelector('#screen-weather');w.checked=false;w.dispatchEvent(new Event('input'));})()");
  await wait(()=>evaluate("!document.querySelector('.scene-lighting').hidden"),"lighting restored");
  assert.equal(await evaluate("JSON.parse(localStorage.getItem('zombie404-display-v1')).weather"),false);
  await evaluate("(()=>{const w=document.querySelector('#screen-weather');w.checked=true;w.dispatchEvent(new Event('input'));const k='zombie404-save-v2';const s=JSON.parse(localStorage.getItem(k));s.inside=null;s.time=180;localStorage.setItem(k,JSON.stringify(s));})()");
  await send("Page.reload");
  await wait(ready,"night storm reload");
  assert.deepEqual(await evaluate("['music','ambience','effects'].map(k=>document.querySelector('#mix-'+k).value)"),["23","61","84"]);
  await click("continueGame");
  await wait(()=>evaluate("!document.querySelector('#hud').hidden && document.querySelector('#climate').textContent.includes('TEMPORAL')"),"night storm");
  await sleep(350);
  await capture("04-temporal-nocturno");
  await escape();
  await wait(()=>evaluate("document.querySelector('#overlay').classList.contains('show')"),"fog fixture pause");
  await evaluate("(()=>{const k='zombie404-save-v2';const s=JSON.parse(localStorage.getItem(k));s.time=360;localStorage.setItem(k,JSON.stringify(s));})()");
  await send("Page.reload");
  await wait(ready,"fog reload");
  await click("continueGame");
  await wait(()=>evaluate("!document.querySelector('#hud').hidden && document.querySelector('#climate').textContent.includes('NIEBLA')"),"fog exterior");
  await sleep(350);
  await capture("05-niebla");
  // Exercise the real notebook, including accessibility meters and section navigation.
  await evaluate("document.querySelector('[data-action=notebook]').click()");
  await wait(()=>evaluate("document.querySelector('#notebook').open"),"notebook open");
  assert.equal(await evaluate("document.querySelectorAll('#notebookMeters meter').length"),2);
  assert.equal(await evaluate("document.querySelectorAll('#notebookRows .notebook-category').length"),2);
  await capture("06-cuaderno");
  await evaluate("document.querySelector('[data-tab=map]').click()");
  assert.equal(await evaluate("document.querySelector('#notebookMeters').hidden && !document.querySelector('#fieldMap').hidden"),true);
  await evaluate("document.querySelector('#notebook [data-close]').click()");
  await wait(()=>evaluate("!document.querySelector('#notebook').open"),"notebook closed");
  // Load each interior fixture using the isolated browser profile, not a player save.
  for(const [id,sign] of [["farmacia","FARMÀCIA"],["mercado","QUEVIURES"],["central","CENTRAL"],["laboratorio","LABORATORI"],["repetidor","REPETIDOR"],["evacuacion","EVACUACIÓ"]]){
    await escape();
    await wait(()=>evaluate("document.querySelector('#overlay').classList.contains('show')"),"pause "+id);
    await evaluate("(()=>{const k='zombie404-save-v2';const s=JSON.parse(localStorage.getItem(k));s.inside={siteId:"+JSON.stringify(id)+",x:4.5,y:5.5};localStorage.setItem(k,JSON.stringify(s));})()");
    await send("Page.reload");
    await wait(ready,"reload "+id);
    await click("continueGame");
    await wait(()=>evaluate("!document.querySelector('#hud').hidden && document.querySelector('#roomSign').textContent.includes("+JSON.stringify(sign)+")"),"render "+id);
    await sleep(250);
    await capture("07-"+id);
  }
  // New exterior approach and three actual enter/exit interactions.
  for(const [id,x,y,sign] of [["hospital",29,10,"HOSPITAL"],["estacion",30,30,"ESTACIÓ"],["cementerio",8,30,"CEMENTIRI"],["casa",27,5,"TIL·LERS"],["masoveria",5,31,"CAN ROURE"],["tunel",28,23,"GALERIA"],["fabrica",31,13,"FÀBRICA"],["refugio_oculto",13,31,"FONT SECA"]]){
    await escape();
    await wait(()=>evaluate("document.querySelector('#overlay').classList.contains('show')"),"pause expansion "+id);
    await evaluate("(()=>{const k='zombie404-save-v2';const s="+JSON.stringify(saved)+";s.inside=null;s.player.x="+x+";s.player.y="+y+";s.vehicle.driving=false;localStorage.setItem(k,JSON.stringify(s));})()");
    await send("Page.reload");
    await wait(ready,"reload expansion "+id);
    await click("continueGame");
    await wait(()=>evaluate("!document.querySelector('#hud').hidden"),"exterior expansion "+id);
    await sleep(200);
    await capture("08-exterior-"+id);
    const interact={key:"e",code:"KeyE",windowsVirtualKeyCode:69,nativeVirtualKeyCode:69};
    await send("Input.dispatchKeyEvent",{type:"keyDown",...interact});
    await sleep(180);
    await send("Input.dispatchKeyEvent",{type:"keyUp",...interact});
    await wait(()=>evaluate("document.querySelector('#roomSign').textContent.includes("+JSON.stringify(sign)+") && !document.querySelector('#roomSign').hidden"),"enter "+id);
    await capture("09-interior-"+id);
    await send("Input.dispatchKeyEvent",{type:"keyDown",...interact});
    await sleep(180);
    await send("Input.dispatchKeyEvent",{type:"keyUp",...interact});
    await wait(()=>evaluate("(()=>{const s=JSON.parse(localStorage.getItem('zombie404-save-v2'));return !s.inside && s.player.x==="+x+" && s.player.y==="+y+" && !document.querySelector('dialog[open]') && document.querySelector('#roomSign').hidden})()"),"exit "+id);
  }
  // Survivor transaction in the production UI, persisted across reload.
  await escape();
  await wait(()=>evaluate("document.querySelector('#overlay').classList.contains('show')"),"pause survivor fixture");
  await evaluate("(()=>{const k='zombie404-save-v2';const s=JSON.parse(localStorage.getItem(k));s.inside=null;s.player.x=26.5;s.player.y=16.5;s.vehicle.driving=false;s.community.morale=50;s.community.survivors[s.community.active].inventory.items={bandage:1};localStorage.setItem(k,JSON.stringify(s));})()");
  await send("Page.reload");
  await wait(ready,"survivor fixture reload");
  await click("continueGame");
  await wait(()=>evaluate("!document.querySelector('#hud').hidden"),"survivor exterior");
  await send("Input.dispatchKeyEvent",{type:"keyDown",key:"e",code:"KeyE",windowsVirtualKeyCode:69,nativeVirtualKeyCode:69});
  await sleep(180);
  await send("Input.dispatchKeyEvent",{type:"keyUp",key:"e",code:"KeyE",windowsVirtualKeyCode:69,nativeVirtualKeyCode:69});
  await wait(()=>evaluate("document.querySelector('#field-event').open && document.querySelector('#field-event-title').textContent.includes('Elisenda')"),"survivor dialog");
  await capture("10-superviviente");
  await click("field-event-quiet");
  await wait(()=>evaluate("(()=>{const s=JSON.parse(localStorage.getItem('zombie404-save-v2'));return s.fieldEvents.includes('elisenda') && s.community.morale===56 && s.community.survivors[s.community.active].inventory.items.bandage===0})()"),"donation persisted");
  // A sleeper at close range wakes, and the changed role state survives the save.
  await wait(()=>evaluate("!document.querySelector(\'#field-event\').open && !document.querySelector(\'#hud\').hidden"),"survivor dialog closed");
  await escape();
  await wait(()=>evaluate("document.querySelector('#overlay').classList.contains('show')"),"pause infected fixture");
  await evaluate("(()=>{const k='zombie404-save-v2';const s=JSON.parse(localStorage.getItem(k));s.inside=null;s.player.x=29.5;s.player.y=18.5;s.vehicle.driving=false;s.zombies=[{id:'qa-sleeper',x:31.5,y:18.5,hp:3,alive:true,role:'sleeper',awake:false,attackCooldown:0},{id:'qa-crawler',x:32.5,y:20.5,hp:3,alive:true,role:'crawler',attackCooldown:0}];localStorage.setItem(k,JSON.stringify(s));})()");
  await send("Page.reload");
  await wait(ready,"infected fixture reload");
  await click("continueGame");
  await wait(()=>evaluate("!document.querySelector('#hud').hidden"),"infected encounter");
  await sleep(900);
  assert.match(await evaluate("document.querySelector('#threatStatus').textContent"),/RUIDO/);
  await capture("11-infectados");
  await escape();
  await wait(()=>evaluate("document.querySelector('#overlay').classList.contains('show')"),"infected pause");
  assert.equal(await evaluate("JSON.parse(localStorage.getItem('zombie404-save-v2')).zombies.find(z=>z.id==='qa-sleeper').awake"),true);
  assert.equal(await evaluate("JSON.parse(localStorage.getItem('zombie404-save-v2')).zombies.find(z=>z.id==='qa-crawler').role"),"crawler");
  // Actual audio source lifecycle on an isolated awake infected fixture; speakers not required.
  await evaluate("(()=>{const k='zombie404-save-v2';const s=JSON.parse(localStorage.getItem(k));s.time=180;s.inside=null;s.player.x=29.5;s.player.y=18.5;s.vehicle.driving=false;const p=s.community.survivors[s.community.active];p.hp=100;p.bleed=0;p.infection=0;s.player.hp=100;s.zombies=[{id:'qa-voice-walker',x:27.5,y:18.5,hp:3,alive:true,role:'walker',attackCooldown:30},{id:'qa-voice-runner',x:29.5,y:16.5,hp:3,alive:true,role:'runner',attackCooldown:30}];localStorage.setItem(k,JSON.stringify(s));})()");
  await send("Page.reload");
  await wait(ready,"voice fixture reload");
  await click("continueGame");
  await wait(()=>evaluate("!document.querySelector('#hud').hidden && document.querySelector('#climate').textContent.includes('TEMPORAL')"),"voice and red eyes night encounter");
  await sleep(350);
  await capture("11b-red-eyes-night");
  await wait(()=>evaluate("window.__qaVoiceStarts>0"),"actual non-silent infected PCM source started",25000);
  assert.ok(await evaluate("window.__qaVoiceActive<=4"));
  await escape();
  await wait(()=>evaluate("document.querySelector('#overlay').classList.contains('show')"),"voice fixture pause");
  await wait(()=>evaluate("window.__qaVoiceActive===0"),"voice sources stopped on pause");
  console.log("Web Audio: non-silent infected PCM source started and stopped on pause.");
  // Optional elite encounter, real HUD and renderer on a dedicated save fixture.
  await evaluate("(()=>{const k='zombie404-save-v2';const s=JSON.parse(localStorage.getItem(k));s.inside={siteId:'fabrica',x:4.5,y:5.5};const p=s.community.survivors[s.community.active];p.hp=100;p.bleed=0;p.infection=0;s.player.hp=100;s.interiors.fabrica.zombies=[{id:'fabrica-z1',x:5.9,y:5.5,hp:8,alive:true,role:'patient_zero',attackCooldown:0}];localStorage.setItem(k,JSON.stringify(s));})()");
  await send("Page.reload");
  await wait(ready,"elite fixture reload");
  await click("continueGame");
  await wait(()=>evaluate("!document.querySelector('#eliteStatus').hidden && document.querySelector('#eliteStatus').textContent.includes('PACIENTE CERO')"),"elite HUD");
  await wait(()=>evaluate("['windup','recovery'].includes(document.querySelector('#eliteStatus').dataset.phase)"),"elite telegraph or recovery");
  await capture("12-paciente-cero");
  await escape();
  await wait(()=>evaluate("document.querySelector('#overlay').classList.contains('show')"),"elite pause");
  assert.equal(await evaluate("JSON.parse(localStorage.getItem('zombie404-save-v2')).interiors.fabrica.zombies[0].role"),"patient_zero");
  // Notebook assignment in the real UI.
  await evaluate("(()=>{const k='zombie404-save-v2';const s="+JSON.stringify(saved)+";s.inside=null;s.player.x=12;s.player.y=12;s.vehicle.driving=false;s.zombies=[];s.community.facilities.garden=1;s.community.active=0;s.community.survivors[1].job='rest';localStorage.setItem(k,JSON.stringify(s));})()");
  await send("Page.reload");
  await wait(ready,"community fixture reload");
  await click("continueGame");
  await wait(()=>evaluate("!document.querySelector('#hud').hidden"),"community resumed");
  await evaluate("document.querySelector('[data-action=notebook]').click()");
  await wait(()=>evaluate("document.querySelector('#notebook').open"),"community notebook");
  await evaluate("document.querySelector('[data-tab=community]').click()");
  await wait(()=>evaluate("document.querySelector('#notebookRows').textContent.includes('Confianza')"),"personal dossier");
  await evaluate("Array.from(document.querySelectorAll('#notebookRows li')).find(e=>e.textContent.includes('Tarea · Descanso')&&e.querySelector('button:not(:disabled)')).querySelector('button').click()");
  await wait(()=>evaluate("JSON.parse(localStorage.getItem('zombie404-save-v2')).community.survivors[1].job==='garden'"),"assignment saved");
  await capture("13-comunidad");
  await evaluate("Array.from(document.querySelectorAll('#notebookRows li')).find(e=>e.textContent.includes('Hablar con Pau')&&e.querySelector('button:not(:disabled)')).querySelector('button').click()");
  await wait(()=>evaluate("(()=>{const c=JSON.parse(localStorage.getItem('zombie404-save-v2')).community;return c.socialDays.aina===c.day&&c.socialDays.pau===c.day&&c.relationships['aina:pau']>=54})()"),"conversation saved");
  await capture("14-conversaciones");
  assert.deepEqual(errors,[]);
  console.log("Chrome: menu, canvas, new game, pause, save, reload, resume and offline PWA passed.");
} catch(error) {
  if(ws?.readyState===WebSocket.OPEN) {
    try {console.error("Page at failure",await evaluate("({overlay:document.querySelector('#overlay')?.className,dialog:document.querySelector('dialog[open]')?.id,place:document.querySelector('#place')?.textContent,message:document.querySelector('#message')?.textContent,focused:document.hasFocus()})"),errors);} catch {}
  }
  if(chromeStderr)console.error("Chrome stderr (tail):",chromeStderr);
  throw error;
} finally {
  ws?.close();
  for(const p of pending.values()){clearTimeout(p.timer);p.reject(Error("closed"));}
  if(browser?.pid&&!browserExit){const done=new Promise(r=>browser.once("exit",r));browser.kill();await Promise.race([done,sleep(3000)]);}
  if(!closed){server.closeAllConnections();server.close();}
  await rm(profile,{recursive:true,force:true,maxRetries:3,retryDelay:200});
}
