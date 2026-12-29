// Hz, secondary mode, amplitude time constant (ms), noise mix, gain, pitch transient
const specs=[
 [57,111,118,.015,1.35,.8],[177,316,61,.64,.92,.16],[4810,7327,29,.89,.34,0],
 [159,248,99,.025,.72,.24],[293,475,63,.02,.57,.17],[422,675,51,.02,.51,.22],
 [2130,3250,22,0,.39,0],[0,0,49,1,.36,0],[542,808,102,.05,.41,0],
 [498,1710,19,.19,.68,0],[3401,5423,263,.8,.32,0]
]
export const names=['Kick','Snare','Hi-hat','Conga','Lo bongo','Hi bongo','Claves','Maracas','Cowbell','Rim','Cymbal']
export const notes=[36,38,42,64,61,60,75,70,56,37,49]
export class Kit {
 constructor(rate){
  this.rate=rate
  this.seed=78
  this.voices=specs.map(([,,,,level,bend])=>({
   level,bend,e:0,a:0,b:0,p:0,last:0
  }))
  this.drop=Math.exp(-110/rate)
  this.attack=Math.exp(-2400/rate)
  this.filter=1-Math.exp(-44000/rate)
  this.low=0
  this.bassL=this.bassR=0
  this.crossover=1-Math.exp(-2*Math.PI*900/rate)
  this.configure()
 }
 configure(sound={}){
  this.voices.forEach((x,i)=>{
   const [f,g,t,n]=specs[i]
   const get=(key,base)=>sound[i+'_'+key]??base
   const ratio=2**(get('Tune',0)/12)
   x.f=f*2*Math.PI/this.rate*ratio
   x.g=g*2*Math.PI/this.rate*ratio
   x.d=Math.exp(-1000/(this.rate*t*(get('Decay',100)/100)))
   const snap=(get('Snap',50)-50)/50
   const metal=(get('Metal',50)-50)/50
   x.n=n+snap*.32-metal*(metal>0?.56:.1)
   const tone=(get('Tone',50)-50)/50
   x.harmonics=i===0?1+tone*.95:1
   x.color=i===7?tone:0
   const pan=get('Pan',0)/100
   x.left=1-Math.max(0,pan)
   x.right=1+Math.min(0,pan)
  })
  this.gain=.95*((sound['11_Volume']??100)/100)
  this.tilt=((sound['11_Tone']??50)-50)/50
  this.drive=.59*(1+(sound['11_Overdrive']??0)*.06)
 }
 hit(i,v=1){
  const x=this.voices[i]
  x.e=v*x.level
  x.p=x.rise=1
 }
 sample(levels){
  let l=0,r=0
  this.seed=(Math.imul(this.seed,1664525)+1013904223)|0
  const noise=this.seed/2147483648
  const air=noise-this.low
  this.low+=air*this.filter
  for(let i=0;i<this.voices.length;i++){
   const x=this.voices[i]
   if(x.e<.00005)continue
   x.a+=x.f*(1+x.bend*x.p)
   x.b+=x.g
   const body=Math.sin(x.a)+Math.sin(x.b)*(i===8?.83:.44*x.p+.14)*x.harmonics
   const hiss=i===1?noise*.74+air*.38:air-x.color*this.low*.7
   const y=((1-x.n)*body+x.n*hiss)*x.e*(1-x.rise)
   x.last+=(y-x.last)*this.filter
   const v=x.last*levels[i]
   l+=v*x.left
   r+=v*x.right
   x.e*=x.d
   x.p*=this.drop
   x.rise*=i===7?this.drop:this.attack
  }
  this.bassL+=(l-this.bassL)*this.crossover
  this.bassR+=(r-this.bassR)*this.crossover
  if(this.tilt){
   l+=this.tilt*(l-2*this.bassL)*.8
   r+=this.tilt*(r-2*this.bassR)*.8
  }
  this.right=this.gain*Math.tanh(r*this.drive)
  return this.gain*Math.tanh(l*this.drive)
 }
}
// One quarter consists of 24 MIDI pulses. Delay odd steps only.
export function stepAt(t,swing){
 const phase=t%12
 return phase===0?Math.floor(t/6):phase===6+Math.round(swing*4/100)?Math.floor(t/6):-1
}
export function velocity(state,i,k,fill){
 let hit=state.rows[i]>>k&1
 if(fill&&k>=12)hit=[1,4,5,1][k-12]===i
 if(!hit)return 0
 return k%4===0?1:.84-state.accent*.004
}
