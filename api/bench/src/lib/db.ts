import Dexie from 'dexie'
export type Pin={x:number;y:number;text:string}
export type Slide={
 id:string;name:string;grade:string;subject:string;stain:string;topic:string;created:number
 thumb:Blob;um?:number;notes:string;pins:Pin[];dzi?:{width:number;height:number;tileSize:number;tileOverlap:number}
}
export type Content={id:string;image?:Blob;tiles?:Record<string,Blob>}
export type Details=Pick<Slide,'name'|'grade'|'subject'|'stain'|'topic'|'um'>
export const defaults:Details={name:'',grade:'',subject:'Biology',stain:'',topic:''}
const name='openflexure-pop-library'
type Repo={all:()=>Promise<Slide[]>;content:(id:string)=>Promise<Content|undefined>;save:(s:Slide,c?:Content)=>Promise<void>}
function dexie():Repo{
 const db=new Dexie(name)
 db.version(1).stores({slides:'id',media:'id'})
 const slides=db.table<Slide,string>('slides'),media=db.table<Content,string>('media')
 return {all:()=>slides.toArray(),content:id=>media.get(id),save:(s,c)=>db.transaction('rw',slides,media,async()=>{
   if(c)await media.put(c)
   await slides.put(s)
 })}
}
// Same schema for the offline installer when npm packages are unavailable.
function native():Repo{
 const open=new Promise<IDBDatabase>((resolve,reject)=>{
  const req=indexedDB.open(name,10)
  req.onupgradeneeded=()=>{for(const table of ['slides','media'])req.result.createObjectStore(table,{keyPath:'id'})}
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)
 })
 async function read<T>(table:string,key?:string){
  const db=await open
  return new Promise<T>((resolve,reject)=>{
   const object=db.transaction(table).objectStore(table)
   const req=key?object.get(key):object.getAll()
   req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)
  })
 }
 return {all:()=>read<Slide[]>('slides'),content:id=>read<Content|undefined>('media',id),async save(s,c){
   const db=await open
   await new Promise<void>((resolve,reject)=>{
     const tx=db.transaction(['slides','media'],'readwrite')
     tx.oncomplete=()=>resolve();tx.onabort=()=>reject(tx.error||Error('Storage full. Free space and retry.'))
     if(c)tx.objectStore('media').put(c)
     tx.objectStore('slides').put(s)
   })
 }}
}
let repo:Repo
export function database(){return repo??=(Dexie?dexie():native())}
export async function thumbnail(blob:Blob){
 const img=await createImageBitmap(blob)
 try{
 const ratio=Math.min(1,560/Math.max(img.width,img.height))
 const canvas=document.createElement('canvas')
 canvas.width=Math.max(1,Math.round(img.width*ratio));canvas.height=Math.max(1,Math.round(img.height*ratio))
 const ctx=canvas.getContext('2d')
 if(!ctx)throw Error('Cannot create preview.')
 ctx.drawImage(img,0,0,canvas.width,canvas.height)
 return await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('Invalid image.')),'image/webp',.88))
 }finally{img.close()}
}
export async function addSlide(info:Details,photo:Blob,tiles?:Content['tiles'],dzi?:Slide['dzi']){
 if(!info.name.trim()||info.um!==undefined&&(!(info.um>0)||!Number.isFinite(info.um)))throw Error('Enter a slide name and a positive calibration, or leave calibration empty.')
 const id=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)
 const slide:Slide={...info,id,created:Date.now(),thumb:await thumbnail(photo),notes:'',pins:[],dzi}
 await database().save(slide,tiles?{id,tiles}:{id,image:photo})
 return slide
}
