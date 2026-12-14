import {asset} from '../lib/media'
import {useEffect,useRef,useState,type PointerEvent} from 'react'
import {scope,scanner,type Device,type Position} from '../lib/scope'
import {MockScope} from '../lib/mockScope'
import {verifyPin} from '../lib/pin'
import {Jog,zero,displacement,MAX_JOG} from '../lib/jog'
import {addSlide,database,defaults,type Slide} from '../lib/db'
import {EdgeTicker} from '../components/EdgeTicker'
import {Mascot,useMascot} from '../components/Mascot'
import {useStill} from '../lib/motion'

function OfflineTools({checking,library}:{checking:boolean;library:()=>void}){
 return <section className="panel night live resting-scope">
  <div className="feed">
   <span className="live-tag">{checking?'Checking…':'Offline'}</span>
   <div><img className="resting-art" src={asset(matchMedia('(max-width: 760px)').matches?'field/smallmicroscope.webp':'field/microscope.webp')} alt=""/>
    <h2>{checking?'Checking microscope…':'Scope is napping.'}</h2>
    <p>Turn on the microscope and connect it to this network. ThinkScope checks automatically.</p>
    <button className="pill" onClick={library}>Open saved slides ↗</button>
    <details className="resting-tools"><summary>More teacher tools</summary>
     <p>View · Control · Ask AI · QR Share · ZapSketch · Measure · Stain Lab · Zoom Lab · Gallery · Device settings</p>
     <p>To measure a saved slide now, open it in Library and select Measure.</p>
    </details>
   </div>
  </div>
  <div className="console">
   <h3>Teacher tools</h3>
   <fieldset disabled aria-label="Live controls unavailable">
    <div className="axes">
     <div><button className="puck" aria-label="Stage"><span/></button><small>Stage</small></div>
     <div><button className="focus" aria-label="Focus"><span><svg viewBox="0 0 50 50" width="46" aria-hidden="true"><circle cx="25" cy="25" r="16" fill="none" stroke="#ff8a1f" strokeWidth="11" strokeDasharray="6 4"/><circle cx="25" cy="25" r="14" fill="#ff8a1f"/></svg></span></button><small>Focus</small></div>
    </div>
    <div className="buttons"><button>Autofocus</button><button className="shutter" aria-label="Capture"/></div>
    <button className="scan-link">Slide scan ↗</button>
   </fieldset>
   <p>Live controls unlock with a connected microscope and teacher PIN.</p>
  </div>
 </section>
}
export function Gate({demo,ready,fallback,onPass,back}:{demo:boolean;ready:boolean|undefined;fallback:boolean;onPass:()=>void;back:()=>void}){
 const mounted=useRef(true)
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false}},[])
 const [note,say]=useState(''),[busy,work]=useState(false)
 if(!demo&&!ready)return <OfflineTools checking={ready===undefined} library={back}/>
 if(!demo&&fallback)return <section className="panel night preview">
  <h2>Scope connected</h2><p>The microscope is responding again. Reopen the live workspace to unlock its controls.</p>
  <button className="pill" onClick={()=>location.reload()}>Open live workspace ↗</button>
  <button onClick={back}>Open library ↗</button>
 </section>
 return <section className="panel night preview"><EdgeTicker words="teacher stage focus capture"/>
 <aside><Mascot name="scopey" expression="idle"/></aside>
 <h2>{demo?'Demo controls':'Teacher access'}</h2>
 {demo?<><p>Stage changes are simulated. The most recent local image is used if available.</p><button className="pill" onClick={onPass}>Start simulation</button></>:
 <form className="unlock" onSubmit={async e=>{
   e.preventDefault();if(busy)return
   const field=e.currentTarget.elements.namedItem('code') as HTMLInputElement
   const code=field.value;field.value='';work(true)
   try{
     if(!await verifyPin(code)){say('Incorrect PIN. Try again.');return}
     await scope.position()
     if(mounted.current)onPass()
   }catch(e){say(String(e))}finally{work(false)}
 }}><input name="code" aria-label="Teacher PIN" autoComplete="off" type="password" inputMode="numeric" pattern="[0-9]{6,12}" required placeholder="Teacher PIN"/>
 <button className="pill" disabled={busy}>{busy?'Checking…':'Unlock controls'}</button></form>}
 <span role="status">{note}</span><button onClick={back}>Open library ↗</button></section>
}
function Coord({axis,n}:{axis:string;n:number}){
 return <span>{axis} <b key={n}>{n}</b></span>
}
export function Live({demo,photo,add,lock,scan}:{scan:()=>void;demo:boolean;photo?:string;add:(s:Slide)=>void;lock:(reason:string)=>void}){
 const [p,position]=useState<Position>(),[device,connect]=useState<Device>(),[note,say]=useState('Checking stage…')
 const [busy,work]=useState(''),[retain,save]=useState(true),[flash,shutter]=useState(false)
 const [offset,move]=useState({x:0,y:0,z:0}),[drag,hold]=useState(false),[retry,reload]=useState(0)
 const jog=useRef<Jog>(),alive=useRef(true),locked=useRef(false),action=useRef(false)
 const source=useRef(photo),still=useStill(),reaction=useMascot()
 const onLock=useRef(lock);onLock.current=lock
 const end=()=>{jog.current?.stop();hold(false);move(zero())}
 const finish=(reason:string)=>{if(locked.current||!alive.current)return;locked.current=true;end();onLock.current(reason)}
 useEffect(()=>{
   let active=true,checking=false,id=0,last=performance.now(),scanCheck=performance.now()
   alive.current=true
   let mock:MockScope|undefined
   async function setup(){
     let blob:Blob|undefined
     if(demo&&source.current)blob=(await database().content(source.current))?.image
     if(!active)return
     const d=demo?(mock=new MockScope(blob)):scope
     if(!demo&&await scanner.active()){if(active)scan();return}
     const start=await d.position()
     if(!active)return

     jog.current=new Jog(d,position,text=>{if(active){if(text.startsWith('Stop could')||text.startsWith('TypeError')||text.startsWith('AbortError'))finish(text);else{end();say(text)}}})
     position(start);connect(d);say(demo?'Simulation · no hardware commands':'Up to 200 steps · Hold Shift for fine movement')
     id=window.setInterval(async()=>{
      if(performance.now()-last>300000){finish('Teacher session expired.');return}
      if(checking||jog.current?.busy||action.current)return
      checking=true
      try{
       if(!demo&&performance.now()-scanCheck>5000){
        scanCheck=performance.now()
        if(await scanner.active()){if(active){end();scan()}return}
       }
       const next=await d.position();if(active)position(next)
      }
      catch{if(active)finish('Scope disconnected. Controls locked.')}
      finally{checking=false}
     },900)
   }
   const release=()=>end()
   const hidden=()=>{if(document.hidden)finish('Controls locked while the page was hidden.')}
   const input=()=>{last=performance.now()}
   window.addEventListener('blur',release);window.addEventListener('pagehide',release)
   window.addEventListener('pointerdown',input);window.addEventListener('keydown',input)
   document.addEventListener('visibilitychange',hidden)
   void setup().catch(e=>{if(active)finish(String(e))})
   return()=>{
    active=false;alive.current=false;clearInterval(id);jog.current?.stop();mock?.dispose()
    window.removeEventListener('blur',release);window.removeEventListener('pagehide',release)
    window.removeEventListener('pointerdown',input);window.removeEventListener('keydown',input)
    document.removeEventListener('visibilitychange',hidden)
   }
 },[demo])
 function point(e:PointerEvent<HTMLButtonElement>,focus:boolean,first:boolean){
   if(!jog.current||action.current||locked.current||!e.isPrimary)return
   const el=e.currentTarget
   if(!first&&!el.hasPointerCapture(e.pointerId))return
   const rect=el.getBoundingClientRect()
   const x=focus?0:(e.clientX-rect.left-rect.width/2)/(rect.width*.36)
   const y=(e.clientY-rect.top-rect.height/2)/(rect.height*.36)
   const d=displacement(x,-y,focus,e.shiftKey)
   if(first){
     if(!jog.current.start(d))return
     el.setPointerCapture(e.pointerId);hold(true)
   }else jog.current.change(d)
   move(d)
 }
 function handlers(focus:boolean){
   return {onPointerDown:(e:PointerEvent<HTMLButtonElement>)=>{if(e.button===0)point(e,focus,true)},
    onPointerMove:(e:PointerEvent<HTMLButtonElement>)=>point(e,focus,false),onPointerUp:end,onPointerCancel:end,onLostPointerCapture:end,
    onKeyDown:(e:React.KeyboardEvent)=>{
     if(e.repeat||action.current||locked.current)return
     const dx=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0,dy=e.key==='ArrowUp'?1:e.key==='ArrowDown'?-1:0
     if(focus?!dy:!dx&&!dy)return
     e.preventDefault()
     const delta=displacement(dx,dy,focus,e.shiftKey)
     if(jog.current?.start(delta)){move(delta);hold(true)}
    },onKeyUp:end,onBlur:end}
 }
 async function run(key:'Capture'|'Autofocus'){
   if(!device||action.current||jog.current?.busy||locked.current)return
   action.current=true;work(key);say(key+' in progress…')
   try{
     await device.position()
     if(!alive.current||locked.current)return
     if(key==='Capture'){
       if(!still){shutter(true);setTimeout(()=>shutter(false),170)}
       const image=await device.capture(retain)
       if(!retain){
         const a=document.createElement('a');a.href=URL.createObjectURL(image);a.download='OpenFlexure-'+Date.now()+'.'+(image.type.split('/')[1]||'jpg');a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
         say('Download requested.')
       }else if(demo)say('Simulated capture. Library unchanged.')
       else{
         try{
          const slide=await addSlide({...defaults,name:'Capture '+new Date().toLocaleString()},image)
          add(slide);say('Saved to microscope gallery and local library.');reaction.react('happy')
         }catch{say('Saved on the microscope. Local storage failed. Import from scope later.')}
       }
     }else{
       await device.autofocus();say('Autofocus complete.')
     }
     if(alive.current)position(await device.position())
   }catch(e){if(!demo&&/timed out|abort|fetch/i.test(String(e)))finish('Connection uncertain. Check the microscope before unlocking.');else say(String(e))}
   finally{action.current=false;work('')}
 }
 const disabled=!device||!!busy||drag
 return <section className="panel night live">
 <EdgeTicker words="stage focus capture"/>
 <div className="feed">
 {device?.stream?<img key={retry} src={device.stream} alt={demo?'Imported photo for simulation':'Microscope stream'} onError={()=>say('No camera stream. Retry or check the camera.')}/>:<span>{demo?'Import a microscope photo to preview here.':'Connecting…'}</span>}
 <span className="live-tag mono">{demo?'( Demo )':'( Live )'} + ( Camera )</span>
 {flash&&<div className="flash"/>}
 <button className="retry" onClick={()=>reload(retry+1)}>Retry feed</button></div>
 <div className="console">
 <div className="coordinates mono">{p&&(['x','y','z'] as const).map(k=><Coord key={k} axis={k} n={p[k]}/>)}</div>
 <div className="axes"><div><button className="puck" disabled={!device||!!busy} aria-label="Move XY stage. Drag or use arrow keys. Hold Shift for fine movement." {...handlers(false)}><span className={drag?'held':''} style={{transform:'translate('+offset.x/MAX_JOG*48+'px,'+(-offset.y/MAX_JOG*48)+'px)'}}/></button><small>Stage</small></div>
 <div><button className="focus" disabled={!device||!!busy} aria-label="Focus Z. Drag or use up and down arrows. Hold Shift for fine movement." {...handlers(true)}><span className={drag?'held':''} style={{transform:'translateY('+(-offset.z/MAX_JOG*54)+'px) rotate('+offset.z/MAX_JOG*135+'deg)'}}><svg viewBox="0 0 50 50" width="46" aria-hidden="true"><circle cx="25" cy="25" r="16" fill="none" stroke="#ff8a1f" strokeWidth="11" strokeDasharray="6 4"/><circle cx="25" cy="25" r="14" fill="#ff8a1f"/><circle cx="25" cy="25" r="5" fill="#111016"/></svg></span></button><small>Focus</small></div></div>
 <div className="buttons"><button disabled={disabled} onClick={()=>run('Autofocus')} className={busy==='Autofocus'?'spark':''}>{busy==='Autofocus'?'Focusing…':'Autofocus'}</button>
 <button disabled={disabled} aria-label="Capture" title="Capture" className="shutter" onClick={()=>run('Capture')}/>
 </div>
 <small className="focus-note">Autofocus sweeps ±1,000 Z steps. Check slide clearance.</small>
 <div className="seg"><button disabled={!!busy} aria-pressed={retain} onClick={()=>save(true)}>Save to gallery</button><button disabled={!!busy} aria-pressed={!retain} onClick={()=>save(false)}>Download</button></div>
 <div className="live-message" role="status"><Mascot name={reaction.reaction?'tardi':'scopey'} expression={reaction.reaction} size={54}/><span>{note}</span></div>
 <button className="scan-link" disabled={disabled} onClick={()=>{if(!jog.current?.busy&&!action.current)scan()}}>Slide scan ↗</button>
 <button onClick={()=>finish('Teacher controls locked.')}>Lock controls</button>
 </div></section>
}
