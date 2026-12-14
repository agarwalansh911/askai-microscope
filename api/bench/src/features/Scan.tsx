import {useEffect,useRef,useState} from 'react'
import {previewUrl,scanner,scope,type ScanState} from '../lib/scope'
import {mockScanner} from '../lib/mockScope'
const modes=[
 {name:'Histo Scan',kind:'Tissue sections',info:'Follow specimen edges or cover the full area, using the configured overlap.',path:'M8 25H31V10H88V25H47V40H102V55H23'},
 {name:'Snake Scan',kind:'Rectangular grid',info:'Alternate direction on each row to minimise travel between neighbouring fields.',path:'M8 10H102V25H8V40H102V55H8'},
 {name:'Raster Scan',kind:'Parallel rows',info:'Sweep each row in the same direction and return to the starting column.',path:'M8 10H102L8 25H102L8 40H102L8 55H102'},
 {name:'C-Chip Scan',kind:'Counting chamber',info:'Focus on the chamber grid and capture a stack of images above it at each position.',path:'M8 43L55 25 102 43 55 61Z M8 32L55 14 102 32 55 50Z M8 21L55 3 102 21 55 39Z'}
]
export function snake(n:number,width:number){
 const row=Math.floor(n/width),col=n%width
 return row*width+(row%2?width-1-col:col)
}
export function Scan({demo,lock,library}:{demo:boolean;lock:()=>void;library:()=>void}){
 const [api]=useState(()=>demo?mockScanner():scanner)
 const [flow,setFlow]=useState(''),[name,edit]=useState('slide_'+Date.now()),[step,move]=useState(1)
 const [id,track]=useState(''),[state,show]=useState<ScanState>({status:'pending'}),[error,warn]=useState('')
 const [stopError,stopMessage]=useState('')
 const [busy,wait]=useState(false),[cancelled,cancel]=useState(false)
 const alive=useRef(true),intent=useRef(false)
 const [preview,view]=useState(''),[list,options]=useState<Record<string,string>>({})
 const [missed,miss]=useState('')
 const [retry,reload]=useState(0),[lost,failed]=useState(false)
 const choices=modes.map(m=>({...m,key:Object.keys(list).find(k=>list[k]===m.name)}))
 const done=['completed','error','cancelled'].includes(state.status)
 const count=Math.max(0,Math.floor(state.image_count||0)),offset=Math.max(0,Math.floor((count-1)/20)*20)
 async function inspect(){
  wait(true);warn('')
  try{
   const current=await api.active()
   if(current){track(current);move(3)}
   else {
    const [available,current]=await Promise.all([api.workflows(),api.workflow()])
    if(!alive.current)return
    options(available);setFlow(modes.some(m=>m.name===available[current])?current:'')
   }
  }catch(e){warn(String(e))}finally{wait(false)}
 }
 useEffect(()=>{
  alive.current=true
  void inspect()
  let last=Date.now()
  const input=()=>{last=Date.now()}
  const hide=()=>{if(document.hidden)lock()}
  const timer=setInterval(()=>{if(Date.now()-last>300000)lock()},5000)
  document.addEventListener('visibilitychange',hide)
  window.addEventListener('pointerdown',input);window.addEventListener('keydown',input)
  return()=>{alive.current=false;clearInterval(timer);document.removeEventListener('visibilitychange',hide);window.removeEventListener('pointerdown',input);window.removeEventListener('keydown',input)}
 },[])
 useEffect(()=>{
  if(!id)return
  let active=true,timer=0
  async function poll(){
   try{
    const next=await api.progress(id)
    if(!active)return
    if(!demo&&next.stitch_timestamp)view(previewUrl(next.stitch_timestamp))
    show(old=>({...old,...next}));warn('')
    if(['completed','error','cancelled'].includes(next.status))return
   }catch{if(active)warn('Status unknown. The microscope may still be scanning. Retrying…')}
   if(active)timer=window.setTimeout(poll,demo?200:1200)
  }
  void poll()
  return()=>{active=false;clearTimeout(timer)}
 },[id])
 async function start(){
  if(intent.current||id||busy||!flow)return
  intent.current=true;wait(true);warn('')
  try{
   if(!demo)await scope.position()
   const existing=await api.active()
   if(!existing){
     if(!alive.current||document.hidden)return
     await api.select(flow)
     if(await api.workflow()!==flow||await api.active())throw Error('Workflow or scan status changed.')
   }
   if(!alive.current||document.hidden)return
   track(existing||await api.start(name));move(3);document.getElementById('ts-root')?.scrollTo(0,0)
  }catch(e){warn(String(e)+' Check scan status before retrying.');move(1);setFlow('')}
  finally{intent.current=false;wait(false)}
 }
 async function stop(){
  if(!confirm('Request cancellation of the running scan?'))return
  wait(true)
  try{stopMessage('');await api.cancel(id);cancel(true)}catch(e){stopMessage(String(e))}finally{wait(false)}
 }
 if(step===3)return <section className="panel studio monitor">
 <div className="monitor-top"><div><small>{demo?'Simulation':state.scan_phase||'Starting'} · {count} images</small>
 <h2>{state.name||list[flow]||'Scan monitor'}</h2></div>
 <strong role="status">{done?state.status:cancelled?'Stopping…':state.status} · {Math.floor(state.duration_seconds||0)} s</strong></div>
 <div className="scan-panes">
 <figure><figcaption>Live preview</figcaption>
 <div>{demo?<p>Simulation · camera off</p>:lost?<button className="pill" onClick={()=>{failed(false);reload(n=>n+1)}}>Reconnect preview</button>:
 <img key={retry} src={scope.stream} alt="Live microscope field" onError={()=>failed(true)}/>}</div></figure>
 <figure><figcaption>Live stitch</figcaption>
 <div>{demo?<div className="scan-map" aria-label="Simulated capture order">{Array.from({length:20},(_,i)=><span key={i} className={snake(i,5)+offset<count?'filled':''}>{snake(i,5)+offset+1}</span>)}</div>:
 preview&&preview===missed?<button className="pill" onClick={()=>miss('')}>Retry stitch preview</button>:preview?<img key={preview} src={preview} alt="Latest stitched overview" onError={()=>miss(preview)}/>:<p>{done?'No preview mosaic was published.':'Waiting for the microscope to publish a mosaic…'}</p>}</div></figure>
 </div>
 <p>{state.error||(!done?'Leaving the monitor does not stop the scan.':demo?'Simulation finished. No images saved.':state.status==='completed'?'Open Library and choose Import from scope.':'Check the microscope before starting another scan.')}</p>
 <div className="actions">{done?<button className="pill" onClick={library}>Open library</button>:<button className="pill" disabled={busy||cancelled} onClick={stop}>Cancel scan</button>}
 <button onClick={lock}>Lock and leave</button></div>
 <p role="alert">{error||stopError}</p></section>
 return <section className="panel studio scan-picker">
 <form onSubmit={e=>{e.preventDefault();void start()}}>
 <div className="scan-options" role="group" aria-label="Scan workflow">
 {choices.map((item,i)=><button type="button" key={item.name} aria-pressed={!!flow&&flow===item.key} disabled={busy||!item.key} onClick={()=>setFlow(item.key!)}>
 <small>0{i+1} · {item.kind}</small>
 <svg viewBox="0 0 110 66" aria-hidden="true">
 {Array.from({length:28},(_,j)=><circle key={j} cx={8+j%7*15.65} cy={10+Math.floor(j/7)*15} r="1.6" fill="currentColor" opacity=".22"/>)}
 <path d={item.path} stroke="currentColor" strokeWidth="2.3" fill="none" strokeLinejoin="round" strokeLinecap="round"/></svg>
 <strong>{item.name}</strong><span>{item.info}</span>
 <b>{!item.key?busy?'Checking…':'Unavailable':item.key===flow?'Selected ✓':'Select'}</b></button>)}
 </div>
 <div className="scan-submit"><label>Scan name<input required pattern="[A-Za-z0-9_\-]{1,48}" maxLength={48} value={name} onChange={e=>edit(e.target.value)} disabled={busy}/></label>
 <button type="submit" className="pill" disabled={busy||!flow}>{busy?'Checking…':demo?'Simulate scan':'Start scan'}</button>
 <button type="button" onClick={lock}>Lock and leave</button></div>
 <p>{demo?'Simulation only. No hardware will move.':'Check focus and clearance. The selected workflow uses the settings saved on the microscope.'}</p>
 {error&&<p role="alert">{error}</p>}
 {(!flow||error)&&<button type="button" disabled={busy} onClick={inspect}>Refresh workflows</button>}
 </form></section>
}
