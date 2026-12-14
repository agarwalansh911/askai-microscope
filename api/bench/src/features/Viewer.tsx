import {useEffect,useRef,useState} from 'react'
import {database,type Slide,type Pin} from '../lib/db'
import {loadOSD,type ViewerAPI} from '../lib/osd'
import {Mascot,useMascot} from '../components/Mascot'
import {useStill} from '../lib/motion'
import {EdgeTicker} from '../components/EdgeTicker'
import {Metadata} from './Library'

export function distance(a:Pin,b:Pin){return Math.hypot(b.x-a.x,b.y-a.y)}
export function scaleInfo(pixelZoom:number,um?:number){
 const units=(um||1)/pixelZoom
 const base=10**Math.floor(Math.log10(110*units))
 const n=[5,2,1].find(x=>x*base<=110*units)||1
 return {width:n*base/units,label:Number((base*n).toPrecision(3))+(um?' µm':' px')}
}
type Tool='Pan'|'Measure'|'Pin'|'Note'|'Compare'|'Edit'
function Stage({slide,tool,onPoint,onZoom,points,line=false}:{slide:Slide;tool:Tool;onPoint?:(p:Pin)=>void;onZoom?:()=>void;points:Pin[];line?:boolean}){
 const container=useRef<HTMLDivElement>(null),viewer=useRef<ViewerAPI>(),state=useRef({tool,onPoint,onZoom,points})
 state.current={tool,onPoint,onZoom,points}
 const redraw=useRef<()=>void>(()=>{}),[error,fail]=useState(''),[scale,bar]=useState<{width:number;label:string}>(),[dots,plot]=useState<Pin[]>([])
 const still=useStill()
 useEffect(()=>{
  let active=true
  const urls:string[]=[]
  function url(b:Blob){const u=URL.createObjectURL(b);urls.push(u);return u}
  async function open(){
   const [media,OSD]=await Promise.all([database().content(slide.id),loadOSD()])
   if(!active||!container.current)return
   if(!media)throw Error('Image data unavailable on this browser.')
   const cache=new Map<string,string>()
   const source=media.image?{type:'image',url:url(media.image),buildPyramid:false}:{
    ...slide.dzi,minLevel:0,getTileUrl:(l:number,x:number,y:number)=>{
      const key=l+'/'+x+'_'+y
      if(!cache.has(key))cache.set(key,url(media.tiles![key]))
      return cache.get(key)
    }}
   const v=OSD({element:container.current,drawer:'canvas',tileSources:source,showNavigationControl:false,
     showNavigator:true,navigatorPosition:'TOP_RIGHT',navigatorSizeRatio:.2,navigatorAutoFade:false,
     navigatorBorderColor:'#FBF9FC',navigatorDisplayRegionColor:'#FFD23F',navigatorBackground:'#0E0C14',
     maxZoomLevel:60,minZoomImageRatio:.7,maxImageCacheCount:60,animationTime:still?0.001:.32,blendTime:still?0:.12,
     gestureSettingsMouse:{clickToZoom:false},gestureSettingsTouch:{clickToZoom:false},visibilityRatio:.65})
   viewer.current=v
   let opened=false
   const update=()=>{
    if(!active||!opened)return
    const vp=v.viewport
    const factor=vp.viewportToImageZoom(vp.getZoom())
    if(factor>0&&Number.isFinite(factor))bar(scaleInfo(factor,slide.um))
    plot(state.current.points.map(p=>{
     const xy=vp.imageToViewerElementCoordinates(new OSD.Point(p.x,p.y))
     return {text:p.text,x:xy.x,y:xy.y}
    }))
   }
   redraw.current=update
   v.addHandler('open',()=>{opened=true;update()})
   v.addHandler('open-failed',()=>fail('Cannot open this slide. Check the image or reimport it.'))
   v.addHandler('animation',update);v.addHandler('resize',update)
   v.addHandler('zoom',()=>{if(opened)state.current.onZoom?.()})
   v.addHandler('canvas-click',e=>{
    if(!opened||!e.quick||!['Measure','Pin'].includes(state.current.tool))return
    e.preventDefaultAction=true
    const p=v.viewport.viewerElementToImageCoordinates(e.position)
    const dims=v.world.getItemAt(0).getContentSize()
    if(p.x>=0&&p.y>=0&&p.x<=dims.x&&p.y<=dims.y)state.current.onPoint?.({x:p.x,y:p.y,text:''})
   })
  }
  open().catch(e=>{if(active)fail(String(e))})
  return()=>{active=false;viewer.current?.destroy();viewer.current=undefined;redraw.current=()=>{};urls.forEach(u=>URL.revokeObjectURL(u))}
 },[slide.id,slide.um,still])
 useEffect(()=>{redraw.current()},[points])
 return <div className="view-stage">
 <div ref={container} className="osd-host"/>
 {error&&<p role="alert">{error}</p>}
 <svg className="overlay" width="100%" height="100%" aria-hidden="true">
 {line&&dots.length===2&&<line x1={dots[0].x} y1={dots[0].y} x2={dots[1].x} y2={dots[1].y} stroke="#FFD23F" strokeWidth="3"/>}
 {dots.map((d,i)=><g key={i}><circle cx={d.x} cy={d.y} r="6" fill="#FFD23F" stroke="#111016" strokeWidth="2"/><text x={d.x+10} y={d.y-6} fill="white" stroke="#111016" paintOrder="stroke" strokeWidth="3">{d.text}</text></g>)}</svg>
 <div className="zooms">{[4,10,40].map(z=><button key={z} onClick={()=>{
 const v=viewer.current?.viewport
 if(v){if(z===4)v.goHome(still);else v.zoomTo(v.getHomeZoom()*z/4,null,still);v.applyConstraints()}
 }} title="Relative display zoom">{z}×</button>)}</div>
 {scale&&<div className="scale" style={{width:scale.width}}>{scale.label}</div>}
 </div>
}
export function Viewer({slide,slides,update,back}:{slide:Slide;slides:Slide[];update:(s:Slide)=>void;back:()=>void}){
 const [tool,pick]=useState<Tool>('Pan'),[measure,mark]=useState<Pin[]>([]),[pending,pin]=useState<Pin>(),[label,type]=useState('')
 const [other,compare]=useState(''),[notes,write]=useState(slide.notes),[info,edit]=useState(slide),[message,say]=useState('')
 const reaction=useMascot(),zoomed=useRef(false)
 const second=slides.find(s=>s.id===other)
 async function save(patch:Partial<Slide>){
   const next={...slide,...patch}
   try{await database().save(next);update(next);say('Saved on this browser.');pin(undefined);type('');pick('Pan')}
   catch{say('Could not save. Check browser storage.')}
 }
 const result=measure.length===2?distance(measure[0],measure[1])*(slide.um||1):0
 return <section className="panel night viewer">
 <EdgeTicker words="measure pin note compare"/>
 <div className="tools-row"><button onClick={back}>← Library</button><strong>{slide.name}</strong>
 {(['Pan','Measure','Pin','Note','Compare','Edit'] as Tool[]).map(t=><button key={t} aria-pressed={t===tool} onClick={()=>{pick(t);pin(undefined);mark([]);say('');edit(slide)}}>{t}</button>)}</div>
 {tool==='Compare'&&<label>Compare with <select value={other} onChange={e=>compare(e.target.value)}><option value="">{slides.length>1?'Select slide':'Import a second slide first'}</option>{slides.filter(s=>s.id!==slide.id).map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label>}
 <div className="stages"><Stage slide={slide} tool={tool} line={tool==='Measure'} points={tool==='Measure'?measure:slide.pins}
 onZoom={()=>{if(!zoomed.current){zoomed.current=true;reaction.react('wow')}}}
 onPoint={p=>{if(tool==='Measure')mark(old=>old.length===1?[old[0],p]:[p]);else pin(p)}}/>
 {tool==='Compare'&&second&&<Stage key={second.id} slide={second} tool="Pan" points={second.pins}/>}</div>
 <div className="viewer-foot"><Mascot name="blobby" size={62} expression={reaction.reaction}/>
 <span role="status">{message||(tool==='Measure'?(measure.length===2?result.toFixed(2)+(slide.um?' µm':' px'):'Select two points on the specimen.'):tool==='Pin'?'Tap a structure to label it.':slide.um?slide.um+' µm per pixel':'Uncalibrated · distances in pixels')}</span>
 <small>4× = fit · display zoom</small></div>
 {tool==='Pin'&&<div className="pin-edit">{pending&&<form onSubmit={e=>{e.preventDefault();void save({pins:[...slide.pins,{...pending,text:label.trim()}]})}}><input aria-label="Pin label" placeholder="Structure name" maxLength={50} required value={label} onChange={e=>type(e.target.value)}/><button>Save pin</button></form>}
 {slide.pins.map((p,i)=><button key={i} onClick={()=>{if(confirm('Remove this pin?'))void save({pins:slide.pins.filter((_,j)=>i!==j)})}}>{p.text} ×</button>)}</div>}
 {tool==='Note'&&<form className="pin-edit" onSubmit={e=>{e.preventDefault();void save({notes})}}><textarea aria-label="Observations" placeholder="Record your observations" value={notes} onChange={e=>write(e.target.value)}/><button>Save notes</button></form>}
 {tool==='Edit'&&<form className="paper" onSubmit={e=>{e.preventDefault();void save(info)}}><Metadata value={info} set={v=>edit({...info,...v})}/><button className="pill">Save changes</button></form>}
 </section>
}
