import {lazy,Suspense,useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {HashRouter,Routes,Route,Link,useLocation} from 'react-router-dom'
import {BlockWipe} from '../components/BlockWipe'
import {Mascot,useMascot} from '../components/Mascot'
import {useLink} from '../stores/link'
import {useSettings} from '../stores/settings'
import {useStill} from '../lib/motion'
import {nativeTab,embedded,listenNative} from '../lib/scope'
import '../styles/tokens.css'
import '../styles/base.css'
import '../styles/motion.css'
const Home=lazy(()=>import('../features/home/Home'))
const Preview=lazy(()=>import('./Preview'))
const Settings=lazy(()=>import('../features/settings/Settings'))
const links=[['Home','/'],['Library','/library'],['Study','/study'],['Scope','/scope'],['Create','/report']]
function App(){
 const location=useLocation(),{demo,mode}=useSettings(),{connect,status}=useLink()
 const [notice,notify]=useState('')
 useEffect(()=>listenNative(notify),[])
 useEffect(()=>{if(notice){const t=setTimeout(()=>notify(''),3800);return()=>clearTimeout(t)}},[notice])
 const [menu,show]=useState(false),[chat,talk]=useState(false)
 const [answer,say]=useState('Ask about xylem, phloem or the microscope.')
 const mascot=useMascot(),still=useStill()
 const online=status==='connected'
 const message=online?(demo?'Demo mode · simulated microscope':'Scope connected'):'Scope is napping. The library is still open.'
 useEffect(()=>{void connect(demo)},[demo,connect])
 useEffect(()=>{show(false);talk(false)},[location.key])
 return <div className={still?'still':''} onKeyDown={e=>{if(e.key==='Escape'){show(false);talk(false)}}}>
 {notice&&<div role="status" className="notice">{notice}</div>}<header>
 <Link to="/" className="logo" aria-label="ThinkScope home">THINKSC<span/>PE</Link>
 <nav aria-label="Main" className="mono">{links.map(([label,to])=><Link key={to} to={to} aria-current={location.pathname===to?'page':undefined}>( {label} )</Link>)}</nav>
 <div className="options">
 <button className={'badge '+(online?'awake':'')} aria-label={message} title={message} onClick={()=>show(!menu)}>
 {mode==='off'?'( '+status+' )':<Mascot name="scopey" rest={false} expression={online?'idle':'sleepy'} size={42}/>}{!online&&mode!=='off'&&<b>zzz</b>}</button>
 <button className="mono" aria-expanded={menu} onClick={()=>show(!menu)}>+ ( Menu )</button></div>
 {menu&&<section className="popover"><p>{message}</p><Link to="/settings" onClick={()=>show(false)}>Settings ↗</Link>{embedded&&<button onClick={()=>nativeTab('bench')}>OpenFlexure tools ↗</button>}</section>}
 </header>
 <BlockWipe><Suspense fallback={<div className="loading">Opening slide…</div>}><Routes location={location}><Route path="/" element={<Home/>}/><Route path="/settings" element={<Settings/>}/><Route path="*" element={<Preview/>}/></Routes></Suspense></BlockWipe>
 <div className="assistant">{chat&&<section className="popover"><strong>Ask Tardi</strong><p role="status">{answer}</p>
 <form onSubmit={e=>{
 e.preventDefault();const form=e.currentTarget
 const text=String(new FormData(form).get('q')).trim().toLowerCase()
 if(!text)return
 mascot.react('thinking')
 say(text.includes('xylem')?'Xylem carries water and minerals. Look for large, thick-walled vessels.':text.includes('phloem')?'Phloem transports sugars. Look just outside the xylem in a sunflower stem.':text.includes('microscope')?'Drag the microscope to rotate it. Choose Explode to see the objective below the stage.':'This offline guide knows about xylem, phloem and the microscope.')
 form.reset()
 }}><input name="q" aria-label="Question" placeholder="Ask a question…" required/><button aria-label="Send question">↑</button></form>
 {embedded&&<button onClick={()=>nativeTab('ask-ai')}>Ask the Orin NX ↗</button>}</section>}
 <button className="ask" aria-label="Ask AI" aria-expanded={chat} onClick={()=>{talk(!chat);mascot.react('happy')}}><Mascot name="tardi" expression={mascot.reaction} size={52} rest={false}/>{mode==='off'?'Ask AI':<small>?</small>}</button></div>
 </div>
}
createRoot(document.getElementById('root')!).render(<HashRouter><App/></HashRouter>)
