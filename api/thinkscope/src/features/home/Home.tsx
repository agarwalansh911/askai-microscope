import {Link} from 'react-router-dom'
import {Headline} from '../../components/Headline'
import {EdgeTicker} from '../../components/EdgeTicker'
import {FrameScrubber} from '../../components/FrameScrubber'
import {asset} from '../../lib/media'
import {places} from '../../components/BlockWipe'
export function Slide({maize=false,day=false}:{maize?:boolean;day?:boolean}){
 return <Link className={'slide '+(day?'day':'')} to={'/viewer?slide='+(maize?'maize':'sunflower')}>
 <div className="photo"><img src={asset('samples/'+(maize?'maize':'sunflower')+'.webp')} alt="Illustrated plant tissue in cross-section"/></div>
 <span className="peel" aria-hidden="true">↗</span>
 <div className="caption"><small className="mono">{day?'( Slide of the day )':'( Biology ) + ( T.S. )'}</small>
 <strong>{maize?'Maize':'Sunflower'} stem</strong></div></Link>
}
export default function Home(){
 return <main>
 <Headline title="THINK SCOPE"/>
 <section className="panel home">
 <EdgeTicker words={places['/'][2]}/>
 <FrameScrubber/>
 <div className="intro">
 <div className="mono">( Biology ) + ( Class 11 )</div>
 <p>Find the ring of vascular bundles in a sunflower stem. How does it compare with maize?</p>
 <Link className="pill" to="/library">Open library <span>↗</span></Link>
 </div>
 <Slide day/>
 </section>
 <section className="below"><div className="mono">( On the bench ) + ( Plant anatomy )</div>
 <div className="shelf"><Slide/><Slide maize/>
 <Link className="dish" to="/study"><svg viewBox="0 0 140 140" width="120" aria-hidden="true"><circle cx="70" cy="70" r="68" fill="var(--page)"/><circle cx="70" cy="70" r="57" fill="var(--mint)"/>{Array.from({length:18},(_,i)=><circle key={i} cx={70+Math.sin(i*2.4)*Math.sqrt(i)*12} cy={70+Math.cos(i*2.4)*Math.sqrt(i)*12} r={i%3?5:9} fill={i%2?'var(--magenta)':'var(--gear)'}/>)}</svg><strong>5-day streak</strong></Link>
 <Link to="/study" className="continue"><div className="mono">( Continue ) ↗</div><strong>Maize stem</strong><p>40% labelled</p><progress value="40" max="100"/></Link></div></section>
 </main>
}
