import {useEffect,useRef,useState} from 'react'
import {asset,metadata} from '../lib/media'
import {useStill} from '../lib/motion'
import {useSettings} from '../stores/settings'
import {Mascot,useMascot} from './Mascot'
const url=(i:number)=>asset('frames/f_'+String(i).padStart(3,'0')+'.webp')
export function FrameScrubber(){
 const canvas=useRef<HTMLCanvasElement>(null),rotor=useRef<HTMLDivElement>(null)
 const [m,init]=useState<{count:number;explodedOffset:number}>()
 const [paused,pause]=useState(false),[apart,explode]=useState(false),[failed,fail]=useState(false)
 const low=useSettings(s=>s.low),still=useStill(),tardi=useMascot()
 const pos=useRef({i:0,origin:0,x:0,drag:false,hold:0})
 const draw=useRef<(n:number)=>void>(()=>{})
 useEffect(()=>{metadata().then(init).catch(()=>fail(true))},[])
 useEffect(()=>{
   if(!m)return
   let active=true,visible=true,interval=0,preload=0
   const images=new Map<number,HTMLImageElement>()
   const s=pos.current
   function get(i:number){
     let image=images.get(i)
     if(!image){
       image=new Image();images.set(i,image)
       image.onload=()=>{if(active&&s.i===i)paint(i)}
       image.src=url(i+(apart?m!.explodedOffset:0))
     }
     return image
   }
   function paint(n:number){
     const i=(n%m!.count+m!.count)%m!.count
     s.i=i
     const img=get(i)
     if(!img.naturalWidth)return
     const ctx=canvas.current?.getContext('2d')
     if(ctx){ctx.clearRect(0,0,800,600);ctx.drawImage(img,0,0,800,600)}
     const a=1.03+i*Math.PI*2/m!.count
     rotor.current?.style.setProperty('--seat',(50-(apart?4:6)*Math.sin(a))+'%')
     rotor.current?.setAttribute('aria-valuenow',String(i))
   }
   draw.current=paint
   function schedule(){
     clearInterval(interval)
     if(!visible||document.hidden||paused||still)return
     interval=window.setInterval(()=>{
       if(!s.drag&&performance.now()>s.hold&&!rotor.current?.matches(':focus-visible'))paint(s.i+1)
     },12000/m!.count)
   }
   function visibility(e:Event){visible=(e as CustomEvent<boolean>).detail;schedule()}
   window.addEventListener("bench-visibility",visibility)
   paint(s.i);schedule()
   if(!low){
     let cursor=0;const origin=s.i
     preload=window.setInterval(()=>{
       if(!visible||document.hidden)return
       get((origin+cursor++)%m.count)
       if(cursor>=m.count)clearInterval(preload)
     },80)
   }
   document.addEventListener('visibilitychange',schedule)
   return ()=>{active=false;window.removeEventListener("bench-visibility",visibility);clearInterval(interval);clearInterval(preload);document.removeEventListener('visibilitychange',schedule)}
 },[m,apart,still,low,paused])
 const s=pos.current
 function move(n:number){s.hold=performance.now()+2600;draw.current(n)}
 return <div className="rig">
 <div className={'rotor '+(apart?'apart':'')} ref={rotor} role="slider" aria-label="Rotate microscope" tabIndex={0} aria-valuemin={0} aria-valuemax={(m?.count??1)-1} aria-valuenow={0}
 onKeyDown={e=>{if(!m)return
 const delta:Record<string,number>={ArrowRight:1,ArrowLeft:-1,Home:-s.i,End:m.count-1-s.i}
 if(e.key in delta){e.preventDefault();move(s.i+delta[e.key])}}}
 onPointerDown={e=>{if(!m)return;e.currentTarget.setPointerCapture(e.pointerId);s.drag=true;s.x=e.clientX;s.origin=s.i;tardi.react('wow')}}
 onPointerMove={e=>{if(m&&s.drag)move(s.origin+Math.round((e.clientX-s.x)*m.count/e.currentTarget.clientWidth))}}
 onLostPointerCapture={()=>{s.drag=false;s.hold=performance.now()+2200}}>
 <div className="ground"/>
 <canvas ref={canvas} width="800" height="600" style={{backgroundImage:!m?'url('+url(0)+')':undefined}}/>
 <span className="rider"><Mascot name="tardi" expression={tardi.reaction}/></span>
 </div>
 {failed?<span>Rotation unavailable</span>:<div className="rotateTools mono">
 <button aria-label="Rotate left" onClick={()=>{move(s.i-1);tardi.react('thinking')}}>←</button>
 <span>( Drag to spin )</span>
 <button aria-label="Rotate right" onClick={()=>{move(s.i+1);tardi.react('happy')}}>→</button>
 {!still&&<button aria-label={paused?'Play rotation':'Pause rotation'} onClick={()=>pause(!paused)}>{paused?'Play':'Pause'}</button>}
 <button onClick={()=>{explode(!apart);tardi.react(apart?'cheer':'wow')}}>{apart?'Assemble':'Explode'}</button>
 </div>}
 </div>
}
