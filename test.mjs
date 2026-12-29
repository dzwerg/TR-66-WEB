import assert from 'node:assert/strict'
import {Kit,names,stepAt,velocity} from './engine.mjs'
import {presets} from './patterns.mjs'
import {valid} from './io.mjs'
const levels=names.map(()=>1)
assert.equal(new Set(presets.flatMap(p=>p.banks.map(String))).size,64)
for(const rate of [44100,48000]){
 const kit=new Kit(rate)
 for(const [i,name] of names.entries()){
  const single=new Kit(rate)
  single.hit(i)
  let peak=0
  for(let n=0;n<3*rate;n++)peak=Math.max(peak,Math.abs(single.sample(levels)))
  assert(peak>.03&&peak<.96&&single.sample(levels)===0,name)
  if(rate===48000)console.log(name,peak.toFixed(3))
 }
 let max=0
 const start=performance.now()
 for(const preset of presets)for(const rows of preset.banks){
  const s={...preset,rows,levels,bank:0,tempo:120,swing:50,accent:40}
  assert(valid(s))
  let energy=0
  for(let t=0;t<96;t++){
   const k=stepAt(t,s.swing)
   if(k>=0)for(let i=0;i<11;i++){
    const v=velocity(s,i,k,false)
    if(v)kit.hit(i,v)
   }
   for(let j=Math.round(t*rate/48);j<Math.round((t+1)*rate/48);j++){
    const x=kit.sample(levels)
    energy+=x*x
    max=Math.max(max,Math.abs(x))
   }
  }
  assert(energy>1)
 }
 console.log(rate,'128s audio, ms',Math.round(performance.now()-start),'peak',max)
 assert(max<.96)
 for(let i=0;i<11;i++)kit.hit(i)
 assert(kit.voices.every(x=>x.e>0))
 for(let i=0;i<rate;i++)assert(Math.abs(kit.sample(levels))<.96)
}
let Processor
globalThis.sampleRate=48000
globalThis.AudioWorkletProcessor=class{port={postMessage:m=>events.push(m)}}
globalThis.registerProcessor=(_,C)=>Processor=C
const events=[]
await import('./processor.mjs')
const machine=new Processor()
const send=data=>machine.port.onmessage({data})
const state={rows:presets[0].banks[0],tempo:120,levels,accent:40,swing:50}
send({state,run:true})
const block=[[new Float32Array(128),new Float32Array(128)]]
for(let i=0;i<750;i++)machine.process([],block)
assert.equal(events.filter(x=>x.clock).length,96)
assert.deepEqual(events.flatMap((m,i)=>m.k>=0?[i]:[]),Array.from({length:16},(_,i)=>6*i+2*(i%2)))
events.length=0
send({state:{...state,external:true},run:true})
for(let i=0;i<96;i++)send({clock:true})
assert.equal(events.filter(x=>x.k>=0).length,16)
assert(!events.some(x=>x.clock))

// Compare both channels with the original pre-stereo implementation from Git.
import {execFileSync} from 'node:child_process'
import {params,defaults,normalize} from './sound.mjs'
const source=execFileSync('git',['show','dec3328:engine.mjs'])
const old=await import('data:text/javascript;base64,'+source.toString('base64'))
for(const rate of [44100,48000]){
 for(let i=0;i<names.length;i++){
  const ref=new old.Kit(rate),current=new Kit(rate)
  current.configure(defaults)
  ref.hit(i);current.hit(i)
  for(let n=0;n<3*rate;n++){
   const mono=ref.sample(levels)
   assert.equal(current.sample(levels),mono)
   assert.equal(current.right,mono)
  }
 }
}
for(const {id,min,max,initial} of params){
 const index=Number(id.split('_')[0])
 for(const value of [min,max]){
  if(value===initial)continue
  const a=new Kit(48000),b=new Kit(48000)
  b.configure({...defaults,[id]:value})
  a.hit(index%11);b.hit(index%11)
  let diff=0
  for(let n=0;n<24000;n++){
   diff+=Math.abs(a.sample(levels)-b.sample(levels))+Math.abs(a.right-b.right)
  }
  assert(diff>.1,id+' '+value+' '+diff)
 }
}
assert.deepEqual(normalize(),defaults)
assert.equal(normalize({'0_Tune':20}),null)
console.log(params.length,'controls tested, original voices identical')

import {randomSteps,randomSound} from './random.mjs'
import {bar,shot} from './render.mjs'
let active=names.map(()=>0)
const used=new Set(),counts=new Set()
for(let n=0;n<500;n++){
 const before=active
 active=randomSteps(before)
 assert.notDeepEqual(active,before)
 assert(active[0]&1)
 const count=active.reduce((a,x,i)=>{
  if(x)used.add(i)
  return a+x.toString(2).split('1').length-1
 },0)
 assert(count<40)
 counts.add(count)
 const patch=randomSound(defaults)
 assert.equal(Object.keys(patch).length,24)
 assert(normalize(patch))
 for(const id of Object.keys(patch)){
  assert(!id.endsWith('Pan')&&!id.startsWith('11_'))
  assert.notEqual(patch[id],defaults[id])
 }
}
assert.equal(used.size,11)
assert(counts.size>5)
const state12={...presets[0],bank:0,sound:{...defaults,'10_Decay':300,'10_Pan':100},
 levels,tempo:137,swing:80,accent:40}
const cy=new Int16Array(await shot(state12,10).arrayBuffer(),44)
assert(cy.length>12*44100)
assert(cy.subarray(-512).every(v=>v===0))
assert(cy.every((x,i)=>i%2||x===0))
assert(cy.some(x=>x!==0))
for(const tempo of [50,137,200]){
 const loop=bar({...state12,tempo})
 assert.equal(loop.size,44+4*Math.round(44100*240/tempo))
}
assert.deepEqual(await shot(state12,0).arrayBuffer(),await shot({...state12,bank:1,tempo:80},0).arrayBuffer())
console.log('Randomizers, decay tails, pan and bar lengths OK')
