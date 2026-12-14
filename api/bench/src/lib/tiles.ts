import {remoteImage,remoteXml,type Remote} from './scope'
import {addSlide,type Details} from './db'
export function plan(width:number,height:number,tileSize:number,tileOverlap:number){
 if(![width,height,tileSize,tileOverlap].every(Number.isSafeInteger)||Math.min(width,height,tileSize)<1||tileOverlap<0||tileOverlap>=tileSize)throw Error('Invalid scan dimensions.')
 const max=Math.ceil(Math.log2(Math.max(width,height)))
 const paths:string[]=[]
 for(let l=0;l<=max;l++){
   const scale=2**(max-l)*tileSize
   for(let x=0;x<Math.ceil(width/scale);x++)for(let y=0;y<Math.ceil(height/scale);y++){
     if(paths.length>=6000)throw Error('Scan exceeds 6,000 tiles. Choose the stitched photo or open Zoom Lab.')
     paths.push(l+'/'+x+'_'+y)
   }
 }
 return paths
}
export async function importScan(r:Remote,info:Details,progress:(s:string)=>void,signal:AbortSignal){
 const path=r.path+'/'+r.gallery_info!.dzi
 const xml=new DOMParser().parseFromString(await remoteXml(path,signal),'application/xml')
 const root=xml.documentElement,size=root.getElementsByTagNameNS('*','Size')[0]
 const format=root.getAttribute('Format')||''
 if(!size||!/^jpe?g$|^png$|^webp$/i.test(format)||!path.toLowerCase().endsWith('.dzi'))throw Error('Unsupported Deep Zoom scan.')
 const width=Number(size.getAttribute('Width')),height=Number(size.getAttribute('Height'))
 const tileSize=Number(root.getAttribute('TileSize')),tileOverlap=Number(root.getAttribute('Overlap'))
 const paths=plan(width,height,tileSize,tileOverlap),tiles:Record<string,Blob>={}
 let next=0,done=0,bytes=0
 async function worker(){
  while(next<paths.length&&!signal.aborted){
   const key=paths[next++]
   const b=await remoteImage(path.slice(0,-4)+'_files/'+key+'.'+format,signal)
   bytes+=b.size
   if(bytes>200*1024*1024)throw Error('Scan exceeds the 200 MB offline limit. Use the stitched photo.')
   tiles[key]=b
   progress('Saving tile '+(++done)+' of '+paths.length)
  }
 }
 await Promise.all([worker(),worker(),worker()])
 if(signal.aborted)throw Error('Import cancelled.')
 const level=Math.min(Math.ceil(Math.log2(tileSize)),Math.ceil(Math.log2(Math.max(width,height))))
 return addSlide(info,tiles[level+'/0_0'],tiles,{width,height,tileSize,tileOverlap})
}
