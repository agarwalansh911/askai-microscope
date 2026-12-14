import {useEffect,useRef,useState} from 'react'
import {addSlide,defaults,type Slide,type Details} from '../lib/db'
import {gallery,remoteImage,type Remote} from '../lib/scope'
import {importScan} from '../lib/tiles'
import {Mascot} from '../components/Mascot'
import {EdgeTicker} from '../components/EdgeTicker'
export function Thumb({slide}:{slide:Slide}){
 const [url,change]=useState('')
 useEffect(()=>{const u=URL.createObjectURL(slide.thumb);change(u);return()=>URL.revokeObjectURL(u)},[slide.thumb])
 return url?<img alt={slide.name} src={url}/>:null
}
const fields={grade:'Class',subject:'Subject',stain:'Stain',topic:'Topic'}
const keys=Object.keys(fields) as (keyof typeof fields)[]
export function Metadata({value,set}:{value:Details;set:(v:Details)=>void}){
 return <div className="metadata"><label>Slide name<input required maxLength={120} value={value.name} onChange={e=>set({...value,name:e.target.value})}/></label>
 {keys.map(k=><label key={k}>{fields[k]}<input maxLength={70} value={value[k]} onChange={e=>set({...value,[k]:e.target.value})}/></label>)}
 <label>µm per original pixel<input type="number" min="0.000001" step="any" placeholder="Uncalibrated" value={value.um??''} onChange={e=>set({...value,um:e.target.value?Number(e.target.value):undefined})}/></label></div>
}
export function Library({slides,select,add,native,demo}:{slides:Slide[];select:(s:Slide)=>void;add:(s:Slide)=>void;native:()=>void;demo:boolean}){
 const [text,search]=useState(''),[filters,filter]=useState({...defaults,subject:''}),[remote,list]=useState<Remote[]>([])
 const [entry,pick]=useState<File|Remote>(),[info,edit]=useState({...defaults}),[note,say]=useState(''),[busy,work]=useState(false),[tiles,deep]=useState(false)
 const abort=useRef<AbortController>(),pip=useRef<HTMLDivElement>(null)
 const visible=slides.filter(s=>keys.every(k=>!filters[k]||s[k]===filters[k])&&[s.name,s.notes,...keys.map(k=>s[k])].join(' ').toLowerCase().includes(text.toLowerCase().trim()))
 useEffect(()=>()=>abort.current?.abort(),[])
 function choose(v:File|Remote){
   pick(v);say('');edit({...defaults,name:v.name.replace(/\.(jpe?g|png|webp)$/i,'')})
   deep('gallery_info' in v&&!!v.gallery_info?.dzi)
 }
 async function read(){
   work(true);say('Reading microscope gallery…')
   try{const items=await gallery();list(items);say(items.length?'Select a capture or completed scan.':'No captures or completed scans found.')}
   catch{say('Cannot read the microscope. You can still import local photos.')}
   finally{work(false)}
 }
 async function save(){
   if(!entry||busy)return
   const c=new AbortController();abort.current=c;work(true);say('Saving in this browser…')
   try{
     let slide:Slide
     if(entry instanceof File)slide=await addSlide(info,entry)
     else if(tiles)slide=await importScan(entry,info,say,c.signal)
     else{
       const path=entry.card_type==='Capture'?entry.path:entry.path+'/'+entry.gallery_info?.stitched_jpeg
       const photo=await remoteImage(path,c.signal)
       if(c.signal.aborted)return
       slide=await addSlide(info,photo)
     }
     add(slide);pick(undefined);list([]);search('');filter({...defaults,subject:''});say('Saved on this browser.')
   }catch(e){say(c.signal.aborted?'Import cancelled.':String(e));c.abort()}
   finally{work(false)}
 }
 return <section className="panel lemon cabinet">
 <EdgeTicker words="class slide stain zoom"/>
 <aside className="peek" ref={pip}><Mascot name="pip"/></aside>
 <div className="library-tools">
 <label className="pill upload">Import photo <span>+</span><input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={e=>{const f=e.target.files?.[0];if(f)choose(f);e.target.value=''}}/></label>
 {!demo&&<button disabled={busy} onClick={read}>Import from scope</button>}
 {!demo&&<button onClick={native}>Saved microscope slides ↗</button>}
 </div>
 <div role="status" className="import-state">{note}</div>
 {remote.length>0&&!entry&&<div className="remote-list">{remote.map(r=><button key={r.path} onClick={()=>choose(r)}>{r.name} · {r.gallery_info?.dzi?'Deep Zoom':r.card_type} +</button>)}</div>}
 {entry&&<form className="paper" onSubmit={e=>{e.preventDefault();void save()}}>
 <Metadata value={info} set={edit}/>
 {'gallery_info' in entry&&entry.gallery_info?.dzi&&entry.gallery_info.stitched_jpeg&&<label><input type="checkbox" checked={tiles} onChange={e=>deep(e.target.checked)}/> Include Deep Zoom tiles instead of the stitched JPEG</label>}
 <div className="library-tools"><button className="pill" disabled={busy}>Save slide</button><button type="button" onClick={()=>{abort.current?.abort();pick(undefined);say('')}}>Cancel</button></div></form>}
 <div className="filters"><input type="search" value={text} aria-label="Search slides" placeholder="Search slides or notes" onChange={e=>search(e.target.value)}/>
 {keys.map(k=><select key={k} aria-label={fields[k]} value={filters[k]} onChange={e=>filter({...filters,[k]:e.target.value})}><option value="">{fields[k]} · All</option>{[...new Set(slides.map(s=>s[k]).filter(Boolean))].sort().map(v=><option key={v}>{v}</option>)}</select>)}</div>
 {!visible.length?<div className="vacant"><strong>{slides.length?'No matches':'No slides yet'}</strong><p>{slides.length?'Change a filter or clear your search.':'Choose a real microscope photo or import a completed scan. Saved slides stay on this browser.'}</p></div>:
 <div className="cabinet-row" onScroll={e=>{if(pip.current&&!pip.current.closest('.still'))pip.current.style.transform='translateX('+Math.min(48,e.currentTarget.scrollLeft*.12)+'px)'}}>
 {visible.map(s=><button key={s.id} className="slide" onClick={()=>select(s)}><span className="photo"><Thumb slide={s}/></span><span className="peel">↗</span><span className="caption"><small className="mono">( {s.subject||'Slide'} ) {s.dzi?'+ ( DZI )':''}</small><strong>{s.name}</strong><small>{[s.grade,s.topic,s.stain].filter(Boolean).join(' · ')}</small></span></button>)}</div>}
 </section>
}
