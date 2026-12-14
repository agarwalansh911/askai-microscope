// Only allow known pages. Never restore an unlocked teacher session from history.
export const paths:Record<string,string>={
 home:'/', library:'/library', study:'/study', gate:'/scope', report:'/create',
 preferences:'/settings', viewer:'/viewer', scan:'/scan',
 gallery:'/gallery', 'ask-ai':'/ask-ai', 'ask-ai-qr':'/qr-share',
 'zap-sketch':'/sketch', measure:'/measure', stain:'/stain-lab', osd:'/zoom-lab',
 about:'/about', logging:'/logging', view:'/view', control:'/control',
 'slide-scan':'/slide-scan',settings:'/device-settings',power:'/power'
}
export function readPage(){
 const path=(location.pathname||'/').replace(/\/$/,'')||'/'
 return Object.keys(paths).find(key=>paths[key]===path)||'home'
}
export function navigate(key:string,replace=false){
 const path=paths[key==='live'?'gate':key]
 if(!path)return
 if(location.pathname!==path||location.hash||location.href?.endsWith('#')||location.search){
   history[replace?'replaceState':'pushState'](null,'',path)
 }
 const title=path.slice(1).replace(/-/g,' ').replace(/\b\w/g,c=>c.toUpperCase())
 document.title=title?title+' · ThinkScope':'ThinkScope'
}

// Ignore small wheel reversals and bounce at the top of touch scroll areas.
export function watchHeader(scroll:HTMLElement,bar:HTMLElement,onHide?:()=>void){
 let base=0,hidden=false
 function update(){
   const y=Math.max(0,scroll.scrollTop||0)
   if(y>8&&Math.abs(y-base)<10)return
   const next=y>48&&y>base
   base=y
   if(hidden===next)return
   hidden=next
   if(hidden){bar.setAttribute('data-away','');onHide?.()}
   else bar.removeAttribute('data-away')
 }
 scroll.addEventListener('scroll',update,{passive:true})
 return ()=>{scroll.removeEventListener('scroll',update);bar.removeAttribute('data-away')}
}
