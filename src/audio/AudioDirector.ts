import { soundRecipe } from "../core/atmosphere.mjs";
import { clampAudio, normalizeMix, nextMusicMode, musicCue, effectVariant } from "../core/audioMix.mjs";
import {MAX_VOICES,VOICE_RATE,synthVoice} from "../core/infectedVoice.mjs";
type MixChannel = "music" | "ambience" | "effects" | "infected" | "ui";
type VoiceSpatial={gain:number;pan:number;cutoff:number};

export class AudioDirector {
  private context: AudioContext | null = null;
  private master: GainNode | null = null;
  private infectedBus: GainNode | null = null;
  private uiBus: GainNode | null = null;
  private effectsBus: GainNode | null = null;
  private ambienceBus: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private musicTransport: GainNode | null = null;
  private mix = normalizeMix(null) as Record<MixChannel, number>;
  private playing = false;
  private inside = false;
  private night = false;
  private threat = 0;
  private musicMode = "valley";
  private musicStep = 0;
  private nextMusicAt = 0;
  private wind: BiquadFilterNode | null = null;
  private windLevel: GainNode | null = null;
  private bassLevel: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private voiceBuffers=new Map<string,AudioBuffer>();
  private voices=new Set<AudioBufferSourceNode>();
  private enabled = true;
  private volume = 0.65;
  private location = "";

  constructor() {
    try {
      this.enabled = localStorage.getItem("zombie404-muted") !== "true";
      const mix = localStorage.getItem("zombie404-mix-v1");
      if (mix) { try { this.mix = normalizeMix(JSON.parse(mix)); } catch {} }
      const stored = localStorage.getItem("zombie404-volume");
      if (stored !== null && Number.isFinite(Number(stored)))
        this.volume = Math.max(0, Math.min(1, Number(stored)));
    } catch {
      /* Storage can be unavailable. */
    }
  }

  get isEnabled() {
    return this.enabled;
  }
  get level() {
    return this.volume;
  }

  toggle() {
    this.enabled = !this.enabled;
    try {
      localStorage.setItem("zombie404-muted", String(!this.enabled));
    } catch {}
    this.applyVolume();
  }

  setLevel(value: number) {
    this.volume = clampAudio(value, this.volume);
    try {
      localStorage.setItem("zombie404-volume", String(this.volume));
    } catch {}
    this.applyVolume();
  }

  mixLevel(channel: MixChannel) { return this.mix[channel]; }

  setMixLevel(channel: MixChannel, value: number) {
    this.mix = normalizeMix({ ...this.mix, [channel]: value });
    try { localStorage.setItem("zombie404-mix-v1", JSON.stringify(this.mix)); } catch {}
    this.applyVolume();
  }

  setPlaying(playing: boolean) {
    if(this.playing===playing)return;
    this.playing=playing;
    if(this.context&&this.musicTransport)this.musicTransport.gain.setTargetAtTime(playing?1:0,this.context.currentTime,.12);
    if(!playing){this.nextMusicAt=0;this.musicStep=0;for(const voice of this.voices){try{voice.stop();}catch{}}this.voices.clear();}
    this.tension(playing?this.threat:0);
  }

  private applyVolume() {
    if (this.context && this.master)
      this.master.gain.setTargetAtTime(
        this.enabled ? this.volume : 0,
        this.context.currentTime,
        0.025,
      );
    const ctx=this.context;
    if(ctx) {
      this.infectedBus?.gain.setTargetAtTime(this.mix.infected,ctx.currentTime,.035);
      this.uiBus?.gain.setTargetAtTime(this.mix.ui,ctx.currentTime,.035);
      this.effectsBus?.gain.setTargetAtTime(this.mix.effects,ctx.currentTime,.035);
      this.ambienceBus?.gain.setTargetAtTime(this.mix.ambience,ctx.currentTime,.1);
      this.musicBus?.gain.setTargetAtTime(this.mix.music,ctx.currentTime,.1);
    }
  }

  unlock() {
    if (!this.enabled) return;
    try {
      if (!this.context) {
        const context = new AudioContext();
        this.context = context;
        this.master = context.createGain();
        this.master.gain.value = this.enabled ? this.volume : 0;
        const compressor=context.createDynamicsCompressor();
        compressor.threshold.value=-16;compressor.knee.value=20;compressor.ratio.value=3;
        this.master.connect(compressor).connect(context.destination);
        this.infectedBus=context.createGain();this.infectedBus.gain.value=this.mix.infected;this.infectedBus.connect(this.master);
        this.uiBus=context.createGain();this.uiBus.gain.value=this.mix.ui;this.uiBus.connect(this.master);
        this.effectsBus=context.createGain();this.effectsBus.gain.value=this.mix.effects;this.effectsBus.connect(this.master);
        this.ambienceBus=context.createGain();this.ambienceBus.gain.value=this.mix.ambience;this.ambienceBus.connect(this.master);
        this.musicBus=context.createGain();this.musicBus.gain.value=this.mix.music;this.musicBus.connect(this.master);
        this.musicTransport=context.createGain();this.musicTransport.gain.value=this.playing?1:0;this.musicTransport.connect(this.musicBus);
        const buffer = context.createBuffer(
          1,
          context.sampleRate * 3,
          context.sampleRate,
        );
        const samples = buffer.getChannelData(0);
        for (let i = 0; i < samples.length; i++)
          samples[i] = Math.random() * 2 - 1;
        this.noiseBuffer = buffer;
        const source = context.createBufferSource();
        source.buffer = buffer;
        source.loop = true;
        this.wind = context.createBiquadFilter();
        this.wind.type = "lowpass";
        this.wind.frequency.value = 360;
        this.windLevel = context.createGain();
        this.windLevel.gain.value = 0.055;
        source.connect(this.wind).connect(this.windLevel).connect(this.ambienceBus);
        source.start();
        const bass = context.createOscillator();
        bass.type = "triangle";
        bass.frequency.value = 55;
        const pulse = context.createOscillator();
        pulse.frequency.value = 1.65;
        const envelope = context.createGain();
        const depth = context.createGain();
        depth.gain.value = 0.37;
        envelope.gain.value = 0.52;
        this.bassLevel = context.createGain();
        this.bassLevel.gain.value = 0;
        pulse.connect(depth).connect(envelope.gain);
        bass.connect(envelope).connect(this.bassLevel).connect(this.musicTransport);
        bass.start();
        pulse.start();
      }
      if (this.context.state === "suspended")
        void this.context.resume().then(()=>this.updateMusic()).catch(() => {});
    } catch {
      /* Audio is optional if Web Audio is unavailable. */
    }
  }

  ambience(inside: boolean, night: boolean, weather = "Lluvia") {
    this.inside=inside;this.night=night;
    const next = (inside ? "inside" : "outside") + (night ? "-night" : "-day") + "-" + weather;
    if (
      next === this.location ||
      !this.context ||
      !this.wind ||
      !this.windLevel
    )
      return;
    this.location = next;
    this.wind.frequency.setTargetAtTime(
      inside ? (weather==="Temporal"?300:210) : weather==="Temporal"?1250:weather==="Niebla"?260:weather==="Claro"?520:night?460:900,
      this.context.currentTime,
      0.3,
    );
    this.windLevel.gain.setTargetAtTime(
      inside ? (weather==="Temporal"?0.045:0.024) : weather==="Temporal"?0.16:weather==="Niebla"?0.045:weather==="Claro"?0.035:night?0.12:0.075,
      this.context.currentTime,
      0.3,
    );
  }

  tension(level: number) {
    this.threat=clampAudio(level);
    if(this.context&&this.bassLevel)this.bassLevel.gain.setTargetAtTime(this.playing?this.threat*.075:0,this.context.currentTime,.25);
    this.updateMusic();
  }

  private updateMusic() {
    const ctx=this.context,bus=this.musicTransport;
    if(!ctx||ctx.state!=="running"||!bus||!this.enabled||!this.playing||this.mix.music<=0)return;
    const now=ctx.currentTime;
    if(this.nextMusicAt<now-.2)this.nextMusicAt=now+.025;
    // At most two scheduled cues per HUD update; never queue a backlog after suspension.
    for(let i=0;i<2&&this.nextMusicAt<=now+.1;i++){
      const mode=nextMusicMode(this.musicMode,this.threat,this.inside,this.night);
      if(mode!==this.musicMode){this.musicMode=mode;this.musicStep=0;}
      const cue=musicCue(mode,this.musicStep++);
      const start=Math.max(now+.005,this.nextMusicAt);
      this.nextMusicAt=start+cue.interval;
      if(cue.frequency===null)continue;
      const osc=ctx.createOscillator(),gain=ctx.createGain(),filter=ctx.createBiquadFilter();
      osc.type=mode==="threat"?"triangle":"sine";osc.frequency.value=cue.frequency;
      filter.type="lowpass";filter.frequency.value=mode==="threat"?480:280;
      gain.gain.setValueAtTime(.0001,start);
      gain.gain.exponentialRampToValueAtTime(cue.volume,start+.06);
      gain.gain.exponentialRampToValueAtTime(.0001,start+cue.duration);
      osc.connect(filter).connect(gain).connect(bus);
      osc.start(start);osc.stop(start+cue.duration+.015);
      osc.onended=()=>{osc.disconnect();filter.disconnect();gain.disconnect();};
    }
  }

  infectedVoice(family:string,variant:number,spatial:VoiceSpatial) {
    const ctx=this.context,bus=this.infectedBus;
    if(!ctx||ctx.state!=="running"||!bus||!this.enabled||!this.playing||this.mix.infected<=0||!Number.isFinite(spatial?.gain)||spatial.gain<=0||this.voices.size>=MAX_VOICES)return;
    const key=family+":"+variant;
    let buffer=this.voiceBuffers.get(key);
    if(!buffer){
      let samples: Float32Array;
      try{samples=synthVoice(family,variant);}catch{return;}
      buffer=ctx.createBuffer(1,samples.length,VOICE_RATE);
      buffer.getChannelData(0).set(samples);
      this.voiceBuffers.set(key,buffer);
    }
    const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
    source.buffer=buffer;
    filter.type="lowpass";filter.frequency.value=Math.max(300,Math.min(6000,Number.isFinite(spatial.cutoff)?spatial.cutoff:1200));
    gain.gain.value=Math.min(1,Math.max(0,spatial.gain))*.25;
    const pan=typeof ctx.createStereoPanner==="function"?ctx.createStereoPanner():null;
    if(pan){pan.pan.value=Math.max(-1,Math.min(1,Number.isFinite(spatial.pan)?spatial.pan:0));pan.connect(bus);}
    source.connect(filter).connect(gain).connect(pan??bus);
    this.voices.add(source);
    source.onended=()=>{this.voices.delete(source);source.disconnect();filter.disconnect();gain.disconnect();pan?.disconnect();};
    try{source.start();}catch{this.voices.delete(source);source.disconnect();filter.disconnect();gain.disconnect();pan?.disconnect();}
  }

  private transient(ctx: AudioContext, output: GainNode, name: string) {
    if (
      !this.noiseBuffer ||
      !["shot", "shotgun", "carbine", "blast"].includes(name)
    )
      return;
    const source = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    const blast = name === "blast",
      shotgun = name === "shotgun";
    const duration = blast ? 0.44 : shotgun ? 0.24 : 0.11;
    source.buffer = this.noiseBuffer;
    filter.type = "lowpass";
    filter.frequency.value = blast ? 640 : shotgun ? 1100 : 1850;
    gain.gain.setValueAtTime(blast ? 0.32 : 0.21, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    source.connect(filter).connect(gain).connect(output);
    source.start(now);
    source.stop(now + duration);
    source.onended = () => {
      source.disconnect();
      filter.disconnect();
      gain.disconnect();
    };
  }

  play(name: string, pan=0) {
    const ctx = this.context;
    const bus = name==="ui" ? this.uiBus : this.effectsBus;
    if (!this.enabled || !ctx || ctx.state !== "running" || !bus)
      return;
    const variant=effectVariant(name),recipe=soundRecipe(variant.base);
    if(!recipe)return;
    this.transient(ctx,bus,name);
    const oscillator=ctx.createOscillator(),gain=ctx.createGain(),now=ctx.currentTime;
    const pitch=variant.pitch;
    const panner=typeof ctx.createStereoPanner==="function"?ctx.createStereoPanner():null;
    if(panner){panner.pan.value=Math.max(-1,Math.min(1,Number.isFinite(pan)?pan:0));panner.connect(bus);}
    oscillator.type = recipe.wave as OscillatorType;
    oscillator.frequency.setValueAtTime(recipe.start * pitch, now);
    oscillator.frequency.exponentialRampToValueAtTime(
      recipe.end * pitch,
      now + recipe.duration,
    );
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(
      recipe.volume * variant.gain,
      now + 0.012,
    );
    gain.gain.exponentialRampToValueAtTime(0.0001, now + recipe.duration);
    oscillator.connect(gain).connect(panner??bus);
    oscillator.start(now);
    oscillator.stop(now + recipe.duration + 0.015);
    oscillator.onended = () => {
      oscillator.disconnect();
      gain.disconnect();
      panner?.disconnect();
    };
  }
}
