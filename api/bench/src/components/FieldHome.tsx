import {useEffect,useRef} from 'react'
import {asset} from '../lib/media'
export function FieldMark(){
 return <svg viewBox="0 0 42 42" width="36" height="36" aria-hidden="true">
 <g fill="#416522">
 <path d="M19.8 7C19.8 1 10 1 9 8Q2 9 3.6 17Q-1 23 4.5 28Q4 34 10 35C12 42 19.8 40 19.8 35Z"/>
 <path d="M22.2 7C22.2 1 32 1 33 8Q40 9 38.4 17Q43 23 37.5 28Q38 34 32 35C30 42 22.2 40 22.2 35Z"/>
 </g>
 <g stroke="#fff9ec" strokeWidth="2.3" strokeLinecap="round" fill="none">
 <path d="M9 8q0 5 5 5M4 18q7-2 7 4M19 19q-3 0-3 5t-5 5M12 38q0-5 4-5M33 8q0 5-5 5M22 17q5 0 5 4"/>
 <circle cx="30.5" cy="25" r="6.2"/><path d="m35 30 4.6 5"/>
 </g>
 <circle cx="30.5" cy="25" r="3.25" fill="#ffcb50"/>
 </svg>
}
function ease(p:number,start:number,end:number){
 const t=Math.min(1,Math.max(0,(p-start)/(end-start)))
 return t*t*(3-2*t)
}
export function FieldHome({library,hi,still}:{library:()=>void;hi:boolean;still:boolean}){
 const field=useRef<HTMLElement>(null),painting=useRef<HTMLImageElement>(null)
 const distance=()=>Math.max(1,(field.current?.parentElement?.offsetHeight||0)-(field.current?.offsetHeight||0))
 function skip(){
   document.getElementById('ts-root')?.scrollTo({top:distance()*.72,behavior:still?'auto':'smooth'})
 }
 useEffect(()=>{
   const host=document.getElementById('ts-root'),scene=field.current,img=painting.current
   if(!host||!scene||!img)return
   let frame=0,dx=0,dy=0,run=1
   function draw(){
     frame=0
     const p=(host!.scrollTop||0)/run
     const step=(a:number,b:number)=>still?Number(p>=(a+b)/2):ease(p,a,b)
     const zoom=step(0,.32),lens=step(.19,.32),glass=step(.51,.65)
     const details=step(.66,.79)
     const css=scene!.style
     const intro=still?1-lens:1-step(0,.16)
     css.setProperty("--intro",String(intro))
     css.setProperty("--intro-visible",intro?"visible":"hidden")
     css.setProperty('--paint',String(1-lens))
     css.setProperty('--lens',String(lens))
     css.setProperty('--glass',String(glass))

     css.setProperty('--enter',(-110*(1-glass))+'vw')
     css.setProperty('--macro',String(still?1:1+.19*(1-glass)))
     css.setProperty('--details',String(details))
     img!.style.transform=still?'none':'translate('+dx*zoom+'px,'+dy*zoom+'px) scale('+Math.pow(scene!.clientWidth<760?4:10,zoom)+')'

   }
   function measure(){
     const art=img!.parentElement!,size=Math.min(img!.offsetWidth,img!.offsetHeight)
     // Centre the zoom on the stage aperture in the painted square.
     const x=img!.offsetWidth/2-.09*size,y=img!.offsetHeight-.715*size
     img!.style.transformOrigin=x+'px '+y+'px'
     dx=scene!.clientWidth/2-art.offsetLeft-art.parentElement!.offsetLeft-img!.offsetLeft-x
     dy=scene!.clientHeight*.45-art.offsetTop-art.parentElement!.offsetTop-img!.offsetTop-y
     run=distance()
     draw()
   }
   const update=()=>{if(!frame)frame=requestAnimationFrame(draw)}
   const observer=typeof ResizeObserver==='function'?new ResizeObserver(measure):null
   observer?.observe(scene);observer?.observe(img)
   host.addEventListener('scroll',update,{passive:true})
   window.addEventListener('resize',measure)
   measure()
   return()=>{observer?.disconnect();cancelAnimationFrame(frame);host.removeEventListener('scroll',update);window.removeEventListener('resize',measure)}
 },[still])
 return <div className="journey"><section ref={field} className="field" aria-labelledby="field-heading">
 <img className="meadow" draggable={false} alt="" decoding="async" src={asset("field/"+(matchMedia("(max-width: 760px)").matches?"small":"")+"meadow.webp")}/>
 <h1 id="field-heading" lang={hi?'hi':'en'}>{hi?'एक बूँद में':'See the world'} <em>{hi?'दुनिया देखें।':'in a single drop.'}</em></h1>
 <div className="field-stage">
 <div className="field-start">
 <p>{hi?'अपनी गति से असली स्लाइडों का अध्ययन करें।':'Explore real slides, one cell at a time.'}</p>
 <button className="field-open" onClick={library}>{hi?'संग्रह खोलें':'Open library'}<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12h17m-7-7 7 7-7 7"/></svg></button>
 </div>
 <div className="field-art"><img ref={painting} draggable={false} className="scope-painting" decoding="async" src={asset("field/"+(matchMedia("(max-width: 760px)").matches?"small":"")+"microscope.webp")} alt="OpenFlexure microscope in a wildflower meadow"/></div>
 <div className="field-detail">
 <span>OpenFlexure</span>
 <button onClick={skip}>{hi?'लेंस देखें':'Explore optics'} ↓</button>
 </div></div>
 <div className="optics">
 <div className="lens-copy">
 <strong>40× <em>{hi?'ऑब्जेक्टिव':'objective'}</em></strong>
 <p>{hi?'लेंस स्लाइड के नीचे है। कैमरे का सेंसर आवर्धित छवि को स्क्रीन पर दिखाता है।':'The objective sits below the slide. The camera sensor captures the magnified image for your screen.'}</p>
 </div>
 <div className="stage-window">
 <div className="macro">
 <img className="stage-photo" decoding="async" src={asset("field/"+(matchMedia("(max-width: 760px)").matches?"small":"")+"objective.webp")} alt="OpenFlexure stage with its upward-facing objective and two magenta slide clips"/>
 <div className="carriage">
 <svg viewBox="0 0 1448 1086" aria-hidden="true">
 <defs><linearGradient id="pane" x2="1" y2=".3"><stop stopColor="#e6f1ec" stopOpacity=".18"/><stop offset=".53" stopColor="#d6f0eb" stopOpacity=".08"/><stop offset="1" stopColor="#efffff" stopOpacity=".2"/></linearGradient></defs>
 <path d="M218 455L1175 429 1200 744 198 769Z" fill="url(#pane)" stroke="#fff8e5" strokeOpacity=".78" strokeWidth="3"/>
 <path d="M198 772L1202 746 1177 429" stroke="#392b21" strokeOpacity=".35" strokeWidth="3" fill="none"/>
 <path d="M527 449l-131 314 36-1 134-314zm480-14-136 312 80-2 135-312z" fill="#fff" opacity=".105"/>
 <path d="M232 457l425-12m299 301 219-5" stroke="white" strokeWidth="4" strokeLinecap="round" opacity=".68"/>
 </svg>
 </div>
 <img className="stage-photo clips" decoding="async" src={asset("field/"+(matchMedia("(max-width: 760px)").matches?"small":"")+"objective.webp")} alt=""/>
 </div>
 </div>
 <div className="stage-note"><em>{hi?'मोटर चालित स्टेज':'Motorised stage'}</em><p>{hi?'दो मोटर स्लाइड को दाएँ-बाएँ और आगे-पीछे ले जाती हैं।':'Two motors move the slide along the X and Y axes so you can explore neighbouring cells.'}</p></div>
 </div>
 </section></div>
}
