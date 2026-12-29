import {names} from './engine.mjs'
// Each digit is a zero-based hexadecimal step. K S H plus named percussion lanes.
const scores=`
Velvet 08a 4c 02468ace r7f
Backbeat 068 4c 0268ae mf
Stomp 048c 4ce 26ae b08
Cruise 038b 4c 02468ace c6e
Shuffle 038b 4c 03478bcf r3b
Sidecar 069e 4b 0269ce h7f
Breeze 08 4cf 246ace m13579bdf
Highway 0278a 4c 02468ace y0
Pocket 03a 4c 02678abe r9
Copper 068d 4ac 026aef l37
Strut 039a 4c 02368ace b6e
Lounge 07b 4e 02468ace c3a r6
Funk 036a 4bc 02568ade hf
Breaks 01a 479c 0268ae r3e
Soul 07a 4cd 024689ce m26a
Disco 048c 4c 26ae m13579bdf
Bossa 068e - 02468ace r036ae c7f
Samba 0368be - 026a m124579acd c4c
Rumba 08a - 048c k037ac l6e h9f
Mambo 027a - 26ae b0368bc c4e
Cumbia 048c - 2a m0368be r4c
Bolero 08 - 02468ace l37b h6ef k04a
Havana 068b - 26ae k036ac c47f
Son 06b - 048c b28a h37f l59
Calypso 03a 6e 048c b27af h9
Tango 0478c 3be 048c r6f
March 08 245ace 048c y0
Parade 048a 346bcef 08 b4c
Dub 4c - 26ae r4c c7b
Island 08b 4c 2367abef k06a
Dusk 0a - 28e r5d l7 c3
Orbit 059e 3b 0268acf b49 h7d
`.trim().split('\n')
const mask=s=>[...s].reduce((a,c)=>c==='-'?a:a|1<<parseInt(c,16),0)
export const presets=scores.map(line=>{
 const [name,k,s,h,...extra]=line.split(' ')
 const rows=names.map(()=>0)
 ;[k,s,h].forEach((v,i)=>rows[i]=mask(v))
 for(const v of extra)rows['clhkmbry'.indexOf(v[0])+3]=mask(v.slice(1))
 const alt=rows.slice()
 alt[0]^=1<<(rows[0]&128?9:7)
 alt[rows[1]?1:5]|=1<<15
 alt[2]^=1<<14
 return {name,banks:[rows,alt]}
})
