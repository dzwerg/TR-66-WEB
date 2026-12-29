import {render} from './render.mjs'
self.onmessage=async({data:{kind,state}})=>{
 try{self.postMessage(await render(kind,state))}
 catch{self.postMessage(null)}
}
