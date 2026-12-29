import {randomSteps,randomSound} from './random.mjs'
import {groups,params,defaults,normalize} from './sound.mjs'
import {names,notes} from './engine.mjs'
import {presets} from './patterns.mjs'
import {valid,wav} from './io.mjs'
const $=id=>document.getElementById(id)
const status=t=>$('status').textContent=t
const on=(el,v)=>el.setAttribute('aria-pressed',!!v)
function button(parent,label,fn){
 const b=document.createElement('button')
 b.textContent=label
 b.onclick=fn
 parent.append(b)
 return b
}
let s={sound:{...defaults},tempo:108,swing:0,accent:40,levels:names.map(()=>.8),bank:0}
let voice=0,ctx,ready,node,running=false,recording=false,parts=[],access,learning=false
const external=()=>$('clock').selectedIndex===1
const rows=()=>s.banks[s.bank]
const post=m=>node?.port.postMessage(m)
const sync=()=>post({state:{...s,rows:rows(),external:external()}})
function download(blob,name){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(blob);a.download=name;a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function send(data,delay=0){
 const out=access?.outputs.get($('output').value)
 if(out?.state==='connected')out.send(data,performance.now()+delay)
}
function note(i,v){
 send([153,notes[i],Math.round(127*v)])
 send([137,notes[i],0],55)
}
function message({data:m}){
 if(m.clock)send([248])
 if(m.k>=0){
  steps.forEach((b,k)=>b.classList.toggle('now',running&&k===m.k))
  m.hits.forEach(([i,v])=>note(i,v))
 }
 if(m.filled)on($('fill'),false)
 if(m.pcm)parts.push(m.pcm)
 if(m.end){download(wav(parts,ctx.sampleRate),'TR-66.wav');parts=[]}
}
async function audio(){
 try{
  if(!ready){
   ctx=new AudioContext()
   ready=ctx.audioWorklet.addModule('./processor.mjs').then(()=>{
    node=new AudioWorkletNode(ctx,'tr66',{outputChannelCount:[2]})
    node.port.onmessage=message
    node.connect(ctx.destination);sync()
   })
  }
  await Promise.all([ctx.resume(),ready])
  return true
 }catch(e){status('Audio nicht verfügbar · HTTPS oder localhost erforderlich');return false}
}
async function run(value,resume=false){
 if(!await audio())return
 running=value
 post({run:value,resume})
 if(!external())send([value?250:252])
 $('play').textContent=value?'■ Stop':'▶︎ Start'
 on($('play'),value)
 if(!value)steps.forEach(b=>b.classList.remove('now'))
}
$('play').onclick=()=>run(!running)
$('rec').onclick=async()=>{
 if(!await audio())return
 recording=!recording
 post({rec:recording})
 on($('rec'),recording)
 $('rec').textContent=recording?'■ WAV':'● WAV'
}
$('fill').onclick=async()=>{if(await audio()){post({fill:true});on($('fill'),true)}}
$('variation').onclick=()=>{s.bank^=1;draw()}
$('clear').onclick=()=>{forgetSteps();s.banks=[names.map(()=>0),names.map(()=>0)];s.name='Eigen';draw()}
let target=null
const cc=new Map()
try{
 for(const [key,id] of JSON.parse(localStorage.tr66cc||'[]')){
  const p=params.find(p=>p.id===id)
  if(p)cc.set(key,p)
 }
}catch{}
function learnTarget(p){
 target=p
 status(p.name+' · MIDI-Controller bewegen')
}
function resetKnob(el,value){
 el.value=value
 el.oninput()
}
function drag(el,min,max,initial,p){
 let tap=0
 el.ondblclick=()=>{if(!learning)resetKnob(el,initial)}
 el.onpointerdown=e=>{
  if(e.button!==0)return
  e.preventDefault()
  el.focus({preventScroll:true})
  if(p&&learning){learnTarget(p);return}
  el.setPointerCapture(e.pointerId)
  const start=+el.value,y=e.clientY
  let moved=false
  el.onpointermove=m=>{
   if(!el.hasPointerCapture(m.pointerId))return
   if(Math.abs(y-m.clientY)>2)moved=true
   if(!moved)return
   el.value=Math.round(start+(y-m.clientY)*(p?(max-min)/150:1))
   el.oninput()
  }
  el.onpointerup=m=>{
   if(moved){tap=0;return}
   if(m.pointerType==='touch'){
    if(tap&&m.timeStamp-tap<350){resetKnob(el,initial);tap=0}
    else tap=m.timeStamp
   }
  }
 }
}
const editors=groups.map((group,i)=>{
 const box=document.createElement('div')
 box.className='strip'
 const title=document.createElement('b')
 title.textContent=names[i]??'Master'
 box.append(title)
 $('editor').append(box)
 const shows=group.map(p=>{
  const label=document.createElement('label')
  label.innerHTML=p.label+'<input type="range"><strong></strong>'
  const el=label.querySelector('input')
  el.min=p.min;el.max=p.max
  el.setAttribute('aria-label',p.name)
  const show=()=>{
   const v=s.sound[p.id]
   el.value=v
   el.style.setProperty('--angle',(-135+270*(v-p.min)/(p.max-p.min))+'deg')
   label.lastChild.textContent=p.label==='Pan'?(v===0?'Mitte':(v<0?'L ':'R ')+Math.abs(v)+'%'):v+p.unit
  }
  el.oninput=()=>{s.sound[p.id]=+el.value;show();sync()}
  drag(el,p.min,p.max,p.initial,p)
  box.append(label)
  return show
 })
 return ()=>{
  box.hidden=i!==voice&&i!==names.length
  if(!box.hidden)shows.forEach(f=>f())
 }
})
const knobs=['tempo','swing','accent'].map((key,i)=>{
 const min=i?0:50,max=i?100:200
 const label=document.createElement('label')
 label.innerHTML=key+'<input aria-label="'+key+'" type="range" min="'+min+'" max="'+max+'"><strong></strong>'
 $('knobs').append(label)
 const el=label.querySelector('input')
 const show=()=>{
  el.value=s[key]
  el.style.setProperty('--angle',(-135+270*(s[key]-min)/(max-min))+'deg')
  label.lastChild.textContent=s[key]+(i?'%':' BPM')
 }
 el.oninput=()=>{s[key]=+el.value;show();sync()}
 drag(el,min,max,[108,0,40][i])
 return show
})
const styles=presets.map((p,i)=>button($('styles'),p.name,()=>{
 forgetSteps()
 s={...s,...structuredClone(p),bank:0}
 draw()
}))
async function pad(i){
 voice=i;draw()
 if(learning){target=null;status(names[i]+' · MIDI-Note spielen');return}
 if(await audio()){post({hit:[i,1]});note(i,1)}
}
const pads=names.map((name,i)=>{
 const box=document.createElement('div')
 $('pads').append(box)
 const b=button(box,name,e=>{if(!e.detail)pad(i)})
 b.onpointerdown=e=>{if(e.button===0)pad(i)}
 const volume=document.createElement('input')
 volume.type='range';volume.setAttribute('aria-label',name+' Pegel')
 volume.oninput=()=>{s.levels[i]=volume.value/100;sync()}
 box.append(volume)
 return {b,volume}
})
const steps=Array.from({length:16},(_,i)=>{
 const edit=()=>{rows()[voice]^=1<<i;draw()}
 const b=button($('steps'),String(i+1).padStart(2,'0'),e=>{if(!e.detail)edit()})
 b.onpointerdown=e=>{if(e.button===0)edit()}
 return b
})
function draw(){
 $('title').textContent=s.name
 $('voice').textContent=names[voice]
 $('variation').textContent='Variation '+(s.bank?'B':'A')
 on($('variation'),s.bank)
 editors.forEach(f=>f())
 knobs.forEach(f=>f())
 styles.forEach((b,i)=>on(b,s.name===presets[i].name))
 pads.forEach(({b,volume},i)=>{on(b,i===voice);volume.value=s.levels[i]*100})
 steps.forEach((b,i)=>on(b,rows()[voice]&(1<<i)))
 sync()
}
let lastSteps,lastSound
function forgetSteps(){
 lastSteps=null
 $('undoSteps').disabled=true
}
function forgetBoth(){
 forgetSteps()
 lastSound=null
 $('undoSound').disabled=true
}
$('rollSteps').onclick=()=>{
 lastSteps={bank:s.bank,rows:rows().slice()}
 s.banks[s.bank]=randomSteps(rows())
 $('undoSteps').disabled=false
 draw()
}
$('undoSteps').onclick=()=>{
 s.banks[lastSteps.bank]=lastSteps.rows
 forgetSteps()
 draw()
}
$('rollSound').onclick=()=>{
 const patch=randomSound(s.sound)
 lastSound=Object.fromEntries(Object.keys(patch).map(id=>[id,s.sound[id]]))
 Object.assign(s.sound,patch)
 $('undoSound').disabled=false
 draw()
}
$('undoSound').onclick=()=>{
 Object.assign(s.sound,lastSound)
 lastSound=null
 $("undoSound").disabled=true
 draw()
}
const exports=document.querySelectorAll('#exports button')
for(const button of exports)button.onclick=()=>{
 let worker
 function finish(result){
  worker?.terminate()
  exports.forEach(b=>b.disabled=false)
  if(result)download(...result)
  status(result?'Export fertig':'Export fehlgeschlagen')
 }
 try{
  exports.forEach(b=>b.disabled=true)
  status('Export läuft …')
  worker=new Worker(new URL('./export-worker.mjs',import.meta.url),{type:'module'})
  worker.onmessage=e=>finish(e.data)
  worker.onerror=()=>finish(null)
  worker.postMessage({kind:button.dataset.kind,state:s})
 }catch{finish(null)}
}
styles[0].click()
let saved=[],mapping=[...notes]
try{
 saved=JSON.parse(localStorage.tr66||'[]').filter(valid).map(p=>({...p,sound:normalize(p.sound)}))
 mapping=JSON.parse(localStorage.tr66notes||'null')||mapping
}catch{}
function menu(){
 $('saved').length=1
 saved.forEach((p,i)=>$('saved').add(new Option(p.name,i)))
}
menu()
$('save').onclick=()=>{
 const name=prompt('Presetname',s.name)?.trim().slice(0,60)
 if(!name)return
 const next=[structuredClone({...s,name}),...saved.filter(p=>p.name!==name)]
 try{localStorage.tr66=JSON.stringify(next)}catch{return status('Speichern fehlgeschlagen')}
 saved=next;menu();s.name=name;draw();status('Gespeichert')
}
$('saved').onchange=e=>{
 if(e.target.value!==''){forgetBoth();s=structuredClone(saved[e.target.value])}
 e.target.value='';draw()
}
$('export').onclick=()=>download(new Blob([JSON.stringify(s)],{type:'application/json'}),'TR-66.json')
$('load').onclick=()=>$('file').click()
$('file').onchange=async e=>{
 try{
  const file=e.target.files[0]
  if(file.size>65536)throw Error()
  const data=JSON.parse(await file.text())
  if(!valid(data))throw Error()
  forgetBoth()
  s={...data,sound:normalize(data.sound)};draw();status('Importiert')
 }catch{status('Ungültiges Preset')}
 e.target.value=''
}
function receive({data:[cmd,key,v]}){
 if(external()){
  if(cmd===248)return post({clock:true})
  if([250,251,252].includes(cmd))return run(cmd!==252,cmd===251)
 }
 if((cmd&240)===176){
  const keyId=(cmd&15)*128+key
  if(learning){
   if(!target)return
   for(const [k,p] of cc)if(p===target)cc.delete(k)
   cc.set(keyId,target)
   const name=target.name
   $('learn').click()
   status(name+' · CC '+key)
   try{localStorage.tr66cc=JSON.stringify([...cc].map(([k,p])=>[k,p.id]))}catch{}
  }
  const p=cc.get(keyId)
  if(p){
   s.sound[p.id]=Math.round(p.min+v*(p.max-p.min)/127)
   editors.forEach(f=>f());sync()
  }
  return
 }
 if(learning&&target)return
 if((cmd&240)!==144||!v)return
 if(learning){
  const old=mapping.indexOf(key)
  if(old>=0)mapping[old]=mapping[voice]
  mapping[voice]=key
  $('learn').click()
  status(names[voice]+' · Note '+key)
  try{localStorage.tr66notes=JSON.stringify(mapping)}catch{}
 }
 const i=mapping.indexOf(key)
 if(i>=0)post({hit:[i,v/127]})
}
function ports(){
 for(const [id,list] of [['input',access.inputs],['output',access.outputs]]){
  const el=$(id),prev=el.value
  el.replaceChildren(new Option('MIDI '+id+' –',''))
  for(const port of list.values())el.add(new Option(port.name,port.id))
  if(list.has(prev))el.value=prev
 }
 $('input').onchange()
}
$('input').onchange=()=>{
 for(const p of access.inputs.values())p.onmidimessage=p.id===$('input').value?receive:null
}
$('clock').onchange=()=>{if(running)run(false);sync()}
$('learn').onclick=()=>{
 target=null;learning=!learning;on($('learn'),learning)
 status(learning?'Pad + Note oder Klangregler + MIDI-CC':'')
}
$('midi').onclick=async()=>{
 if(!await audio())return
 try{
  access=await navigator.requestMIDIAccess()
  access.onstatechange=ports;ports()
  $('ports').hidden=false;$('learn').disabled=false
  status('MIDI-Port wählen')
 }catch{status('Web MIDI nicht verfügbar oder Zugriff verweigert')}
}
