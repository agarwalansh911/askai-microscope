import {useLayoutEffect,useState} from 'react'
import {enabled} from '../lib/scope'

// Keep the original editor in the document so Ask AI, Measure and PDF export
// all address the same fields. Only Create provides a visible slot for it.
export function Report(){
 const [ready,setReady]=useState(false)
 useLayoutEffect(()=>{
  const host=document.getElementById('ts-root')
  if(!host)return
  function mount(){
   let editor=document.getElementById('report-tab-content')
   const link=enabled('report')
   if(!editor&&link){
    link.click()
    editor=document.getElementById('report-tab-content')
   }
   if(!editor)return false
   editor.slot='ai-report'
   if(editor.parentElement!==host)host!.append(editor)
   editor.style.display='block'
   setReady(true)
   return true
  }
  if(mount())return
  const rail=document.getElementById('switcher-left')
  if(!rail)return
  const observer=new MutationObserver(()=>{if(mount())observer.disconnect()})
  observer.observe(rail,{childList:true,subtree:true})
  return()=>observer.disconnect()
 },[])
 return <div className="report-page">
  <slot name="ai-report"/>
  {!ready&&<section className="panel"><h2>Lab report</h2><p role="status">Open the connected ThinkScope site to use the AI report editor.</p></section>}
 </div>
}
