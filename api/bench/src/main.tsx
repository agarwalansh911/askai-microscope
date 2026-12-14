import {paths,navigate,readPage,watchHeader} from './lib/navigation'
import {watchScope} from './lib/connection'
import {installMenus} from './lib/menus'
import {installCursor} from './lib/cursor'
import {createRoot} from 'react-dom/client'
import {Home} from './Home'
import {asset} from './lib/media'
import {enabled} from './lib/scope'

const find=(id:string)=>document.getElementById(id)
import {decorate,toolRail} from './components/ToolHeader'
function init(){
 const host=document.createElement('div')
 host.id='ts-root';host.hidden=true;host.tabIndex=-1
 const shadow=host.attachShadow({mode:'open'})
 const mount=document.createElement('div')
 const style=document.createElement('link')
 style.rel='stylesheet';style.href=asset('bench.css')
 const theme=document.createElement('link')
 theme.rel='stylesheet';theme.href=asset('theme.css')
 document.head.append(theme)
 const root=createRoot(mount)
 let rail:HTMLElement|null=null,first=true,styled=false,lastReady:boolean|undefined,original:HTMLElement|null=null
 let start='home',visit=0,pending='',stopWatching:(()=>void)|undefined
 function leave(){
   host.hidden=true
   if(original)original.inert=false
   original=null
   root.render(null)
   find('ts-home')?.focus({preventScroll:true})
 }
 function render(){
   root.render(<Home key={visit} start={start} leave={leave} ready={lastReady}/>)
 }
 function open(page:string){
   if(!styled)return
   find('startup')?.remove()
   start=page;visit++
   const app=find('app-content')
   if(!app)return
   if(!host.isConnected)app.append(host)
   host.hidden=false
   original=find('container-left')
   if(original)original.inert=true
   host.scrollTo(0,0)
   host.focus({preventScroll:true})
   render()
 }
 function resume(){
   if(!pending)return
   const link=enabled(pending)
   if(!link)return
   pending=''
   leave()
   link.click()
 }
 const canRestore=()=>find('app')?.dataset?.quick==='true'||['','#/','#'].includes(location.hash)
 function restore(){
   const page=readPage()
   pending=''
   navigate(page,true)
   if(['home','library','study','gate','preferences','viewer','scan','report'].includes(page))open(page)
   else if(find('app')?.dataset?.offline==='true'){
     navigate('gate',true);open('gate')
   }else if(['view','control','slide-scan','settings','logging','power'].includes(page)){
     open('teacher:'+page)
   }else{
     pending=page
     if(!host.hidden)leave()
     resume()
     if(pending)window.setTimeout(()=>{
       if(pending===page){pending='';navigate('home',true);open('home')}
     },8000)
   }
 }
 window.addEventListener('popstate',()=>{if(styled&&canRestore())restore()})
 const state=new MutationObserver(resume)
 function updateStatus(connected:boolean){
   if(lastReady===connected)return
   lastReady=connected
   if(!host.hidden)render()
   else if(!connected&&!first&&['control','view','slide-scan'].includes(readPage())){
     navigate('gate',true);open('gate')
   }
 }
 function attach(){
   const current=find('switcher-left')
   if(!current){if(!host.hidden)leave();return}
   if(rail!==current||!find('ts-home')){
     if(rail!==current&&!host.hidden)leave()
     rail=current
     const button=document.createElement('button')
     button.type='button';button.id='ts-home';button.textContent='Home';button.onclick=()=>{pending='';navigate('home');open('home')}
     rail.prepend(button)
     toolRail(rail,()=>{
       if(!host.hidden)return
       pending='';navigate('report');open('report')
     })
     stopWatching?.()
     const panel=find('container-left'),bar=find('switcher-left-container')
     if(panel&&bar)stopWatching=watchHeader(panel,bar,()=>find('ts-tools-toggle')?.getAttribute('aria-expanded')==='true'&&find('ts-tools-toggle')?.click())
     rail.addEventListener('click',e=>{
       const tab=(e.target as Element).closest('a[id$="-tab-icon"]')
       if(!tab)return
       const key=tab.id.slice(0,-9)
       if(!Object.hasOwn(paths,key)||!enabled(key))return
       e.preventDefault();pending='';navigate(key)
     },true)
     state.disconnect()
     state.observe(rail,{subtree:true,childList:true,attributes:true,attributeFilter:['class','aria-disabled','hidden']})
   }
   const app=find('app-content')
   if(app&&!host.isConnected)app.append(host)
   if(first&&styled&&app){
     first=false
     if(canRestore())restore()
   }
   resume()
   decorate()
 }
 for(const type of ['keydown','keyup','keypress'])host.addEventListener(type,e=>e.stopPropagation())
 style.onload=()=>{styled=true;attach();installCursor(host);installMenus(host);watchScope(updateStatus)}
 let retry=true
 style.onerror=()=>{
   if(retry){retry=false;setTimeout(()=>{style.href=asset('bench.css')+'?retry=1'},500);return}
   const button=find('ts-home');if(button instanceof HTMLButtonElement){button.disabled=true;button.title='Reload to retry loading Home'}}
 shadow.append(style,mount)
 new MutationObserver(attach).observe(find('app')||document.body,{childList:true,subtree:true})
 attach()
}
if(!find('ts-root')&&!new URLSearchParams(location.search).has('classic'))init()
