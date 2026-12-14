// One frame clock for native and shadow DOM. The centre follows the actual hit
// point, while the halo eases into position independently of event frequency.
export function installCursor(host:HTMLElement){
 const media=matchMedia('(any-pointer:fine) and (forced-colors:none) and (prefers-reduced-motion:no-preference)')
 const cursor=document.createElement('div')
 cursor.id='ts-cursor'
 cursor.setAttribute('aria-hidden','true')
 document.body.append(cursor)
 let x=0,y=0,tx=0,ty=0,frame=0,last=0,visible=false
 function hide(){
   if(!visible)return
   visible=false
   document.documentElement.removeAttribute('data-follow')
   host.removeAttribute('data-follow')
   cancelAnimationFrame(frame);frame=0;last=0
 }
 function render(now:number){
   frame=0
   const dt=last?Math.max(1,Math.min(64,now-last)):16
   last=now
   const ease=1-Math.exp(-dt/88)
   x+=(tx-x)*ease;y+=(ty-y)*ease
   if(Math.hypot(tx-x,ty-y)>.2)frame=requestAnimationFrame(render)
   else{x=tx;y=ty;last=0}
   cursor.style.transform='translate3d('+x+'px,'+y+'px,0)'
   cursor.style.setProperty('--dx',(tx-x)+'px')
   cursor.style.setProperty('--dy',(ty-y)+'px')
 }
 function follow(e:PointerEvent){
   if(e.pointerType!=='mouse'||!media.matches||document.documentElement.dataset.tsStill==='true'||!host.isConnected||!cursor.offsetWidth)return hide()
   let over=false,dark=false
   for(const node of e.composedPath()){
     if(!(node instanceof Element))continue
     if(node.matches('canvas,iframe,textarea,input:not([type=checkbox],[type=radio],[type=file],[type=button],[type=submit]),[contenteditable=true],.view-stage,.puck,.focus,.specimen,.pai-sketch-stage,.pai-osd-stage,.stream-display,.pai-view,.pai-stream,[draggable=true],:disabled,dialog'))return hide()
     if(node.matches('.night,.scan-panes,.pai-stream-container'))dark=true
     if(node.matches('button,a[href],summary,label,input,select,[role=button],[role=tab],[role=option],.pai-cardItem,.pai-osd-item,.uk-button'))over=true
   }
   const contrast=dark?'dark':'light'
   if(cursor.dataset.surface!==contrast)cursor.dataset.surface=contrast
   tx=e.clientX;ty=e.clientY
   if(!visible){
     visible=true;x=tx;y=ty
     document.documentElement.setAttribute('data-follow','')
     host.setAttribute('data-follow','')
   }
   const mode=over?(e.buttons?'pressed':'over'):'idle'
   if(cursor.dataset.mode!==mode)cursor.dataset.mode=mode
   if(!frame)frame=requestAnimationFrame(render)
 }
 for(const name of ['pointermove','pointerdown','pointerup','pointerover'] as const)window.addEventListener(name,follow,true)
 document.addEventListener('pointerout',e=>{if(!e.relatedTarget)hide()},true)
 document.addEventListener('visibilitychange',hide)
 window.addEventListener('blur',hide)
 media.addEventListener?.('change',hide)
 new MutationObserver(()=>{if(document.documentElement.dataset.tsStill==='true')hide()}).observe(document.documentElement,{attributes:true,attributeFilter:['data-ts-still']})
}
