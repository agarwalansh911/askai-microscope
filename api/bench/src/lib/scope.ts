import {MAX_JOG} from './jog'
// Verified against the OpenFlexure v3 schema and the installed Vue controls.
// The PIN is a UI gate only. Enforce permissions on the device for shared networks.
export function enabled(key:string){
 const link=document.getElementById(key+'-tab-icon')
 return link&&!link.matches('.uk-disabled,[aria-disabled="true"],[hidden],:disabled')?link:null
}
export function openTool(key:string,leave:()=>void){
 const link=enabled(key)
 if(!link)return false
 leave();link.click();link.focus({preventScroll:true})
 return true
}
export type Position={x:number;y:number;z:number}
export type Remote={name:string;path:string;card_type:string;gallery_info?:{dzi?:string;stitched_jpeg?:string}}
export interface Device{
 position():Promise<Position>
 jog(delta:Position):Promise<void>
 stop():Promise<void>
 park():Promise<void>
 autofocus():Promise<void>
 capture(retain:boolean):Promise<Blob>
 stream:string
}
const base='/api/v3/'
async function request(path:string,body?:object,keepalive=false,timeout=6000,signal?:AbortSignal){
 const controller=new AbortController()
 const abort=()=>controller.abort()
 if(signal?.aborted)abort()
 signal?.addEventListener('abort',abort)
 const timer=setTimeout(abort,timeout)
 try{
   const res=await fetch(base+path,{signal:controller.signal,cache:'no-store',keepalive,
     ...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})})
   if(!res.ok)throw Error('Microscope returned '+res.status+' for '+path.split('/')[0]+'. Check the connection and try again.')
   return res
 }finally{clearTimeout(timer);signal?.removeEventListener('abort',abort)}
}
type Task={id?:string;status?:string;output?:{href?:string};error?:{detail?:string}}
async function action(path:string,input:object,keepalive=false){
 let task:Task=await (await request(path,input,keepalive)).json()
 if(!task?.id)throw Error('No action acknowledgement from the microscope.')
 const id=encodeURIComponent(task.id)
 const start=Date.now()
 while(task.status!=='completed'){
   if(['error','cancelled','failed'].includes(task.status||''))throw Error(task.error?.detail||'The microscope did not complete this action.')
   if(Date.now()-start>90000)throw Error('Action timed out. Check OpenFlexure before retrying.')
   await new Promise(r=>setTimeout(r,path==='stage/jog'?45:250))
   task=await (await request('action_invocations/'+id)).json()
 }
 return {id,href:task.output?.href}
}
export async function imageBody(r:Response){
 const b=await r.blob()
 if(!b.size||!b.type.startsWith('image/'))throw Error('No image returned. Check the camera or scan.')
 return b
}
// A status read can tolerate slow Wi-Fi. Keep the live control deadline separate.
export async function readPosition(timeout=2600):Promise<Position>{
 const controller=new AbortController()
 const timer=setTimeout(()=>controller.abort(),timeout)
 try{
  const response=await fetch(base+'stage/position',{signal:controller.signal,cache:'no-store'})
  if(!response.ok)throw Error('Position unavailable.')
  const p=await response.json()
  if(!['x','y','z'].every(k=>Number.isFinite(p?.[k])))throw Error('Stage position is unavailable.')
  return {x:p.x,y:p.y,z:p.z}
 }finally{clearTimeout(timer)}
}
export const scope:Device={
 stream:base+'camera/mjpeg_stream',
 position:()=>readPosition(),
 async jog(delta){
   if(![delta.x,delta.y,delta.z].every(Number.isInteger)||Math.hypot(delta.x,delta.y,delta.z)>MAX_JOG+.71)throw Error('Jog outside step limit.')
   await action('stage/jog',delta)
 },
 async stop(){await request('stage/jog',{stop:true},true)},
 async park(){await action('stage/move_to_origin',{})},
 async autofocus(){await action('autofocus/fast_autofocus',{dz:2000})},
 async capture(retain){
   const {id,href}=await action('camera/capture',{capture_mode:'standard',image_format:'jpeg',retain_image:retain})
   let file='action_invocations/'+id+'/output'
   if(href){
     const u=new URL(href,location.origin)
     if(u.origin===location.origin&&u.pathname.startsWith(base))file=u.pathname.slice(base.length)+u.search
   }
   return imageBody(await request(file,undefined,false,30000))
 }
}
export async function gallery():Promise<Remote[]>{
 const items=await (await request('gallery/list_data')).json()
 if(!Array.isArray(items))throw Error('Could not read the microscope gallery.')
 return items.filter(i=>i?.path&&(i.card_type==='Capture'||i.gallery_info?.dzi||i.gallery_info?.stitched_jpeg)).reverse()
}
export function dataPath(path:string){
 const parts=path.split('/').filter(Boolean)
 if(!parts.length||parts.some(p=>p==='..'||p==='.'||p.includes('\\')))throw Error('Invalid gallery path.')
 return 'data/'+parts.map(encodeURIComponent).join('/')
}
export function remoteImage(path:string,signal?:AbortSignal){
 return request(dataPath(path),undefined,false,30000,signal).then(imageBody)
}
export async function remoteXml(path:string,signal:AbortSignal){
 return (await request(dataPath(path),undefined,false,10000,signal)).text()
}

export function previewUrl(stamp:number|string){
 return base+'smart_scan/latest_preview_stitch.jpg?t='+encodeURIComponent(stamp)
}
export type ScanState={status:string;stitch_timestamp?:string|number;name?:string;image_count?:number;scan_phase?:string;workflow?:string;duration_seconds?:number;error?:string}
export interface Scanner {
 workflows():Promise<Record<string,string>>
 select(key:string):Promise<void>
 workflow():Promise<string>
 active():Promise<string|undefined>
 start(name:string):Promise<string>
 progress(id:string):Promise<ScanState>
 cancel(id:string):Promise<void>
}
const scanPath='smart_scan/sample_scan'
export const scanner:Scanner={
 async workflows(){
  const values=await (await request('smart_scan/workflow_display_names')).json()
  if(!values||typeof values!=='object'||Array.isArray(values))throw Error('Workflow list unavailable.')
  return values
 },
 async select(key){
  const options=await this.workflows()
  if(!Object.hasOwn(options,key))throw Error('Workflow unavailable on this microscope.')
  if(await this.active())throw Error('A scan is already running.')
  if(await this.workflow()!==key){
   // VERIFY the v3 setting write on the connected microscope before live use.
   const response=await fetch(base+'smart_scan/workflow_name',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(key),signal:AbortSignal.timeout(6000)})
   if(!response.ok||await this.workflow()!==key)throw Error('The microscope did not confirm the selected workflow.')
  }
 },
 async workflow(){
  const name=await (await request('smart_scan/workflow_name')).json()
  if(typeof name!=='string'||!name)throw Error('Choose a workflow in the microscope settings.')
  return name
 },
 async active(){
  const tasks:Task[]=await (await request(scanPath)).json()
  return tasks.find(t=>t.status==='running'||t.status==='pending')?.id
 },
 async start(name){
  if(!/^[a-zA-Z0-9_-]{1,48}$/.test(name))throw Error('Use letters, numbers, underscores or hyphens.')
  const task:Task=await (await request(scanPath,{scan_name:name})).json()
  if(!task?.id)throw Error('Missing scan acknowledgement. Check the microscope before restarting.')
  return task.id
 },
 async progress(id){
  const task:Task=await (await request('action_invocations/'+encodeURIComponent(id))).json()
  if(!task.status)throw Error('Missing scan status.')
  if(task.status==='failed')task.status='error'
  const state:ScanState={status:task.status,error:task.error?.detail}
  if(task.status==='pending'||task.status==='error'||task.status==='cancelled')return state
  const details=await request('smart_scan/latest_scan_live_details').then(r=>r.json()).catch(()=>null)
  return {...details,...state}
 },
 async cancel(id){
  const response=await fetch(base+'action_invocations/'+encodeURIComponent(id),{method:'DELETE',signal:AbortSignal.timeout(8000)})
  if(!response.ok)throw Error('Cancellation not confirmed. Check the microscope.')
 }
}
