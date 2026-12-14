import {useState} from 'react'
import {type Slide} from '../lib/db'
import {reportPDF} from '../lib/pdf'
import {Thumb} from './Library'
import {EdgeTicker} from '../components/EdgeTicker'

const labels=['Student name','Class','Roll number','Aim','Observation','Conclusion']
const hindi=['विद्यार्थी का नाम','कक्षा','अनुक्रमांक','उद्देश्य','अवलोकन','निष्कर्ष']
function draft(){
 try{
  const d=JSON.parse(localStorage.getItem('ts.record')||'null')
  if(d&&Array.isArray(d.fields)&&d.fields.length===6&&d.fields.every((x:unknown)=>typeof x==='string'))return d as {id:string;fields:string[]}
 }catch{}
 return {id:'',fields:labels.map(()=>'')}
}
export function RecordPage({slides,hi,native}:{slides:Slide[];hi:boolean;native:()=>void}){
 const [data,set]=useState(draft),[message,say]=useState(''),[busy,work]=useState(false)
 const names=hi?hindi:labels,slide=slides.find(s=>s.id===data.id)
 function update(d:typeof data){
  set(d)
  try{localStorage.setItem('ts.record',JSON.stringify(d));say(hi?'इस ब्राउज़र में सहेजा गया':'Draft saved in this browser.')}
  catch{say('Draft could not be saved. Export before leaving.')}
 }
 function field(i:number,text:string){update({...data,fields:data.fields.map((v,j)=>i===j?text:v)})}
 async function download(){
  work(true)
  try{
   const fields=names.map((name,i)=>[name,data.fields[i].trim()])
   if(slide)fields.unshift([hi?'स्लाइड':'Slide',slide.name])
   const pdf=await reportPDF(hi?'प्रयोगशाला रिपोर्ट':'Microscopy lab record',fields,slide?.thumb)
   const a=document.createElement('a');a.href=URL.createObjectURL(pdf);a.download='ThinkScope-'+Date.now()+'.pdf';a.click()
   setTimeout(()=>URL.revokeObjectURL(a.href),30000);say(hi?'PDF तैयार है':'PDF generated.')
  }catch{say('Export failed. Check browser storage and retry.')}finally{work(false)}
 }
 return <section className="panel gear studio report">
 <EdgeTicker words="aim observe conclude"/>
 <form className="record" onSubmit={e=>{e.preventDefault();void download()}}>
 <span className="mono">( ThinkScope ) + ( {new Date().toLocaleDateString()} )</span>
 <h2>{hi?'प्रयोगशाला रिपोर्ट':'Lab record'}</h2>
 <div className="student">{names.slice(0,3).map((name,i)=><label key={i}>{name}<input required pattern=".*\S.*" maxLength={80} value={data.fields[i]} onChange={e=>field(i,e.target.value)}/></label>)}</div>
 <label>{hi?'स्लाइड':'Specimen'}<select value={data.id} onChange={e=>update({...data,id:e.target.value})}><option value="">{hi?'कोई स्लाइड नहीं':'No slide attached'}</option>{slides.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
 {slide&&<div className="evidence"><Thumb slide={slide}/>{slide.notes&&<button type="button" onClick={()=>field(4,[data.fields[4],slide.notes].filter(Boolean).join('\n'))}>Append saved notes +</button>}</div>}
 {names.slice(3).map((name,i)=><label key={i}>{name}<textarea required maxLength={6000} rows={i===1?5:3} value={data.fields[i+3]} onChange={e=>field(i+3,e.target.value)}/></label>)}
 <div className="actions"><button disabled={busy||data.fields.some(s=>!s.trim())} className="pill">{hi?'PDF डाउनलोड करें':'Export PDF ↓'}</button>
 <button type="button" onClick={()=>{if(confirm('Clear the saved draft from this browser?')){localStorage.removeItem('ts.record');set(draft());say('Draft cleared.')}}}>Clear draft</button></div>
 <p role="status">{message||'This browser keeps one draft. Clear personal details on shared computers.'}</p>
 <button type="button" onClick={native}>Original AI report tools ↗</button>
 </form></section>
}
