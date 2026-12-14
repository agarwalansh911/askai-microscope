export interface Scope {
  probe(): Promise<boolean>
  preview(): Promise<string | null>
}
// No hardware requests until Phase 3 verifies the device API.
export const scope: Scope = {
  async probe() { return false },
  async preview() { return null }
}
export function destination(connected: boolean, teacher: boolean) {
  return connected && teacher ? '/live' : '/viewer'
}

export const embedded=typeof window!=='undefined' && window.parent!==window && !!window.parent && window.name==='thinkscope-pop'
export function nativeTab(tab:'bench'|'ask-ai'|'gallery'|'report'){
 if(embedded)window.parent.postMessage({type:'thinkscope',tab},window.location.origin)
}
export function listenNative(notify:(message:string)=>void){
 function onMessage(e:MessageEvent){
   if(!embedded || e.origin!==location.origin || e.source!==window.parent)return
   if(e.data?.type==='thinkscope-unavailable')notify('This tool is unavailable in the current microscope session.')
   if(e.data?.type==='thinkscope-hidden'||e.data?.type==='thinkscope-shown')
     window.dispatchEvent(new CustomEvent('bench-visibility',{detail:e.data.type==='thinkscope-shown'}))
 }
 window.addEventListener('message',onMessage)
 return ()=>window.removeEventListener('message',onMessage)
}
