import {useEffect,useRef,useState} from 'react'
import {asset} from '../lib/media'
import {useStill} from '../lib/motion'
import {useSettings} from '../stores/settings'
export type Name='tardi'|'pip'|'blobby'|'eugi'|'vox'|'cellie'|'scopey'
export type Face='idle'|'happy'|'wow'|'sleepy'|'thinking'|'sad'|'cheer'|'blink'
export function useMascot(){
 const [reaction,set]=useState<Face>()
 const timer=useRef<number>()
 useEffect(()=>()=>clearTimeout(timer.current),[])
 return {reaction,react(face:Face){
   clearTimeout(timer.current);set(face)
   timer.current=window.setTimeout(()=>set(undefined),1200)
 }}
}
type Props={name:Name;expression?:Face;size?:string|number;hint?:string;rest?:boolean}
export function Mascot({name,expression='idle',size='100%',hint,rest=true}:Props){
 const ref=useRef<HTMLSpanElement>(null)
 const [sleep,nap]=useState(false),[blink,shut]=useState(false)
 const mode=useSettings(s=>s.mode),quiet=useStill()||mode!=='full'
 useEffect(()=>{
   if(quiet||!rest){nap(false);shut(false);return}
   let timer=0,open=0,frame=0,last=-2000
   function wake(){
     if(performance.now()-last<500)return
     last=performance.now()
     clearTimeout(timer);nap(false);timer=window.setTimeout(()=>nap(true),30000)
   }
   function look(e:PointerEvent){
     wake()
     if(e.pointerType==='touch'||frame||!ref.current)return
     frame=requestAnimationFrame(()=>{
       frame=0
       const node=ref.current
       if(!node)return
       const rect=node.getBoundingClientRect()
       const tilt=Math.max(-6,Math.min(6,(e.clientX-rect.left-rect.width/2)/60))
       node.style.transform='rotate('+tilt+'deg)'
     })
   }
   wake()
   const blinking=window.setInterval(()=>{shut(true);open=window.setTimeout(()=>shut(false),145)},4300)
   window.addEventListener('pointermove',look);window.addEventListener('pointerdown',wake);window.addEventListener('keydown',wake)
   return ()=>{
     window.removeEventListener('pointermove',look);window.removeEventListener('pointerdown',wake);window.removeEventListener('keydown',wake)
     clearTimeout(timer);clearInterval(blinking);clearTimeout(open);cancelAnimationFrame(frame)
     if(ref.current)ref.current.style.transform=''
   }
 },[quiet,rest])
 if(mode==='off')return null
 const face=expression!=='idle'?expression:sleep?'sleepy':blink?'blink':'idle'
 const src=(f:Face)=>asset('characters/'+name+'/'+(name==='tardi'||(name==='scopey'&&['sleepy','happy'].includes(f))?f:'idle')+'.webp')
 return <span className={'mascot '+(quiet?'quiet':face)} style={{width:size}}>
  <span ref={ref}><img draggable={false} src={src(face)} onError={e=>{if(face!=='idle')e.currentTarget.src=src('idle')}} alt={name+' · '+face}/></span>
  {hint&&<span className="bubble">{hint}</span>}
 </span>
}
