import {Kit,stepAt,velocity} from './engine.mjs'
class Machine extends AudioWorkletProcessor{
 constructor(){
  super()
  this.kit=new Kit(sampleRate)
  this.tick=this.left=0
  this.port.onmessage=({data:m})=>{
   if(m.state){this.state=m.state;this.kit.configure(m.state.sound)}
   if(m.hit)this.kit.hit(...m.hit)
   if(m.fill)this.fill=true
   if(m.run!==undefined){
    this.running=m.run
    if(!m.resume)this.tick=this.left=0
   }
   if(m.clock&&this.running&&this.state.external)this.pulse()
   if(m.rec===true){this.buffer=new Int16Array(4096);this.pos=0}
   if(m.rec===false&&this.buffer){
    this.port.postMessage({pcm:this.buffer.slice(0,this.pos),end:true})
    this.buffer=null
   }
  }
 }
 pulse(){
  const s=this.state,k=stepAt(this.tick,s.swing)
  this.tick=(this.tick+1)%96
  const hits=[]
  if(k>=0){
   for(let i=0;i<s.rows.length;i++){
    const v=velocity(s,i,k,this.fill)
    if(v){this.kit.hit(i,v);hits.push([i,v])}
   }
   if(k===15&&this.fill){this.fill=false;this.port.postMessage({filled:true})}
  }
  this.port.postMessage({k,hits,clock:!s.external})
 }
 process(_,outputs){
  if(!this.state)return true
  const [out,right]=outputs[0]
  for(let n=0;n<out.length;n++){
   if(this.running&&!this.state.external&&this.left--<=0){
    this.pulse()
    this.left+=sampleRate*2.5/this.state.tempo
   }
   out[n]=this.kit.sample(this.state.levels)
   right[n]=this.kit.right
   if(this.buffer){
    this.buffer[this.pos++]=Math.round(out[n]*32767)
    this.buffer[this.pos++]=Math.round(right[n]*32767)
    if(this.pos===4096){
     this.port.postMessage({pcm:this.buffer},[this.buffer.buffer])
     this.buffer=new Int16Array(4096);this.pos=0
    }
   }
  }
  return true
 }
}
registerProcessor('tr66',Machine)
