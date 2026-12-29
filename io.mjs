import {normalize} from './sound.mjs'
export function wav(parts,rate){
 const bytes=parts.reduce((n,a)=>n+a.byteLength,0)
 const h=new DataView(new ArrayBuffer(44))
 const str=(i,s)=>[...s].forEach((c,j)=>h.setUint8(i+j,c.charCodeAt(0)))
 str(0,'RIFF');str(8,'WAVEfmt ');str(36,'data')
 for(const [i,x] of [[4,36+bytes],[16,16],[24,rate],[28,4*rate],[40,bytes]])h.setUint32(i,x,true)
 for(const [i,x] of [[20,1],[22,2],[32,4],[34,16]])h.setUint16(i,x,true)
 return new Blob([h,...parts],{type:'audio/wav'})
}
export function valid(s){
 const range=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b
 const list=(a,n,f)=>Array.isArray(a)&&a.length===n&&a.every(f)
 return s&&!!normalize(s.sound)&&typeof s.name==='string'&&s.name.length<=60&&range(s.bank,0,1)&&range(s.tempo,50,200)&&
 range(s.swing,0,100)&&range(s.accent,0,100)&&list(s.levels,11,x=>Number.isFinite(x)&&x>=0&&x<=1)&&
 list(s.banks,2,a=>list(a,11,x=>range(x,0,65535)))
}
