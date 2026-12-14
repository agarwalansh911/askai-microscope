import {useEffect,useRef,useState} from 'react'
import {EdgeTicker} from '../components/EdgeTicker'
import {Mascot,useMascot} from '../components/Mascot'
import {database,type Slide} from '../lib/db'

const deck=[
 ['Which organelle contains chlorophyll in a leaf cell?','Chloroplast','Look for the site of photosynthesis.'],
 ['Which structure gives a plant cell its rigid outer boundary?','Cell wall','It contains cellulose and lies outside the plasma membrane.'],
 ['Which structure contains most of the DNA in a plant cell?','Nucleus','Think of the chromosomes visible during cell division.'],
 ['Which tissue carries water from roots toward leaves?','Xylem','Its conducting vessels have thick, lignified walls.'],
 ['Which tissue transports sugars from leaves to growing tissues?','Phloem','Look for sieve tubes and companion cells.'],
 ['Which pair of cells changes shape to open a leaf pore?','Guard cells','They border a stoma and change shape with water uptake.'],
 ['What is the opening between two guard cells called?','Stoma','Carbon dioxide enters the leaf through this pore.'],
 ['Which organelle stores cell sap and helps maintain turgor?','Central vacuole','It occupies much of a mature plant cell.']
]
const modes=['Label Lab','Spot It','Flashcards']

type Props={slides:Slide[];library:()=>void;open:(s:Slide)=>void;record:()=>void}
export function Study({slides,library,open,record}:Props){
 const [mode,pick]=useState(-1),[key,choose]=useState(''),[round,next]=useState(0)
 const labelled=slides.filter(s=>s.pins.length>0)
 const slide=labelled.find(s=>s.id===key)||labelled[0]
 return <section className="panel mint studio study">
 <EdgeTicker words="name find remember"/>
 {mode<0?<div className="lessons">{modes.map((m,i)=><button key={m} onClick={()=>pick(i)}>
 <small className="mono">{['Structure','20 seconds','Recall'][i]}</small>
 <strong>{m} ↗</strong><span>{['Match names to pins on your slides.','Find a marked structure before time runs out.','Test your knowledge of plant cells and tissues.'][i]}</span></button>)}</div>:
 <><button className="mono" onClick={()=>pick(-1)}>← ( Study tools )</button><h2>{modes[mode]}</h2>
 {mode===2?<Cards record={record}/>:slide?<><label>Practice slide<select value={slide.id} onChange={e=>choose(e.target.value)}>{labelled.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
 <Exercise key={mode+slide.id+':'+round} slide={slide} timed={mode===1} again={()=>next(round+1)} record={record}/></>:<>
 <p>Open a real slide, choose Pin, then tap and name each structure. Add two or more pins for a challenge.</p>
 <button className="pill" onClick={()=>slides.length?open(slides[0]):library}>{slides.length?'Open latest slide':'Add a slide'}</button></>}</>}
 </section>
}
function Cards({record}:{record:()=>void}){
 const [queue,set]=useState(deck.map((_,i)=>i)),[flipped,flip]=useState(false)
 const item=deck[queue[0]]
 function grade(known:boolean){record();set(known?queue.slice(1):[...queue.slice(1),queue[0]]);flip(false)}
 return <div className="recall"><Mascot name="vox" size="25%"/>
 {item?<><small className="mono">( {queue.length} remaining )</small>
 <h3>{item[0]}</h3>{flipped?<><strong>{item[1]}</strong><p>{item[2]}</p>
 <div className="actions"><button onClick={()=>grade(false)}>Review again</button><button className="pill" onClick={()=>grade(true)}>Got it</button></div></>:<button className="pill" onClick={()=>flip(true)}>Reveal answer</button>}</>:
 <><h3>All eight cards reviewed.</h3><button className="pill" onClick={()=>set(deck.map((_,i)=>i))}>Start again</button></>}</div>
}
export function shuffle<T>(values:T[]){
 const copy=values.slice()
 for(let n=copy.length-1;n>0;n--){const j=Math.floor(Math.random()*(n+1));[copy[n],copy[j]]=[copy[j],copy[n]]}
 return copy
}
function Exercise({slide,timed,again,record}:{slide:Slide;timed:boolean;again:()=>void;record:()=>void}){
 const [size,dimensions]=useState(slide.dzi?{width:slide.dzi.width,height:slide.dzi.height}:undefined)
 const [url,source]=useState(''),[loaded,ready]=useState(false),[error,fail]=useState('')
 const [tags]=useState(()=>shuffle(slide.pins.map((_,i)=>i)))
 const [chosen,select]=useState(tags[0]),[correct,mark]=useState<number[]>([]),[hint,say]=useState('')
 const [left,time]=useState(20),[started,start]=useState(false),[burst,pop]=useState(0)
 const reaction=useMascot(),deadline=useRef(0)
 const done=correct.length===(timed?1:tags.length),expired=left===0&&!done
 useEffect(()=>{
  let active=true,u=''
  async function load(){
   const image=slide.dzi?slide.thumb:(await database().content(slide.id))?.image
   if(!image)throw Error('Missing slide')
   if(!active)return
   if(!slide.dzi){
    const bmp=await createImageBitmap(image)
    if(active)dimensions({width:bmp.width,height:bmp.height})
    bmp.close()
   }
   if(active){u=URL.createObjectURL(image);source(u)}
  }
  void load().catch(()=>fail('Cannot read this slide. Reopen it in Library.'))
  return()=>{active=false;if(u)URL.revokeObjectURL(u)}
 },[slide.id])
 useEffect(()=>{
  if(!started||done||expired)return
  const id=window.setInterval(()=>time(Math.max(0,Math.ceil((deadline.current-Date.now())/1000))),150)
  return()=>clearInterval(id)
 },[started,done,expired])
 function match(index:number,tag=chosen){
  if(done||expired||!loaded||correct.includes(index)||!tags.includes(tag)||correct.includes(tag)||timed&&(!started||Date.now()>=deadline.current))return
  if(slide.pins[index].text!==slide.pins[tag].text){
   reaction.react('sad');say('Try '+(slide.pins[tag].y<size!.height/2?'the upper':'the lower')+' half of the image.');return
  }
  const result=[...correct,index]
  mark(result);pop(burst+1);reaction.react('cheer');say('Correct · '+slide.pins[index].text)
  if(timed||result.length===tags.length)record()
  else select(tags.find(i=>!result.includes(i))!)
 }
 return <div className="practice">
 <div className="specimen">
 {size&&url&&<div style={{aspectRatio:size.width+'/'+size.height}}>
 <img src={url} alt={slide.name} onLoad={()=>ready(true)} onError={()=>fail('Cannot display this slide.')}/>
 {slide.pins.map((p,i)=><button key={i} style={{left:p.x/size.width*100+'%',top:p.y/size.height*100+'%'}}
 aria-label={'Pin '+(i+1)} className={correct.includes(i)||expired&&i===chosen?'right-pin':''}
 onClick={()=>match(i)} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();const v=e.dataTransfer.getData('text/plain');if(/^\d+$/.test(v))match(i,Number(v))}}>{correct.includes(i)?'✓':i+1}</button>)}</div>}
 {error}</div>
 <div className="exercise"><div className={started&&left<=5&&!done?'sweat':''}><Mascot name="tardi" size={100} expression={expired?'sad':reaction.reaction}/></div>
 {burst>0&&<div className="cells" key={burst}>{Array.from({length:10},(_,i)=><i key={i} style={{transform:'rotate('+36*i+'deg)'}}/>)}</div>}
 {timed?<><div className="timer"><span style={{transform:'scaleX('+left/20+')'}}/></div>
 {!started?<button className="pill" disabled={!loaded} onClick={()=>{deadline.current=Date.now()+20000;start(true)}}>Start 20 seconds</button>:<h3>Find {slide.pins[chosen].text} · {left}s</h3>}</>:
 <><p>Drag a tag to its pin or select a tag and tap a pin.</p>
 {tags.filter(i=>!correct.includes(i)).map(i=><button className="tag" draggable key={i} aria-pressed={chosen===i} onDragStart={e=>{select(i);e.dataTransfer.setData('text/plain',String(i))}} onClick={()=>select(i)}>{slide.pins[i].text}</button>)}</>}
 <p role="status">{expired?'Time is up. Look at pin '+(chosen+1)+'.':hint}</p>
 {(done||expired)&&<button className="pill" onClick={again}>Play again</button>}</div>
 </div>
}
