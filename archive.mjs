// Uncompressed ZIP, ASCII filenames, known sizes. All fields little-endian.
const table=Uint32Array.from({length:256},(_,x)=>{
 for(let bit=0;bit<8;bit++)x=(x>>>1)^((x&1)?0xedb88320:0)
 return x
})
function crc32(data){
 let crc=-1
 for(const x of data)crc=table[(crc^x)&255]^(crc>>>8)
 return (crc^-1)>>>0
}
export async function zip(files){
 const entries=[],directory=[]
 let offset=0,size=0
 for(const [name,blob] of files){
  const filename=new TextEncoder().encode(name)
  const crc=crc32(new Uint8Array(await blob.arrayBuffer()))
  function header(central){
   const h=new DataView(new ArrayBuffer(central?46:30))
   const shift=central?2:0
   h.setUint32(0,central?0x02014b50:0x04034b50,true)
   if(central){
    h.setUint16(4,20,true)
    h.setUint32(42,offset,true)
   }
   h.setUint16(4+shift,20,true)
   h.setUint16(12+shift,33,true)
   h.setUint32(14+shift,crc,true)
   h.setUint32(18+shift,blob.size,true)
   h.setUint32(22+shift,blob.size,true)
   h.setUint16(26+shift,filename.length,true)
   return h.buffer
  }
  entries.push(header(false),filename,blob)
  directory.push(header(true),filename)
  offset+=30+filename.length+blob.size
  size+=46+filename.length
 }
 const end=new DataView(new ArrayBuffer(22))
 end.setUint32(0,0x06054b50,true)
 end.setUint16(8,files.length,true)
 end.setUint16(10,files.length,true)
 end.setUint32(12,size,true)
 end.setUint32(16,offset,true)
 return new Blob([...entries,...directory,end.buffer],{type:'application/zip'})
}
