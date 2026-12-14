import {useEffect,useRef,useState} from 'react'
import {enabled} from '../lib/scope'
import {createRoot} from 'react-dom/client'
import {Headline} from './Headline'


type Tool=[string,string]
export const tools:Record<string,Tool>={
 view:['VIEW','night'],
 control:['CONTROL','night'],
 'ask-ai':['ASK AI','pink'],
 'ask-ai-qr':['QR SHARE','yellow'],
 report:['REPORT','orange'],
 'zap-sketch':['ZAPSKETCH','mint'],
 measure:['MEASURE','yellow'],
 stain:['STAIN LAB','pink'],
 osd:['ZOOM LAB','night'],
 'slide-scan':['SLIDE SCAN','orange'],
 gallery:['GALLERY','yellow'],
 settings:['SETTINGS','mint'],
 logging:['LOGGING','mint'],
 about:['ABOUT','yellow'],
 power:['POWER','orange']
}
const mounted=new Map<HTMLElement,ReturnType<typeof createRoot>>()
function polishAsk(panel:HTMLElement){
 const prompts=['Identify this part','Explain the stain','Compare neighbours','Write a lab note','Dicot root report','Full analysis']
 panel.querySelectorAll<HTMLButtonElement>('.pai-chips .pai-chip').forEach((chip,i)=>{
  if(!prompts[i])return
  chip.title=chip.textContent||''
  chip.textContent=prompts[i]
 })
 const first=panel.querySelector<HTMLElement>('.pai-chat .pai-msg:first-child .pai-text')
 if(first?.textContent?.startsWith('Point the microscope'))first.textContent='What stands out in this slide? Ask about a structure, its colour or the cells around it. Check AI answers with your teacher.'
 const box=panel.querySelector<HTMLTextAreaElement>('.pai-input')
 if(box)box.placeholder='Ask about the specimen…'
 const send=panel.querySelector<HTMLButtonElement>('.pai-input + .pai-btn')
 if(send)send.textContent='Ask AI ↗'
 const chat=panel.querySelector('.pai-chat')
 chat?.setAttribute('role','log')
 chat?.setAttribute('aria-label','Slide conversation')
 const config=panel.querySelector('details')
 config?.querySelectorAll('input').forEach(el=>{
  el.setAttribute('aria-label',el.title);el.placeholder=el.title
  if(el.title==='Token')el.type='password'
 })
}
export function decorate(){
 for(const [node,root] of mounted)if(!node.isConnected){root.unmount();mounted.delete(node)}
 const pages={...tools}
 const container=document.getElementById('container-left')
 for(const panel of container?.querySelectorAll?.<HTMLElement>('.ofm-tab[id$="-tab-content"]')||[]){
  const id=panel.id.replace(/-tab-content$/,'')
  if(!pages[id])pages[id]=[panel.querySelector('.pai-banner-title')?.textContent?.trim()||id.replaceAll('-',' '),'mint']
 }
 for(const [id,tool] of Object.entries(pages)){
  const panel=document.getElementById(id+'-tab-content')
  const head=panel?.querySelector<HTMLElement>('.pai-banner,.pai-head')
  if(!panel||!head||head.querySelector('.ts-mast'))continue
  panel.dataset.place=tool[1]
  const body=panel.querySelector<HTMLElement>('.pai-body')||panel
  body.dataset.edge=''
  if(id==='ask-ai')polishAsk(panel)
  const mast=document.createElement('div')
  mast.className='ts-mast'
  head.prepend(mast)
  const root=createRoot(mast)
  mounted.set(mast,root)
  const label=({ report:'Lab report','ask-ai':'Ask AI','ask-ai-qr':'QR share','zap-sketch':'ZapSketch' } as Record<string,string>)[id]||tool[0][0]+tool[0].slice(1).toLowerCase()
  root.render(<Headline title={label}/>)
 }
}

const primary=['view','control','ask-ai','gallery']
const sections=[
 {name:'Microscope',keys:['view','control','slide-scan','gallery']},
 {name:'Explore',keys:['ask-ai','measure','stain','osd']},
 {name:'Share & draw',keys:['ask-ai-qr','zap-sketch']},
 {name:'Device',keys:['settings','logging','about','power']}
]
const names:Record<string,string>={
 view:'View',control:'Control','ask-ai':'Ask AI',gallery:'Gallery',
 'slide-scan':'Slide scan',measure:'Measure',stain:'Stain Lab',osd:'Zoom Lab',
 'ask-ai-qr':'QR Share','zap-sketch':'ZapSketch',settings:'Settings',
 logging:'Logging',about:'About',power:'Power'
}
function ToolDock({rail,create}:{rail:HTMLElement;create:()=>void}){
 const [expanded,show]=useState(false)
 const [active,select]=useState('')
 const [keys,update]=useState<string[]>([])
 const toggle=useRef<HTMLButtonElement>(null),group=useRef<HTMLDivElement>(null)
 useEffect(()=>{
  let previous=''
  function sync(){
   const tabs=Array.from(rail.querySelectorAll<HTMLAnchorElement>(':scope > a[id$="-tab-icon"]'))
   const available=tabs.map(tab=>tab.id.slice(0,-9)).filter(id=>id!=='report')
   update(available)
   const current=tabs.find(t=>t.getAttribute('aria-current')==='page')||tabs.find(t=>t.classList.contains('tabicon-active'))
   if(!current)return
   const key=current.id.slice(0,-9)
   if(key===previous)return
   previous=key
   // The original AI and measurement tools can publish a report without a click.
   // Other initial selections are set by Vue and must not replace the requested URL.
   if(key==='report'){show(false);create();return}
   select(key)
   document.getElementById('container-left')?.scrollTo(0,0)
  }
  const observer=new MutationObserver(sync)
  observer.observe(rail,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-current','class','aria-disabled','hidden']})
  sync()
  return()=>observer.disconnect()
 },[rail])
 useEffect(()=>{
  if(!expanded)return
  const outside=(e:Event)=>{if(!e.composedPath().includes(group.current!))show(false)}
  const escape=(e:KeyboardEvent)=>{
   if(e.key==='Escape'){e.preventDefault();e.stopPropagation();show(false);toggle.current?.focus()}
  }
  document.addEventListener('pointerdown',outside,true)
  document.addEventListener('focusin',outside,true)
  document.addEventListener('keydown',escape,true)
  return()=>{
   document.removeEventListener('pointerdown',outside,true)
   document.removeEventListener('focusin',outside,true)
   document.removeEventListener('keydown',escape,true)
  }
 },[expanded])
 function item(key:string){
  if(!keys.includes(key))return null
  const label=names[key]||document.getElementById(key+'-tab-icon')?.getAttribute('aria-label')||key.replaceAll('-',' ')
  return <button type="button" key={key} disabled={!enabled(key)} aria-current={key===active?'page':undefined} onClick={()=>{
   const link=enabled(key)
   if(!link)return
   if(expanded)toggle.current?.focus({preventScroll:true})
   show(false);link.click()
  }}>{label}</button>
 }
 const extra=keys.filter(key=>!sections.some(g=>g.keys.includes(key)))
 return <nav aria-label="Microscope tools" className="lab-dock">
  <div className="lab-pins">{primary.map(item)}</div>
  <div className="lab-switch" ref={group}>
   <button type="button" id="ts-tools-toggle" aria-label="Microscope tools" aria-controls="ts-tool-list" aria-expanded={expanded} onClick={()=>show(!expanded)}>
    <svg width="17" height="17" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">{[3,10,17].map(x=>[3,10,17].map(y=><circle key={x+'-'+y} cx={x} cy={y} r="2"/>))}</svg>
    Tools <span aria-hidden="true">⌄</span>
   </button>
   <div id="ts-tool-list" hidden={!expanded}>
    {sections.map((g,i)=>{
     const members=(i===3?[...g.keys,...extra]:g.keys).filter(key=>keys.includes(key))
     if(!members.length)return null
     return <section key={g.name}><h3>{g.name}</h3>{members.map(item)}</section>
    })}
   </div>
  </div>
  <div className="lab-settings">{item('settings')}</div>
 </nav>
}
let dispose:(()=>void)|undefined
export function toolRail(rail:HTMLElement,create:()=>void){
 const shell=rail.parentElement
 if(!shell||shell.id!=='switcher-left-container')return
 dispose?.()
 const home=document.getElementById('ts-home')
 if(home)shell.prepend(home)
 const dock=document.createElement('div')
 dock.id='ts-dock';shell.append(dock)
 const root=createRoot(dock)
 root.render(<ToolDock rail={rail} create={create}/>)
 dispose=()=>{root.unmount();dock.remove()}
}
