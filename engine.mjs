export const names=['Kick','Snare','Hi-hat','Conga','Lo bongo','Hi bongo','Claves','Maracas','Cowbell','Rim','Cymbal']
export const notes=[36,38,42,64,61,60,75,70,56,37,49]

// Fig. 10. Times in seconds, capacitors in F. See CIRCUIT-MODEL.md.
const tau=2*Math.PI
const pole=(time,fs)=>Math.exp(-1/(time*fs))
const parallel=(a,b)=>a*b/(a+b)
const tank=(l,c)=>1/(tau*Math.sqrt(l*c))
// Dimensionless load corrections fitted once to the three service frequencies.
const claveC=(4.7e-9+parallel(2.2e-9,4.7e-9))*1.05710
const rimC=(12e-9+parallel(6.8e-9,6.8e-9))*1.07275
const bellC=(12e-9+33e-9+parallel(6.8e-9,6.8e-9))*1.08528
const trims=[1.30,2.75,5.1,.92,1.04,1.19,1.22,5.1,.98,1.08,5.1]
// Loaded three-section CR ladder. Coefficients of s and s² of det(I+sRC).
function ladder(r1,r2,c1,c2,c3){
 const r3=parallel(15000,10000)
 const x=r1*(c1+c2),y=r2*(c2+c3),z=r3*c3
 return [x+y+z,x*y+x*z+y*z-r1*r2*c2*c2-r2*r3*c3*c3]
}
const bd=ladder(15000,15000,68e-9,68e-9,68e-9)
const hc=ladder(10000,9700,33e-9,33e-9,22e-9)
const lb=ladder(10000,9700,22e-9,10e-9,10e-9)
const hb=ladder(10000,9700,10e-9,10e-9,10e-9)
// Nominal Hz, decay, V, ladder, trigger RC, polarity
const circuits=[
 [62.5,.090,2.1,bd,180000*4.7e-9,1],
 [400,.080,2,lb,330000*4.7e-9,-1],
 [0,.040,1.5,null,0,1],
 [208,.160,1.9,hc,330000*4.7e-9,-1],
 [400,.040,1,lb,330000*4.7e-9,1],
 [600,.040,1,hb,330000*4.7e-9,1],
 [2350,.018,1.5,null,15000*4.7e-9,-1],
 [0,.040,1.5,null,0,1],
 [830,.035,2,null,6800*6.8e-9,-1],
 [1480,.005,4,null,6800*6.8e-9,-1],
 [0,.450,2,null,0,1]
]
class Voice {
 constructor(i,fs){
  this.i=i
  this.fs=fs
  this.e=this.u=this.v=this.p=this.q=this.gate=this.slow=0
  this.volts=this.trigger=this.fast=0
 }
 configure(sound){
  const i=this.i,fs=this.fs
  const get=(key,base)=>sound[i+'_'+key]??base
  const pan=get('Pan',0)/100
  this.left=1-Math.max(0,pan)
  this.right=1+Math.min(0,pan)
  this.color=(get('Tone',50)-50)/50
  this.metal=(get('Metal',50)-50)/50
  this.snap=(get('Snap',50)-50)/50
  const [hz,time,amp,rc,input,sign]=circuits[i]
  const stretch=get('Decay',100)/100
  const tune=2**(get('Tune',0)/12)
  this.amp=amp*trims[i]
  this.sign=sign
  this.duration=time*stretch
  this.d=pole(!hz ? this.duration/9 : this.duration,fs)
  this.charge=pole(i===1?parallel(100000,470000)*10e-9:10000*10e-9,fs)
  const discharge=(i===1?22e-9:10e-9)*2.2e6
  this.release=pole(discharge*stretch,fs)
  this.cut=Math.exp(-time/discharge)
  if(i===10){
   this.release=pole(470000*10e-9*stretch,fs)
   this.long=pole(470000*150e-9*stretch,fs)
   this.cut=Math.exp(-time/(470000*150e-9))
  }
  if(!hz)return
  const period=i===1 ? .040*stretch : this.duration
  const loss=1/period
  let w
  if(rc){
   // Match the oscillatory pair, retain the ladder's real pole.
   const [a,b]=rc
   const target=tau*hz,omega2=target*target+loss*loss
   const scale=(loss*a+Math.sqrt((loss*a)**2+b*(omega2-4*loss*loss)))/(b*omega2)
   const real=a*scale-2*loss/omega2
   w=Math.sqrt((1+2*loss*real)/(b*scale*scale)-loss*loss)*tune
   this.third=pole(real/tune,fs)
  }else{
   this.cap=(i===6?claveC:i===8?bellC:rimC)/(tune*tune)
   w=tau*tank(.7,this.cap)
   this.third=1 // no CR ladder in the LC paths
  }
  const damping=pole(period,fs)
  this.c=Math.cos(w/fs)*damping
  this.s=Math.sin(w/fs)*damping
  this.input=pole(input,fs)
  this.feedback=rc ? .002*(1+this.color*.95) : 0
  // Compensate trigger filter attenuation at resonance.
  this.impulse=Math.hypot(1,w*input)
 }
 excite(v){
  this.fast=this.trigger=Math.max(this.fast,v)
  this.e=Math.max(this.e,v)
  this.p=Math.max(this.p,v)
  this.slow=Math.max(this.slow,v)
 }
 ring(){
  const drive=this.p*(1-this.input)*this.impulse
  this.p*=this.input
  const u=this.u,v=this.v+drive
  this.u=this.c*u+this.s*v
  this.v=this.c*v-this.s*u
  this.q=this.third*this.q+(1-this.third)*this.u
  const ac=this.u-this.q
  // Local compression in the regenerative path, limited at high retrigger rates.
  const excess=Math.max(0,this.u*this.u+this.v*this.v-2)
  const load=1/(1+this.feedback*ac*ac*Math.abs(this.s)+excess*.1)
  this.u*=load
  this.v*=load
  return ac/(1+this.feedback*Math.abs(ac))
 }
 noise(){
  this.gate+=(this.fast-this.gate)*(1-this.charge)
  this.fast*=this.release
  if(this.i===10){
   this.slow*=this.long
   return .5*this.gate+.5*Math.max(0,this.slow-this.cut*this.trigger)/(1-this.cut)
  }
  return Math.max(0,this.gate-this.cut*this.trigger)/(1-this.cut)
 }
}
// Q317 and Q318, incremental common-emitter model about the assumed
// quiescent point. Tabulate the implicit collector current outside process().
function stage(rc,re,rf,rs){
 const rail=11,vt=.02585,bias=rail/2,iq=bias/rc
 const emitter=iq*re,feedback=rs/rf
 const linear=emitter*(1+feedback)+bias*feedback
 const slope=linear+vt*(1+feedback)
 const table=new Float64Array(4097)
 for(let j=0;j<table.length;j++){
  const input=(j-2048)*slope/1024
  let lo=-1,hi=(bias-emitter)/(bias+emitter)
  for(let k=0;k<36;k++){
   const y=(lo+hi)/2
   const v=linear*y+vt*(1+feedback)*Math.log1p(y)
   if(v<input)lo=y
   else hi=y
  }
  table[j]=-(lo+hi)/2
 }
 table[2048]=0
 return table
}
const first=stage(33000,0,560000,1000)
const second=stage(3300,220,820000,15000)
function collector(curve,x){
 const index=Math.min(4095.99999,Math.max(0,2048+x*1024))
 const j=index|0
 return curve[j]+(index-j)*(curve[j+1]-curve[j])
}
class Output {
 constructor(fs){
  this.lp=this.mid=this.out=this.bass=0
  this.a=1-pole(560000*100e-12,fs)
  this.b=1-pole(15000*1e-6,fs)
  this.c=1-pole(10000*1e-6,fs)
  this.t=1-pole(1/(tau*900),fs)
 }
 tick(x,tilt,drive){
  this.lp+=this.a*(x-this.lp)
  const base=collector(first,this.lp*.125)
  this.mid+=this.b*(base-this.mid)
  const ac=8*(base-this.mid)
  this.bass+=this.t*(ac-this.bass)
  const y=collector(second,drive*(ac+tilt*(ac-2*this.bass)))
  this.out+=this.c*(y-this.out)
  return Math.max(-1,Math.min(1,y-this.out))
 }
}
export class Kit {
 constructor(rate){
  this.rate=rate
  const fs=2*rate
  this.voices=names.map((_,i)=>new Voice(i,fs))
  this.l=new Output(fs)
  this.r=new Output(fs)
  this.seed=78
  this.right=this.low=this.sd=this.a=this.b=this.prevL=this.prevR=0
  this.hp=1-pole(39000*470e-12,fs)
  this.sn=1-pole(3300*6.8e-9,fs)
  const angle=tau*tank(.045,8.2e-9)/fs
  const decay=pole(2*parallel(470000,47000)*8.2e-9,fs)
  this.c=decay*Math.cos(angle)
  this.s=decay*Math.sin(angle)
  this.injection=Math.sqrt(1-decay*decay)
  this.configure()
 }
 configure(sound={}){
  for(let i=0;i<11;i++)this.voices[i].configure(sound)
  this.gain=.95*(sound['11_Volume']??100)/100
  this.tilt=((sound['11_Tone']??50)-50)*.016
  this.drive=.15*(1+(sound['11_Overdrive']??0)*.06)
 }
 hit(i,v=1){
  if(v<=0)return
  const x=this.voices[i]
  if(i===8||i===9){
   const other=this.voices[17-i]
   if(other.e && (other.u!==0||other.v!==0)){
    // Shunt closes onto a discharged capacitor. Preserve inductor current.
    const ratio=other.cap/x.cap
    x.u+=other.u*Math.min(1,ratio)
    x.v+=other.v*Math.sqrt(ratio)
    other.u=other.v=other.e=other.p=other.volts=0
   }
  }
  x.excite(v)
 }
 sample(levels){
  let left=0,right=0
  for(let sub=0;sub<2;sub++){
   this.seed=(Math.imul(this.seed,1664525)+1013904223)|0
   const n=this.seed/2147483648
   this.low+=this.hp*(n-this.low)
   const white=n-this.low
   this.sd+=this.sn*(white-this.sd)
   const a=this.a
   this.a=this.c*a+this.s*this.b+white*this.injection
   this.b=this.c*this.b-this.s*a
   let l=0,r=0
   for(let i=0;i<11;i++){
    const x=this.voices[i]
    if(!x.e)continue
    let y
    if(i===1){
     y=x.noise()*this.sd*3*(1+.7*x.snap)-.2*x.ring()*(1-.8*x.snap)
    }else if(i===2||i===7||i===10){
     y=x.noise()*((1+.8*x.metal)*this.a+.35*(1-x.metal)*white-x.color*this.low)
    }else y=x.sign*x.ring()
    x.volts=y*x.amp
    const v=x.volts*levels[i]
    l+=v*x.left
    r+=v*x.right
    x.e*=x.d
    if(x.e<.00005)x.e=x.u=x.v=x.gate=x.p=x.q=x.slow=x.fast=x.volts=0
   }
   const vl=this.l.tick(l,this.tilt,this.drive),vr=this.r.tick(r,this.tilt,this.drive)
   const weight=sub===0?2:1
   left+=weight*vl
   right+=weight*vr
   if(sub===0){left+=this.prevL;right+=this.prevR}
   this.prevL=vl
   this.prevR=vr
  }
  this.right=Math.abs(right)<1e-12?0:right*this.gain*.25
  return Math.abs(left)<1e-12?0:left*this.gain*.25
 }
}
// One quarter consists of 24 MIDI pulses. Delay odd steps only.
export function stepAt(t,swing){
 const phase=t%12
 return phase===0?Math.floor(t/6):phase===6+Math.round(swing*4/100)?Math.floor(t/6):-1
}
const fillPattern=[1,4,5,1]
export function velocity(state,i,k,fill){
 let hit=state.rows[i]>>k&1
 if(fill&&k>=12)hit=fillPattern[k-12]===i
 if(!hit)return 0
 return k%4===0?1:.84-state.accent*.004
}
