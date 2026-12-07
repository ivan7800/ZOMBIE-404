// Bounded readiness polling: no game assertions or browser checks bypassed.
export async function discoverChromePage({readPort,fetchPages,checkProcess=()=>{},now=Date.now,sleep=ms=>new Promise(r=>setTimeout(r,ms)),timeoutMs=60000,pollMs=200}){
 const deadline=now()+timeoutMs;
 let last="DevToolsActivePort not ready";
 while(now()<deadline){
  checkProcess();
  try{
   const raw=await readPort();
   const port=Number(String(raw).split(/\r?\n/)[0].trim());
   if(!Number.isInteger(port)||port<1||port>65535)throw Error("Invalid DevTools port");
   const pages=await fetchPages(port,Math.max(1,Math.min(5000,deadline-now())));
   const page=Array.isArray(pages)&&pages.find(p=>p.type==="page"&&typeof p.webSocketDebuggerUrl==="string"&&p.webSocketDebuggerUrl.startsWith("ws://127.0.0.1:"+port+"/"));
   if(page&&now()<deadline)return page;
   last="Page target not ready";
  }catch(e){last=e instanceof Error?e.message:String(e);}
  checkProcess();
  const remaining=deadline-now();
  if(remaining>0)await sleep(Math.min(pollMs,remaining));
 }
 throw Error("Chrome DevTools readiness timeout: "+last);
}
