// Original deterministic vocal synthesis; no speech recordings, downloads or dependencies.
// A rough glottal source plus filtered breath and three time-varying vocal resonances.
export const VOICE_RATE=22050, VOICE_VARIANTS=4, MAX_VOICES=4;
const PROFILES=Object.freeze({
 moan:[1.65,66,420,970,2080,.42],
 growl:[.95,47,310,830,1720,.58],
 breath:[.83,96,540,1210,2420,.88],
 crawl:[1.35,54,360,1040,1860,.72],
 shriek:[1.15,190,690,1550,2850,.52],
 zero:[2.15,39,280,680,1480,.64]
});
export const VOICE_FAMILIES=Object.freeze(Object.keys(PROFILES));
const ROLES=Object.freeze({walker:"moan",runner:"breath",screecher:"moan",lurker:"breath",sleeper:"moan",crawler:"crawl",tracker:"growl",armored:"growl",patient_zero:"zero",brute:"growl"});
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function voiceFamily(role,range=4){if(!Object.hasOwn(ROLES,role))return null;if(role==="walker"&&range<2)return "growl";return ROLES[role];}
export function voiceVariant(id,time){let hash=2166136261;for(const c of String(id)){hash=Math.imul(hash^c.charCodeAt(0),16777619)>>>0;}return ((hash+Math.floor(Number.isFinite(time)?time:0))%VOICE_VARIANTS+VOICE_VARIANTS)%VOICE_VARIANTS;}
export function voiceSpatial(range,screenDelta,occluded,inside){
 if(!Number.isFinite(range)||range<0||range>=9||!Number.isFinite(screenDelta))return {gain:0,pan:0,cutoff:800};
 const distanceGain=(1-range/9)**1.5;
 return {gain:distanceGain*(occluded?.32:1)*(inside?.83:1),pan:clamp(screenDelta/320,-1,1),cutoff:occluded?720:inside?2800:4600};
}
export function synthVoice(family,variant){
 if(!Object.hasOwn(PROFILES,family)||!Number.isInteger(variant)||variant<0||variant>=VOICE_VARIANTS)throw new RangeError("Invalid voice");
 const [baseDuration,f0,f1,f2,f3,breath]=PROFILES[family];
 const duration=baseDuration*(.92+variant*.055),n=Math.round(duration*VOICE_RATE),out=new Float32Array(n);
 let seed=(0x9e3779b9+VOICE_FAMILIES.indexOf(family)*1779033703+variant*11369)>>>0;
 const noise=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1;};
 const tau=2*Math.PI, resonances=[f1,f2,f3],bandwidth=[100,170,260],states=resonances.map(()=>[0,0]);
 let phase=0,slow=0,rasp=0,dc=0,peak=0;
 for(let i=0;i<n;i++){
  const t=i/VOICE_RATE,u=i/(n-1),r=noise();
  slow=.993*slow+.007*r;rasp=.82*rasp+.18*r;
  const swoop=family==="shriek"?1.1+.92*Math.sin(Math.PI*u):1+.18*Math.sin(t*7.2+variant)+.10*Math.sin(t*15.3);
  const pitch=f0*(.89+variant*.075)*swoop*(1+.07*slow);
  phase=(phase+pitch/VOICE_RATE)%1;
  // Asymmetric glottal cycle, subharmonic roughness and turbulent air.
  const glottal=phase<.38?Math.sin(Math.PI*phase/.38):-.30*Math.sin(Math.PI*(phase-.38)/.62);
  const voiced=glottal*(.78+.22*Math.sin(t*27+variant))+Math.sin(tau*pitch*t*.5)*.13;
  const excite=(1-breath)*voiced+breath*(r-rasp)*.72;
  let formant=0;
  for(let k=0;k<3;k++){
   const frequency=resonances[k]*(1+.055*Math.sin(t*4.1+k+variant)+.04*Math.sin(Math.PI*u));
   const radius=Math.exp(-Math.PI*bandwidth[k]/VOICE_RATE);
   const st=states[k],y=(1-radius)*excite+2*radius*Math.cos(tau*frequency/VOICE_RATE)*st[0]-radius*radius*st[1];
   st[1]=st[0];st[0]=y;formant+=y*[.7,.28,.13][k];
  }
  const envelope=Math.min(1,u/.12,(1-u)/.2)**1.5;
  const throat=.65+.35*Math.sin(t*(family==="breath"?18:8.5)+variant)**2;
  const raw=Math.tanh((formant+.12*voiced+.18*rasp)*2.1)*envelope*throat;
  dc=.997*dc+.003*raw;
  const sample=(raw-dc)*envelope;out[i]=sample;peak=Math.max(peak,Math.abs(sample));
 }
 const gain=peak>.0001?.76/peak:0;
 for(let i=0;i<n;i++)out[i]*=gain;
 out[0]=0;out[n-1]=0;
 return out;
}
