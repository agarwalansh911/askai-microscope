import {useState} from 'react'
import {useSettings,type Mode} from '../stores/settings'
import {changePin} from '../lib/pin'
import {Mascot} from '../components/Mascot'
import {EdgeTicker} from '../components/EdgeTicker'

export function siteAddress(raw:string){
 const url=new URL(raw)
 if(!['http:','https:'].includes(url.protocol)||url.username||url.password||!['/','/index.html'].includes(url.pathname)||url.search)throw Error('Enter a microscope site address such as http://192.168.0.23:5000')
 return url.origin+'/'
}
export function Settings({hi,language}:{hi:boolean;language:(v:boolean)=>void}){
 const s=useSettings(),[note,say]=useState(''),[busy,wait]=useState(false),[address,edit]=useState(location.origin)
 return <section className="panel page studio preferences">
 <EdgeTicker words="display language scope"/>
 <aside><Mascot name="cellie"/></aside>
 <div className="preferences-body">
 <label>{hi?'भाषा':'Language'}<select value={hi?'hi':'en'} onChange={e=>language(e.target.value==='hi')}><option value="en">English</option><option value="hi">हिन्दी</option></select></label>
 <p>{hi?'नेविगेशन और सेटिंग्स हिन्दी में हैं।':'Language applies to navigation and settings labels.'}</p>
 {(['demo','low','reduce'] as const).map((k,i)=><label className="toggle" key={k}>{(hi?['डेमो','कम ऊर्जा','कम गति']:['Demo mode','Low power','Reduce motion'])[i]}<input type="checkbox" checked={s[k]} onChange={()=>s.toggle(k)}/></label>)}
 <label>{hi?'शुभंकर':'Mascots'}<select value={s.mode} onChange={e=>s.setMode(e.target.value as Mode)}><option value="full">Full</option><option value="quiet">Quiet</option><option value="off">Off</option></select></label>
 <form onSubmit={e=>{e.preventDefault();try{const dest=siteAddress(address);if(confirm('Open '+dest+'? Each address has its own library and PIN.'))location.assign(dest)}catch(err){say(String(err))}}}>
 <label>{hi?'माइक्रोस्कोप का पता':'Microscope address'}<input required type="url" value={address} onChange={e=>edit(e.target.value)}/></label>
 <button className="pill">Open microscope ↗</button></form>
 <form autoComplete="off" onSubmit={async e=>{
  e.preventDefault();const form=e.currentTarget,values=new FormData(form)
  if(values.get('next')!==values.get('again')){say('New PINs must match.');return}
  wait(true);say('Checking…')
  try{await changePin(String(values.get('current')),String(values.get('next')));form.reset();say('PIN changed for this browser.')}
  catch(err){say(String(err))}finally{wait(false)}
 }}>
 <h3>{hi?'शिक्षक पिन':'Teacher PIN'}</h3>
 <p>This changes the Live gate on this browser only. Clearing site data restores the installation PIN. Device permissions are unchanged.</p>
 {['Current PIN','New PIN','Repeat new PIN'].map((text,i)=><label key={i}>{text}<input required type="password" inputMode="numeric" pattern="[0-9]{6,12}" name={['current','next','again'][i]}/></label>)}
 <button className="pill" disabled={busy}>Update local PIN</button></form><p role="status">{note}</p>
 </div></section>
}
