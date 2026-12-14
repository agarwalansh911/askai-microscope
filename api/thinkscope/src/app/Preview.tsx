import {Link,useLocation} from 'react-router-dom'
import {Headline} from '../components/Headline'
import {EdgeTicker} from '../components/EdgeTicker'
import {Mascot} from '../components/Mascot'
import {places} from '../components/BlockWipe'
import {asset} from '../lib/media'
import {Slide} from '../features/home/Home'
import {embedded,nativeTab} from '../lib/scope'
import {useLink} from '../stores/link'
export default function Preview(){
 const {pathname:path,search}=useLocation(),maize=search.includes('maize')
 const online=useLink(s=>s.status==='connected')
 const [colour,name,words]=places[path]??places['/']
 const title=path==='/viewer'?(maize?'Maize':'Sunflower'):path.slice(1)
 return <main><Headline title={title.toUpperCase()}/><section className={'panel preview '+colour}>
 <EdgeTicker words={words}/><aside><Mascot name={name}/></aside>
 {path==='/library'?<><div className="examples"><Slide/><Slide maize/></div>{embedded&&<button className="pill" onClick={()=>nativeTab('gallery')}>Open saved gallery ↗</button>}</>:
 path==='/viewer'?<><img className="sample" src={asset('samples/'+(maize?'maize':'sunflower')+'.webp')} alt={title+' stem cross-section'}/><p>{title} stem, T.S. · Illustration</p><Link className="pill" to="/library">Back to library</Link></>:
 path==='/study'?<><div className="mono">( Label Lab ) + ( Preview )</div><h2>Find the xylem.</h2><p>Look for the large openings with thick walls in a maize vascular bundle.</p><Link className="pill" to="/viewer?slide=maize">View maize stem</Link></>:
 path==='/report'?<><h2>Plant anatomy</h2><p>Compare the arrangement of vascular bundles in the two stems.</p>{embedded?<button className="pill" onClick={()=>nativeTab('report')}>Open report ↗</button>:<Link className="pill" to="/library">Review slides</Link>}</>:
 <><h2>{online?'Demo microscope':'Scope is napping.'}</h2><p>{online?'Live controls require a connected teacher session.':'The library is still open.'}</p><Link className="pill" to="/library">Open library</Link></>}
 </section></main>
}
