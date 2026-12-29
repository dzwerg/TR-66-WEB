import {groups} from './sound.mjs'
import {names} from './engine.mjs'

const pick=list=>list[Math.floor(Math.random()*list.length)]
const mask=steps=>[...steps].reduce((bits,c)=>bits|1<<parseInt(c,16),0)

// Interlocking eighths, backbeats and short percussion answers.
export function randomSteps(previous){
 const rows=names.map(()=>0)
 const density=pick([0,1,2])
 rows[0]=mask(pick(['08','068','038a','048c','079','06b','03a']))
 rows[1]=mask(pick(['4c','4c','4e','4bc','c']))
 rows[2]=mask(pick([['26ae','048c'],['0268ae','02468ace'],['02368abe','024678acef']][density]))
 if(density===2)rows[1]|=mask(pick(['f','7','a']))
 const phrases=['36be','79e','3bf','036ac','26ae','048a','37af','08']
 const pool=phrases.map((_,i)=>i)
 for(let n=0;n<=density;n++){
  const i=pool.splice(Math.floor(Math.random()*pool.length),1)[0]
  const phrase=phrases[i]
  rows[i+3]=mask(i===7?pick(['0','8']):density===0?pick(phrase):phrase)
 }
 if(rows.every((r,i)=>r===previous[i]))rows[0]^=1<<7
 return rows
}

const ranges={Tune:[-4,4],Tone:[28,72],Decay:[72,145],Snap:[32,72],Metal:[35,68]}
export function randomSound(sound){
 const patch={}
 for(const group of groups.slice(0,names.length)){
  for(const {id,label} of group){
   if(!ranges[label])continue
   const [lo,hi]=ranges[label]
   const value=lo+Math.floor(Math.random()*(hi-lo+1))
   patch[id]=value===sound[id]?(value===hi?lo:value+1):value
  }
 }
 return patch
}
