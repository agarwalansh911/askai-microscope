import {useLayoutEffect,useRef,useState,type ReactNode} from 'react'
import {useLocation} from 'react-router-dom'
import {useStill} from '../lib/motion'
import {Mascot,type Name} from './Mascot'
export const places:Record<string,[string,Name,string]>={
 '/':['magenta','tardi','focus stain zoom label'],
 '/library':['lemon','pip','slides filter stain observe'],
 '/study':['mint','eugi','learn spot label recall'],
 '/viewer':['night','blobby','specimen zoom compare measure'],
 '/scope':['night','scopey','stage focus capture'],
 '/report':['gear','vox','aim observe record'],
 '/settings':['page','cellie','settings motion display']
}
export function BlockWipe({children}:{children:ReactNode}){
 const location=useLocation(),still=useStill()
 const [screen,setScreen]=useState({location,children})
 const wipe=useRef<HTMLDivElement>(null)
 const different=screen.location.key!==location.key
 const [colour,mascot]=places[location.pathname]??places['/']
 useLayoutEffect(()=>{
   const node=wipe.current!
   const swap=()=>{setScreen({location,children});window.scrollTo(0,0)}
   if(!different)return
   if(still||!node.animate){swap();return}
   const easing='cubic-bezier(.77,0,.18,1)'
   const animation=node.animate([{transform:'translateY(115%)',easing},{transform:'translateY(0)',offset:.75,easing},{transform:'translateY(-115%)'}],{duration:600})
   const timer=window.setTimeout(swap,450)
   const skip=()=>{clearTimeout(timer);animation.cancel();swap()}
   window.addEventListener('pointerdown',skip,{once:true})
   animation.onfinish=()=>window.removeEventListener('pointerdown',skip)
   return()=>{clearTimeout(timer);window.removeEventListener('pointerdown',skip)}
 },[location,children,different,still])
 return <><div key={screen.location.key} className="screen">{different?screen.children:children}</div>
 <div ref={wipe} className="wipe" aria-hidden="true" style={{background:'var(--'+colour+')'}}><Mascot name={mascot} size={88} rest={false}/></div></>
}
