import assert from 'node:assert/strict'
import {Kit,names} from './engine.mjs'

const levels=names.map(()=>1)
// PDF 19, with the instruction on p. 20 taking priority for BD.
const hz=[62.5,0,0,208,400,600,2350,0,830,1480,0]
const limits=[[1.6,2.7],[1.2,2.5],[1,2.3],[1.3,2.5],[.6,1.5],[.6,1.5],
 [1,2],[1,2.3],[1.5,2.5],[3,5],[1.2,2.5]]
const times=[90,80,40,160,40,40,18,40,35,5,450]
function magnitude(data,rate,f){
 let c=0,s=0
 for(let j=0;j<data.length;j++){
  const phase=2*Math.PI*f*j/rate
  c+=data[j]*Math.cos(phase)
  s+=data[j]*Math.sin(phase)
 }
 return Math.hypot(c,s)
}
console.log('rate voice peak-V attack-ms Hz decay-ms H2/H1-dB H3/H1-dB peak@45-55ms-V')
for(const rate of [44100,48000])for(let i=0;i<11;i++){
 const k=new Kit(rate),x=k.voices[i],f=hz[i]
 k.hit(i)
 let peak=0,attack=0,last=0,prev=0,hold=0
 const z=[],envelope=[],data=new Float64Array(rate/2)
 for(let j=0;j<data.length;j++){
  const y=k.sample(levels)/(.95*.15),v=Math.abs(y)
  data[j]=y
  if(v>peak){peak=v;attack=j}
  if(j>=rate*.045&&j<rate*.055)hold=Math.max(hold,v)
  if(prev<0&&x.volts>=0&&Math.abs(x.volts)>0)z.push(j)
  prev=x.volts
  if(f)envelope.push(Math.hypot(x.u,x.v))
  else if((i===10?x.slow:x.gate)>x.cut)last=j
 }
 const [min,max]=limits[i]
 assert(peak>=min&&peak<=max,names[i]+' '+peak)
 const measured=f?rate*5/(z[6]-z[1]):0
 let decay=last*1000/rate
 if(f){
  assert(Math.abs(measured/f-1)<.01)
  const start=Math.round(rate*times[i]*.0005)
  const end=start+Math.round(rate*times[i]*.001)
  decay=(end-start)*1000/rate/Math.log(envelope[start]/envelope[end])
 }
 assert(Math.abs(decay/times[i]-1)<.15,names[i]+' decay '+decay)
 const harmonic=n=>f?20*Math.log10(magnitude(data,rate,n*f)/magnitude(data,rate,f)):null
 console.log(rate,names[i],...[peak,attack*1000/rate,measured||null,decay,harmonic(2),harmonic(3),hold].map(v=>v?.toFixed(2)??'-'))
 // Residual state must survive a second trigger. Stress extreme controls.
 k.configure({[i+'_Decay']:300,[i+'_Tune']:12,'11_Overdrive':100})
 k.hit(i)
 for(let j=0;j<rate/4;j++){
  if(j%317===0){
   const u=x.u,g=x.gate
   k.hit(i,.84)
   assert.equal(x.u,u)
   assert.equal(x.gate,g)
  }
  assert(Math.abs(k.sample(levels))<=.95)
 }
}
