import {useEffect,useRef,useState} from 'react'
import {Headline} from './components/Headline'
import {FrameScrubber} from './components/FrameScrubber'
import {EdgeTicker} from './components/EdgeTicker'
import {Mascot,useMascot,type Name} from './components/Mascot'
import {useSettings,type Mode} from './stores/settings'
import {asset} from './lib/media'
import {enabled,openTool} from './lib/scope'
import {useStill} from './lib/motion'

const routes = ['home','library','study','view','report'] as const
const names = ['Home','Library','Study','Scope','Create']
const titles:Record<string,string>={home:'THINK SCOPE',library:'LIBRARY',study:'STUDY',maize:'MAIZE',sunflower:'SUNFLOWER'}
const colors:Record<string,string>={home:'magenta',library:'lemon',study:'mint',report:'gear'}
const cast:Record<string,Name>={home:'tardi',library:'pip',study:'eugi',view:'scopey',report:'vox'}
function saved(key:string){
 try{return localStorage.getItem('ts.'+key)}catch{return null}
}
function store(key:string,value:string){
 try{localStorage.setItem('ts.'+key,value)}catch{/* shared kiosk, session only */}
}
function day(n=0){
 const d=new Date()
 d.setDate(d.getDate()-n)
 return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')
}
function historyDays(){return (saved('study-days')||'').split(',').filter(Boolean)}
function streak(){
 const list=historyDays(),offset=list.includes(day())?0:1
 let n=0
 while(n<list.length&&list.includes(day(n+offset)))n++
 return n
}
export function Home({leave,ready}:{leave:()=>void;ready:boolean}){
 const [place,set]=useState('home'),[menu,show]=useState(false),[message,notify]=useState('')
 const [rider,ride]=useState<Name>('tardi')
 const [last,resume]=useState(saved('last')==='maize'?'maize':'sunflower')
 const settings=useSettings(),still=useStill(),mascot=useMascot()
 const wipe=useRef<HTMLDivElement>(null),timer=useRef<number>(),motion=useRef<Animation>()
 const skip=useRef<()=>void>()
 const count=streak()
 const status=settings.demo?'Demo mode · simulated connection':ready?'Scope connected':'Scope is napping. The library is still open.'
 useEffect(()=>{if(message){const id=setTimeout(()=>notify(''),3800);return()=>clearTimeout(id)}},[message])
 useEffect(()=>()=>{clearTimeout(timer.current);motion.current?.cancel()},[])
 useEffect(()=>{document.documentElement.dataset.tsMascots=settings.mode},[settings.mode])
 function go(key:string){
   show(false)
   if(key===place)return
   if(!titles[key]&&!enabled(key)){notify('This tool is unavailable in the current microscope session.');return}
   if(settings.demo&&!titles[key]){notify('Switch off Demo mode to open microscope tools.');return}
   const commit=()=>{
     skip.current=undefined
     if(titles[key]){
       if(key==='maize'||key==='sunflower'){
         store('last',key);resume(key)
         store('study-days',[...new Set([day(),...historyDays()])].slice(0,365).join(','))
       }
       set(key)
       document.getElementById('ts-root')?.scrollTo(0,0)
     }else if(!openTool(key,leave))notify('Connection changed. Try again.')
   }
   clearTimeout(timer.current);motion.current?.cancel()
   const layer=wipe.current
   if(still||!layer?.animate){commit();return}
   ride(cast[key]||'blobby')
   layer.style.background='var(--'+(colors[key]||'night')+')'
   const easing='cubic-bezier(.77,0,.18,1)'
   motion.current=layer.animate([{transform:'translateY(116%)',easing},{transform:'translateY(0)',offset:.75,easing},{transform:'translateY(-116%)'}],{duration:600})
   skip.current=()=>{clearTimeout(timer.current);motion.current?.cancel();commit()}
   timer.current=window.setTimeout(commit,450)
 }
 function card(id:string,daily=false){
   return <button className={'slide '+(daily?'day':'')} onClick={()=>go(id)}>
     <span className="photo"><img src={asset('samples/'+id+'.webp')} alt="Illustrated stem section"/></span>
     <span className="peel" aria-hidden="true">↗</span>
     <span className="caption"><small className="mono">{daily?'( Slide of the day )':'( Biology ) + ( T.S. )'}</small>
       <strong>{id==='maize'?'Maize':'Sunflower'} stem</strong><span className="illustration">Illustration</span>
     </span>
   </button>
 }
 return <div className={still?'still':''} onKeyDown={e=>{
   if(e.key==='Escape'){if(skip.current)skip.current();else if(menu)show(false);else if(place!=='home')go('home');else leave()}
 }}>
 <header>
 <button className="logo" aria-label="ThinkScope home" onClick={()=>go('home')}>THINKSC<span/>PE</button>
 <nav className="mono" aria-label="Main">{routes.map((key,i)=><button key={key} aria-current={place===key?'page':undefined} onClick={()=>go(key)}>( {names[i]} )</button>)}</nav>
 <div className="options"><button className={'badge '+(ready||settings.demo?'awake':'')} aria-label={status} title={status} onClick={()=>show(!menu)}>
 {settings.mode==='off'?'Status':<Mascot name="scopey" size={48} rest={false} expression={settings.demo?'happy':ready?'idle':'sleepy'}/>}{!ready&&!settings.demo&&settings.mode!=='off'&&<b>zzz</b>}
 </button><button className="mono" aria-expanded={menu} onClick={()=>show(!menu)}>+ ( Menu )</button></div>
 {menu&&<section className="popover"><p>{status}</p>
 <button onClick={leave}>Return to OpenFlexure ↗</button>
 <button onClick={()=>go('gallery')}>Saved microscope slides ↗</button>
 <button onClick={()=>go('settings')}>Microscope settings ↗</button>
 {(['demo','low','reduce'] as const).map((key,i)=><label key={key}>{['Demo mode','Low power','Reduce motion'][i]}<input type="checkbox" checked={settings[key]} onChange={()=>settings.toggle(key)}/></label>)}
 <label>Mascots<select value={settings.mode} onChange={e=>settings.setMode(e.target.value as Mode)}><option value="full">Full</option><option value="quiet">Quiet</option><option value="off">Off</option></select></label>
 </section>}
 </header>
 <main key={place} className="screen">
 <Headline title={titles[place]}/>
 {place==='home'?<>
 <section className="panel home">
 <EdgeTicker words="focus stain zoom label"/>
 <FrameScrubber/>
 <div className="intro"><div className="mono">( Biology ) + ( Class 11 )</div>
 <p>Find the ring of vascular bundles in a sunflower stem. How does it compare with maize?</p>
 <button className="pill" onClick={()=>go('library')}>Open library <span>↗</span></button></div>
 {card('sunflower',true)}</section>
 <section className="below"><div className="mono">( On the bench ) + ( Plant anatomy )</div>
 <div className="shelf">{card('sunflower')}{card('maize')}<button className="dish" onClick={()=>go('study')}><Mascot name="vox" size={108} rest={false}/><strong>{count?count+'-day streak':'Start a streak'}</strong><small>On this browser</small></button>
 <button className="continue" onClick={()=>go(last)}><span className="mono">( {saved('last')?'Continue':'Explore'} ) ↗</span><strong>{last==='maize'?'Maize':'Sunflower'} stem</strong></button></div></section></>:
 <section className={'panel preview '+(colors[place]||'night')}>
 <EdgeTicker words={place==='study'?'study label observe':'slides stain focus'}/>
 <aside><Mascot name={cast[place]||'blobby'} expression={mascot.reaction}/></aside>
 {place==='library'?<><div className="examples">{card('sunflower')}{card('maize')}</div><button className="pill" onClick={()=>go('gallery')}>Saved microscope slides ↗</button></>:
 place==='study'?<><div className="mono">( Plant anatomy )</div><h2>Spot the pattern.</h2><p>Which stem has vascular bundles scattered through its ground tissue?</p>
 <div className="choices"><button onClick={()=>{mascot.react('sad');notify('Look for a ring in sunflower. Try the other stem.')}}>Sunflower</button><button onClick={()=>{mascot.react('cheer');notify('Correct. Maize has scattered vascular bundles.')}}>Maize</button></div>
 <button className="pill" onClick={()=>go('maize')}>Study maize</button></>:
 <><img className="sample" src={asset('samples/'+place+'.webp')} alt={place+' stem in transverse section'}/><p>{place==='maize'?'Maize':'Sunflower'} stem, T.S. · Illustration</p><button className="pill" onClick={()=>go('library')}>Back to library</button></>}
 </section>}
 </main>
 {message&&<div role="status" className="notice">{message}</div>}
 <div className="assistant"><button className="ask" onClick={()=>go('ask-ai')} aria-label="Ask AI" title="Ask AI"><Mascot name="tardi" expression="thinking" size={54} rest={false}/>{settings.mode==='off'?'Ask AI':<small>?</small>}</button></div>
 <div ref={wipe} className="wipe" aria-hidden="true" onPointerDown={()=>skip.current?.()}><Mascot name={rider} size={85} rest={false}/></div>
 </div>
}
