import {names} from './engine.mjs'

const controls=[
 'Tune Tone','Tune Snap','Metal','Tune','Tune','Tune','Tune','Tone','Tune','Tune','Metal'
]
const ranges={
 Tune:[-12,12,0,' st'], Pan:[-100,100,0,'%'], Decay:[25,300,100,'%'],
 Volume:[0,100,100,'%'], Overdrive:[0,100,0,'%']
}
export const groups=[...controls.map(keys=>keys+' Decay Pan'),'Volume Tone Overdrive'].map((keys,i)=>
 keys.split(' ').map(label=>{
  const [min,max,initial,unit]=ranges[label]??[0,100,50,'%']
  return {id:i+'_'+label,name:(names[i]??'Master')+' '+label,label,min,max,initial,unit}
 }))
export const params=groups.flat()
export const defaults=Object.fromEntries(params.map(p=>[p.id,p.initial]))
export function normalize(sound={}){
 if(!sound||typeof sound!=='object'||Array.isArray(sound))return null
 const result={...defaults}
 for(const {id,min,max} of params){
  if(!Object.hasOwn(sound,id))continue
  const x=sound[id]
  if(!Number.isInteger(x)||x<min||x>max)return null
  result[id]=x
 }
 return result
}
