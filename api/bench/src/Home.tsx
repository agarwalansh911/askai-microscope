import {useEffect,useRef,useState} from 'react'
import {Headline} from './components/Headline'
import {FieldHome,FieldMark} from './components/FieldHome'
import {Mascot,type Name} from './components/Mascot'
import {useSettings} from './stores/settings'
import {offlineNotice} from './lib/connection'
import {navigate,paths,watchHeader} from './lib/navigation'
import {enabled,openTool} from './lib/scope'
import {useStill} from './lib/motion'
import {database,type Slide} from './lib/db'

import {Library} from './features/Library'
import {Viewer} from './features/Viewer'
import {Live,Gate} from './features/Live'

import {Study} from './features/Study'
import {Scan} from './features/Scan'

import {Report} from './components/Report'
import {Settings} from './features/Settings'
const routes=['home','library','study','gate','report']
const labels=['Home','Library','Study','Scope','Create']
const titles:Record<string,string>={report:'Lab report',home:'THINK SCOPE',library:'Slide library',study:'Study tools',gate:'Microscope access',live:'Live control',viewer:'Slide viewer',scan:'Slide scan',preferences:'Settings'}
const colors:Record<string,string>={live:'night',viewer:'night'}
const cast:Record<string,Name>={library:'pip',study:'eugi',gate:'scopey',report:'vox',scan:'eugi',preferences:'cellie'}
function saved(key:string){try{return localStorage.getItem('ts.'+key)}catch{return null}}
function store(key:string,v:string){try{localStorage.setItem('ts.'+key,v)}catch{/* session only */}}
function day(n=0){const d=new Date();d.setDate(d.getDate()-n);return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')}
function days(){return (saved('study-days')||'').split(',').filter(Boolean)}
function streak(){
 const list=days(),offset=list.includes(day())?0:1
 let n=0
 while(n<list.length&&list.includes(day(n+offset)))n++
 return n
}
export function Home({leave,ready,start}:{leave:()=>void;ready:boolean|undefined;start:string}){
 const [place,set]=useState(start==='scan'||start.startsWith('teacher:')?'gate':start),[menu,show]=useState(false),[message,notify]=useState('')
 const [slides,list]=useState<Slide[]>([]),[id,choose]=useState(saved('last-photo')||'')
 const [rider,ride]=useState<Name>('pip'),[destination,target]=useState(start==='scan'?'scan':start.startsWith('teacher:')?start:'live')
 const [hi,language]=useState(saved('language')==='hi')
 const settings=useSettings(),still=useStill()
 const wipe=useRef<HTMLDivElement>(null),timer=useRef<number>(),motion=useRef<Animation>(),skip=useRef<()=>void>()
 const bar=useRef<HTMLElement>(null)
 useEffect(()=>{
   const host=document.getElementById('ts-root')
   if(host&&bar.current)return watchHeader(host,bar.current,()=>show(false))
 },[place])
 useEffect(()=>{
   if(!menu)return
   const dismiss=(event:Event)=>{if(!event.composedPath().includes(bar.current!))show(false)}
   window.addEventListener('pointerdown',dismiss,true)
   window.addEventListener('focusin',dismiss,true)
   return()=>{window.removeEventListener('pointerdown',dismiss,true);window.removeEventListener('focusin',dismiss,true)}
 },[menu])
 const selected=slides.find(s=>s.id===id)
 const home=place==='home'
 const quick=document.getElementById('app')?.dataset?.quick==='true'
 const fallback=document.getElementById('app')?.dataset?.offline==='true'
 useEffect(()=>{
   if(ready===undefined||settings.demo)return
   const text=offlineNotice(ready)
   if(text)notify(text)
   if(ready)notify(old=>old.startsWith('Microscope offline.')?'':old)
 },[ready,settings.demo])
 useEffect(()=>{
   if(!settings.demo&&ready===false&&['live','scan'].includes(place))go('gate')
 },[ready,place,settings.demo])
 const status=settings.demo?'Demo · simulation only':ready?'Scope connected':ready===false?'Microscope offline. Saved slides are available.':'Checking microscope connection'
 const put=(s:Slide)=>list(old=>[s,...old.filter(i=>i.id!==s.id)].sort((a,b)=>b.created-a.created))
 useEffect(()=>{
   let active=true
   void database().all().then(items=>{if(active){
     list(items.sort((a,b)=>b.created-a.created))
     if(start==='viewer'&&!items.some(s=>s.id===id)&&location.pathname==='/viewer'){navigate('library',true);set('library')}
   }}).catch(()=>{if(active)notify('Local storage unavailable. Allow site storage to save slides.')})

   return()=>{active=false;clearTimeout(timer.current);motion.current?.cancel()}
 },[])
 useEffect(()=>{if(message){const n=setTimeout(()=>notify(''),4600);return()=>clearTimeout(n)}},[message])
 useEffect(()=>{
   const host=document.getElementById('ts-root')
   if(host?.dataset)host.dataset.field='true'
 },[home])
 useEffect(()=>{document.documentElement.dataset.tsStill=String(still)},[still])
 useEffect(()=>{document.documentElement.dataset.tsMascots=settings.mode},[settings.mode])
 function go(key:string){
   show(false)
   clearTimeout(timer.current);motion.current?.cancel();skip.current=undefined
   if(key==='gate')target('live')
   if(key===place){navigate(key);document.getElementById("ts-root")?.scrollTo(0,0);return}
   if(quick&&(key==='report'||(!titles[key]&&!settings.demo))){
     if(!titles[key]&&!ready){notify('Connect the microscope to open this tool.');return}
     location.assign(paths[key]);return
   }
   if(fallback&&!titles[key]){notify('Reconnect the microscope to open this tool.');return}
   if(!titles[key]&&!enabled(key)){notify('This tool is unavailable in the current microscope session.');return}
   if(settings.demo&&!titles[key]){notify('Switch off Demo mode to open microscope tools.');return}
   const commit=()=>{
     skip.current=undefined
     if(titles[key]){navigate(key,place==='scan'&&key==='gate');set(key);document.getElementById('ts-root')?.scrollTo(0,0)}
     else if(!openTool(key,()=>{navigate(key);leave()}))notify('Connection changed. Try again.')
   }
   const layer=wipe.current
   if(still||!layer?.animate||['live','scan'].includes(place)){commit();return}
   ride(cast[key]||'blobby')
   layer.style.background='var(--'+(colors[key]||'cream')+')'
   const easing='cubic-bezier(.77,0,.18,1)'
   motion.current=layer.animate([{transform:'translateY(116%)',easing},{transform:'translateY(0)',offset:.75,easing},{transform:'translateY(-116%)'}],{duration:600})
   skip.current=()=>{clearTimeout(timer.current);motion.current?.cancel();commit()}
   timer.current=window.setTimeout(commit,450)
 }
 function open(s:Slide){
   choose(s.id);store('last-photo',s.id);store('study-days',[...new Set([day(),...days()])].slice(0,365).join(','));go('viewer')
 }
 function requestNative(){
   if(settings.demo){notify('Turn off demo mode first.');return}
   if(quick&&ready){location.assign(paths.view);return}
   go('gate');if(!quick)target('teacher:view')
 }
 useEffect(()=>{
   if(place==='live'&&!settings.demo){
     const lock=()=>{if(document.hidden)go('gate')}
     lock()
     return
   }
 },[place,settings.demo])
 const quietHome=home||place==='live'||place==='report'
 return <div className={'field-page '+(home?'':'inner ')+(still?'still':'')} data-route={place} onKeyDown={e=>{
   if(place==='report'&&e.target!==e.currentTarget&&!bar.current?.contains(e.target as Node))return
   if(e.key==='Escape'){if(skip.current)skip.current();else if(menu)show(false);else if(place==='viewer')go('library');else go('home')}
 }}>
 <header ref={bar}>
 <button className="logo" aria-label="ThinkScope home" onClick={()=>go('home')}><FieldMark/>ThinkScope</button>
 <nav className="mono" aria-label="Main">{routes.map((key,i)=><a href={paths[key]} key={key} aria-current={place===key||key==='gate'&&['live','scan'].includes(place)?'page':undefined} onClick={e=>{
   if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return
   e.preventDefault();go(key)
 }}>{hi?['होम','संग्रह','अध्ययन','स्कोप','रिपोर्ट'][i]:labels[i]}</a>)}</nav>
 <div className="options"><button className="mono connection" aria-expanded={menu} aria-label={status} title={status} onClick={()=>show(!menu)}>
 <i className={settings.demo||ready?'online':''}/>{settings.demo?'Demo':ready?'Online':ready===false?'Offline':'Checking…'}</button>
 <button className="mono menu-trigger" aria-label={hi?'मेन्यू':'Menu'} aria-expanded={menu} onClick={()=>show(!menu)}><svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d={menu?'M5 5l14 14M5 19 19 5':'M4 8h16M4 15h16'}/></svg></button></div>
 {menu&&<section id="quick-menu" className="popover quick-menu" aria-label="Quick access">
 <p><i className={settings.demo||ready?'online':''}/>{settings.demo?'Simulated scope':ready?'Scope connected':ready===false?'Scope offline':'Checking…'}</p>
 <button onClick={()=>go('library')}>{hi?'विद्यार्थी':'Students'}<span>↗</span></button>
 {ready===false&&!settings.demo&&<button onClick={()=>window.dispatchEvent(new Event('ts-recheck'))}>Check connection<span>↻</span></button>}
 <button onClick={requestNative}>{hi?'शिक्षक':'Teachers'}<span>↗</span></button>
 <button onClick={()=>go('preferences')}>{hi?'सेटिंग्स':'Settings'}<span>↗</span></button>
 </section>}
 </header>
 <main key={place} className={'screen '+(place==='live'||place==='viewer'?'immersive':'')}>
 {place==='report'&&<Report/>}
 {!home&&place!=='report'&&<Headline title={place==='viewer'?'Slide viewer':titles[place]}/>}
 {home&&<>
 <FieldHome still={still} library={()=>go('library')} hi={hi}/>
 <section className="field-features">
 <h2>{hi?'स्लाइड से':'From a slide'} <em>{hi?'अध्ययन तक':'to a study.'}</em></h2>
 <div>{(hi?[
 ['लाइव स्कोप','शिक्षक फ़ोकस बदल सकते हैं और स्लाइड की तस्वीर ले सकते हैं।','gate'],
 ['स्लाइड संग्रह','सहेजी गई छवियों को बड़ा करें और उन पर नोट लिखें।','library'],
 ['लैब रिपोर्ट','अपने अवलोकन और निष्कर्ष PDF में सहेजें।','report']
 ]:[
 ['Live scope','Teachers can move the stage, adjust focus and capture a field of view.','gate'],
 ['Slide library','Revisit saved images offline, mark structures and measure calibrated slides.','library'],
 ['Lab report','Record your observations and conclusions, then export them as a PDF.','report']
 ]).map(([title,description,key])=><button key={key} onClick={()=>go(key)}><strong>{title} ↗</strong><span>{description}</span></button>)}</div>
 <button onClick={()=>go('study')}>{streak()?streak()+'-day streak · ':''}{hi?'अध्ययन करें':'Study tools'} →</button>
 {selected&&<button onClick={()=>open(selected)}>Continue · {selected.name} →</button>}
 </section></>}
 {place==='library'&&<Library slides={slides} select={open} add={put} native={()=>go('gallery')} demo={settings.demo||ready===false||fallback}/>}
 {place==='viewer'&&selected&&<Viewer key={selected.id} slide={selected} slides={slides} update={put} back={()=>go('library')}/>}
 {place==='gate'&&<Gate key={destination+String(ready)} ready={ready} fallback={fallback} demo={settings.demo} back={()=>go('library')} onPass={()=>{if(destination.startsWith('teacher:')&&!settings.demo){
   const tool=destination.slice(8)
   if(!openTool(tool,leave))notify('Teacher tools are unavailable.')
 }else go(destination==='scan'?'scan':'live')}}/>}
 {place==='live'&&<Live scan={()=>go('scan')} key={String(settings.demo)} demo={settings.demo} photo={selected?.id||slides[0]?.id} add={put} lock={reason=>{if(!reason.startsWith('Scope disconnected'))notify(reason);go('gate')}}/>}
 {place==='scan'&&<Scan demo={settings.demo} lock={()=>go('gate')} library={()=>go('library')}/>}
 {place==='preferences'&&<Settings hi={hi} language={v=>{store('language',v?'hi':'en');language(v)}}/>}
 {place==='study'&&<Study slides={slides} library={()=>go('library')} open={open} record={()=>store('study-days',[...new Set([day(),...days()])].slice(0,365).join(','))}/>}
 </main>
 {message&&<div role="status" className="notice">{message}</div>}
 {!quietHome&&!fallback&&<div className="assistant"><button className="ask" onClick={()=>go('ask-ai')} aria-label="Ask AI" title="Ask AI"><Mascot name="tardi" expression="thinking" size={54} rest={false}/>{settings.mode==='off'?'Ask AI':<small>?</small>}</button></div>}
 <div ref={wipe} className="wipe" aria-hidden="true" onPointerDown={()=>skip.current?.()}>{!home&&<Mascot name={rider} size={85} rest={false}/>}</div>
 </div>
}
