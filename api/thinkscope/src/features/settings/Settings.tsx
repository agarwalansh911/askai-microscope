import {useSettings,type Mode} from '../../stores/settings'
import {Headline} from '../../components/Headline'
import {Mascot} from '../../components/Mascot'
import {EdgeTicker} from '../../components/EdgeTicker'
import {Link} from 'react-router-dom'
export default function Settings(){
 const s=useSettings()
 return <main><Headline title="SETTINGS"/><section className="panel preview page">
 <EdgeTicker words="motion display preferences"/><aside><Mascot name="cellie"/></aside>
 <div className="prefs">{(['demo','low','reduce'] as const).map((key,i)=><label key={key}>{['Demo mode','Low power','Reduce motion'][i]}<input type="checkbox" checked={s[key]} onChange={()=>s.toggle(key)}/></label>)}
 <label>Mascots<select value={s.mode} onChange={e=>s.setMode(e.target.value as Mode)}><option value="full">Full</option><option value="quiet">Quiet</option><option value="off">Off</option></select></label></div>
 <Link to="/" className="pill">Done</Link></section></main>
}
