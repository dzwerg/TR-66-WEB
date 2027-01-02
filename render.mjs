import {Kit,names,stepAt,velocity} from './engine.mjs'
import {wav} from './io.mjs'
import {zip} from './archive.mjs'

const rate=44100
function instrument(state){
 const kit=new Kit(rate)
 kit.configure(state.sound)
 return kit
}
function frame(kit,levels,data,n){
 data[2*n]=Math.round(kit.sample(levels)*32767)
 data[2*n+1]=Math.round(kit.right*32767)
}
export function shot(state,i){
 const kit=instrument(state)
 kit.hit(i)
 const voice=kit.voices[i]
 // Include the complete envelope down to the engine's silence threshold.
 const length=Math.ceil(Math.log(.00005/voice.e)/Math.log(voice.d)/2)+Math.ceil(rate*.18)
 const data=new Int16Array(length*2)
 for(let n=0;n<length;n++)frame(kit,state.levels,data,n)
 return wav([data],rate)
}
export function bar(state,solo=-1){
 const kit=instrument(state)
 const frames=Math.round(rate*240/state.tempo)
 const data=new Int16Array(frames*2)
 const events=[]
 for(let t=0;t<96;t++){
  const k=stepAt(t,state.swing)
  if(k>=0)events.push([Math.round(t*rate*2.5/state.tempo),k])
 }
 // Pre-roll one full cycle for ringing voices, then retain exactly one bar.
 const pattern={...state,rows:state.banks[state.bank]}
 const blend=128
 const seam=new Int16Array(blend*2)
 for(let pass=0;pass<2;pass++){
  let event=0
  for(let n=0;n<frames;n++){
   if(event<events.length&&events[event][0]===n){
    const k=events[event++][1]
    for(let i=0;i<names.length;i++){
     if(solo!==-1&&i!==solo)continue
     const v=velocity(pattern,i,k,false)
     if(v)kit.hit(i,v)
    }
   }
   frame(kit,state.levels,data,n)
  }
  if(!pass)seam.set(data.subarray(-blend*2))
 }
 // Blend into the pre-roll tail immediately preceding the exported downbeat.
 for(let n=0;n<blend*2;n++){
  const j=data.length-2*blend+n
  const w=(1+(n>>1))/blend
  data[j]=Math.round(data[j]*(1-w)+seam[n]*w)
 }
 return wav([data],rate)
}
export async function render(kind,state){
 const tempo=state.tempo+'bpm'
 if(kind==='loop')return [bar(state),'TR66_Loop_'+tempo+'.wav']
 const kit=kind==='kit'
 const files=names.map((name,i)=>[
  String(i+1).padStart(2,'0')+'_'+name.replace(' ','_')+(kit?'':'_'+tempo)+'.wav',
  kit?shot(state,i):bar(state,i)
 ])
 return [await zip(files),kit?'TR66_Kit.zip':'TR66_Stems_'+tempo+'.zip']
}
