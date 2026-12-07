import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {VOICE_RATE,VOICE_FAMILIES,VOICE_VARIANTS,synthVoice} from '../src/core/infectedVoice.mjs';
// Exact deterministic PCM output of the real game synthesizer (pre-mix, not captured gameplay).
const dir=resolve('qa-artifacts');await mkdir(dir,{recursive:true});
const segments=[],gap=new Float32Array(Math.round(VOICE_RATE*.35));
const cues=[];let offset=0;
for(const family of VOICE_FAMILIES)for(let variant=0;variant<VOICE_VARIANTS;variant++){
 const samples=synthVoice(family,variant);
 cues.push({family,variant,startSeconds:offset/VOICE_RATE,durationSeconds:samples.length/VOICE_RATE});
 segments.push(samples,gap);offset+=samples.length+gap.length;
}
const bytes=Buffer.alloc(44+offset*2);
bytes.write('RIFF',0);bytes.writeUInt32LE(bytes.length-8,4);bytes.write('WAVEfmt ',8);
bytes.writeUInt32LE(16,16);bytes.writeUInt16LE(1,20);bytes.writeUInt16LE(1,22);
bytes.writeUInt32LE(VOICE_RATE,24);bytes.writeUInt32LE(VOICE_RATE*2,28);bytes.writeUInt16LE(2,32);bytes.writeUInt16LE(16,34);
bytes.write('data',36);bytes.writeUInt32LE(offset*2,40);
let pos=44;for(const samples of segments)for(const sample of samples){bytes.writeInt16LE(Math.round(Math.max(-1,Math.min(1,sample))*32767),pos);pos+=2;}
await writeFile(resolve(dir,'infected-voices-preview.wav'),bytes);
await writeFile(resolve(dir,'infected-voices-cues.json'),JSON.stringify({sampleRate:VOICE_RATE,scope:'original game source PCM before in-game spatial mix; not listening acceptance',cues},null,2));
console.log('Audio QA: '+cues.length+' original voice samples exported.');
