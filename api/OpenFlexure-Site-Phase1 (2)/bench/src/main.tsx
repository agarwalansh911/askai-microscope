import {createRoot} from 'react-dom/client'
import {Home} from './Home'
import {asset} from './lib/media'
import {enabled} from './lib/scope'

const find=(id:string)=>document.getElementById(id)
const banners:Record<string,string>={
 view:'blobby/idle',control:'scopey/idle','slide-scan':'eugi/idle',gallery:'pip/idle',
 settings:'cellie/idle',logging:'vox/idle',about:'tardi/happy',power:'scopey/sleepy',
 'ask-ai':'tardi/thinking','ask-ai-qr':'pip/idle',report:'vox/idle',measure:'cellie/idle',
 stain:'eugi/idle',osd:'blobby/idle','zap-sketch':'tardi/cheer'
}
function decorate(){
 for(const [key,art] of Object.entries(banners)){
   const head=find(key+'-tab-content')?.querySelector('.pai-banner,.pai-head')
   if(!head||head.querySelector('.ts-friend'))continue
   const img=new Image()
   img.className='ts-friend';img.alt='';img.src=asset('characters/'+art+'.webp')
   img.onerror=()=>{img.hidden=true}
   head.prepend(img)
 }
}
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
 let rail:HTMLElement|null=null,first=true,styled=false,lastReady=false,original:HTMLElement|null=null
 function leave(){
   host.hidden=true
   if(original)original.inert=false
   original=null
   root.render(null)
   find('ts-home')?.focus({preventScroll:true})
 }
 function render(){
   lastReady=!!enabled('view')
   root.render(<Home leave={leave} ready={lastReady}/>)
 }
 function open(){
   if(!styled||!host.hidden||document.querySelector('dialog[open],.uk-modal.uk-open'))return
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
 const state=new MutationObserver(()=>{if(!host.hidden&&lastReady!==!!enabled('view'))render()})
 function attach(){
   const current=find('switcher-left')
   if(!current){if(!host.hidden)leave();return}
   if(rail!==current||!find('ts-home')){
     if(rail!==current&&!host.hidden)leave()
     rail=current
     const button=document.createElement('button')
     button.type='button';button.id='ts-home';button.textContent='( Home )';button.onclick=open
     rail.prepend(button)
     state.disconnect()
     state.observe(rail,{subtree:true,childList:true,attributes:true,attributeFilter:['class','aria-disabled','hidden']})
   }
   const app=find('app-content')
   if(app&&!host.isConnected)app.append(host)
   if(first&&styled&&app){
     first=false
     if(!location.search&&['','#/','#'].includes(location.hash))open()
   }
   decorate()
 }
 for(const type of ['keydown','keyup','keypress'])host.addEventListener(type,e=>e.stopPropagation())
 style.onload=()=>{styled=true;attach()}
 style.onerror=()=>{const button=find('ts-home');if(button instanceof HTMLButtonElement){button.disabled=true;button.title='Reload to retry loading Home'}}
 shadow.append(style,mount)
 new MutationObserver(attach).observe(find('app')||document.body,{childList:true,subtree:true})
 attach()
}
if(!find('ts-root')&&!new URLSearchParams(location.search).has('classic'))init()
