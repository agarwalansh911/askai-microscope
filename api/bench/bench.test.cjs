const fs=require('fs'),vm=require('vm')
const code=fs.readFileSync('assets/bench.js','utf8')
const elements=new Set(),live=[],events={}
class Element{
 constructor(name){this.localName=name;this.nodeType=1;this.childNodes=[];this.style={setProperty(k,v){this[k]=v}};this.attrs={};elements.add(this)}
 get parentElement(){return this.parentNode}
 get firstElementChild(){return this.firstChild}
 get offsetHeight(){return this.attrs.class==='journey'?3000:750}
 get offsetWidth(){return 1000}
 get clientHeight(){return 750}
 get clientWidth(){return 1000}
 get offsetTop(){return 0}
 get offsetLeft(){return 0}
 get firstChild(){return this.childNodes[0]}
 get nextSibling(){const a=this.parentNode?.childNodes;return a?.[a.indexOf(this)+1]}
 insertBefore(c,next){c.remove();c.parentNode=this;this.childNodes.splice(next?this.childNodes.indexOf(next):this.childNodes.length,0,c)}
 removeChild(c){c.remove()}
 remove(){if(this.parentNode){const arr=this.parentNode.childNodes;arr.splice(arr.indexOf(this),1);this.parentNode=null}}
 setAttribute(k,v){this.attrs[k]=v}
 removeAttribute(k){delete this.attrs[k]}
 getAttribute(k){return this.attrs[k]}
 get classList(){return {contains:k=>(this.attrs.class||'').split(' ').includes(k)}}
 addEventListener(k,f){if(k==='scroll')(this.scrollHandlers??=new Set()).add(f);else this[k]=f}
 removeEventListener(k,f){if(k==='scroll')this.scrollHandlers?.delete(f)}
 getContext(){return {canvas:this,clearRect(){},drawImage(){live.push('draw')}}}
 getBoundingClientRect(){return {left:20,width:180}}
 querySelector(){return null}
 animate(){live.push('wipe');return {cancel(){}}}
}
const assert=require('node:assert/strict')
const nodes={}
Object.assign(Element.prototype,{
 append(...list){for(const child of list){this.insertBefore(child,null);child.isConnected=true;if(child.id)nodes[child.id]=child}},
 prepend(child){this.insertBefore(child,this.firstChild);if(child.id)nodes[child.id]=child},
 attachShadow(){return this.shadow=new Element('shadow')},
 focus(){},scrollTo(v){this.scrollTop=v?.top||0;this.scrollHandlers?.forEach(f=>f())},matches(){return !!this.disabled},
 click(){this.clicked=true;this.onclick?.()}
})
for(const id of ['app','app-content','container-left','switcher-left','view-tab-icon','gallery-tab-icon','report-tab-icon','ask-ai-tab-icon'])nodes[id]=new Element('div')
nodes['view-tab-icon'].disabled=true
nodes['report-tab-icon'].onclick=()=>{
 if(!nodes['report-tab-content']){
   const panel=new Element('div')
   panel.id='report-tab-content'
   nodes['container-left'].append(panel)
 }
}
const dockMode=process.argv.includes('--dock')
const rail=nodes['switcher-left']
if(dockMode){
 const shell=new Element('div')
 shell.id='switcher-left-container'
 nodes['app-content'].append(shell)
 shell.append(rail)
 for(const id of ['view','control','ask-ai','gallery','settings','measure','stain','report','slide-scan','logging','osd','about','power']){
  const link=new Element('a')
  link.id=id+'-tab-icon'
  if(id==='report')link.onclick=nodes['report-tab-icon'].onclick
  if(id==='measure')link.attrs['aria-current']='page'
  rail.append(link)
 }
 rail.querySelectorAll=()=>rail.childNodes.filter(n=>n.localName==='a')
}
const doc={getElementById:key=>nodes[key],head:new Element('head'),body:new Element('body'),documentElement:{dataset:{}},
 currentScript:{src:'http://192.168.0.23:5000/assets/test/bench.js'},querySelector:()=>null,
 createElementNS:(_,n)=>new Element(n),createElement:n=>new Element(n),createTextNode:data=>Object.assign(new Element('#text'),{nodeType:3,data}),addEventListener(){},removeEventListener(){}}
const extended=process.argv.includes('--studio')
let railChange
const offline=process.argv.includes('--offline')
const phone=process.argv.includes('--phone')
let reads=0,assigned=''
if(phone)nodes.app.dataset={quick:'true'}
let answering=!offline
if(offline)nodes.app.dataset={offline:'true'}
const recorded=new Map()
const ctx={AbortController,sessionStorage:{getItem:k=>recorded.get(k),setItem:(k,v)=>recorded.set(k,v),removeItem:k=>recorded.delete(k)},localStorage:{getItem:k=>extended&&k==='ts.demo'?'true':null,setItem(){}},console,URL,URLSearchParams,document:doc,MutationObserver:class{constructor(fn){this.fn=fn}observe(el,opts){if(el===rail&&opts.attributeFilter?.includes('aria-current'))railChange=this.fn}disconnect(){}},
 matchMedia:q=>({matches:q.includes('max-width')?phone:process.argv.includes('--reduced')}),location:{pathname:process.argv.includes('--routes')?'/library':'/index.html',hash:'',search:phone?'?from=qr':'',assign:path=>assigned=path},
 history:{pushState(a,b,path){ctx.location.pathname=path},replaceState(a,b,path){ctx.location.pathname=path}},
 fetch:async url=>{if(url==='/api/v3/stage/position'){
  if(phone){
   reads++
   if(reads===1)throw Error('Packet loss')
   if(reads===2)await new Promise(r=>setTimeout(r,2800))
  }
  if(!answering)throw Error('Offline')
  return Response.json({x:1,y:2,z:3})
 }assert.match(url,/\/manifest.json$/);return {json:async()=>require('./assets/manifest.json')}},
 Image:class{naturalWidth=800},addEventListener(k,f){(events[k]??=[]).push(f)},removeEventListener(){},setInterval,clearInterval,setTimeout,clearTimeout,
 requestAnimationFrame:f=>setTimeout(()=>f(performance.now()),16),cancelAnimationFrame:clearTimeout,performance,scrollTo(){}}
ctx.self=ctx.window=ctx
const lines=e=>[e.data,...e.childNodes.map(lines)].filter(Boolean).join(' ')
process.on('uncaughtException',e=>{console.log(e.message,e.stack.split('\n').filter(l=>l.length<200).slice(0,8));process.exit(1)})
vm.runInNewContext(code,ctx)
const root=nodes['ts-root']
assert.equal(root.parentNode,nodes['app-content'])
root.shadow.firstChild.onload()
const reduced=process.argv.includes('--reduced')
const clickButton=(s)=>{
 const button=[...elements].reverse().find(el=>['button','a'].includes(el.localName)&&(lines(el).includes(s)||el.attrs['aria-label']===s))
 assert.ok(button,s)
 const dispatch=button.click!==Element.prototype.click?button.click:button.Click; if(!dispatch)console.log(Object.keys(button));dispatch.call(button,{type:button.Click?'Click':'click',target:button,currentTarget:button,preventDefault(){},timeStamp:Date.now()})
}
if(phone){
 const pause=ms=>new Promise(r=>setTimeout(r,ms))
 async function checkPhone(){
  await pause(220)
  assert.match(lines(root.shadow),/Checking.*Open library/)
  assert.ok([...elements].some(el=>el.attrs.src?.endsWith('/field/smallmicroscope.webp')))
  assert.equal(reads,2)
  await pause(2950)
  assert.match(lines(root.shadow),/Online/)
  assert.equal(recorded.has('ts.disconnected'),false)
  clickButton('Scope');await pause(180)
  assert.match(lines(root.shadow),/Unlock controls/)
  clickButton('Create')
  assert.equal(assigned,'/create')
  console.log('Phone startup before connection, lost packet, slow response, PIN and original editor handoff passed.')
  process.exit(0)
 }
 checkPhone().catch(e=>{console.error(e.stack.slice(0,700));process.exit(1)})
}else if(offline){
 const pause=ms=>new Promise(r=>setTimeout(r,ms))
 async function cold(){
  await pause(220)
  assert.match(lines(root.shadow),/Offline/)
  assert.match(lines(root.shadow),/Microscope offline/)
  const restore=async path=>{
    ctx.location.pathname=path;events.popstate.forEach(f=>f());await pause(120)
  }
  await restore('/scope')
  assert.match(lines(root.shadow),/Teacher tools.*Stage.*Focus.*Autofocus.*Slide scan/)
  assert.doesNotMatch(lines(root.shadow),/Microscope offline|Unlock controls/)
  assert.ok([...elements].some(x=>x.localName==='fieldset'&&(x.disabled||'disabled' in x.attrs)))
  await restore('/study')
  assert.match(lines(root.shadow),/Flashcards/)
  await restore('/library')
  assert.match(lines(root.shadow),/Import photo/)
  assert.doesNotMatch(lines(root.shadow),/Import from scope/)
  await restore('/scope')
  answering=true
  events.online.forEach(f=>f());await pause(200)
  assert.match(lines(root.shadow),/Online.*Open live workspace/)
  assert.equal(recorded.has('ts.disconnected'),false)
  answering=false
  events.online.forEach(f=>f());await pause(200)
  assert.match(lines(root.shadow),/Microscope offline/)
  console.log('Cold load, one notice per outage, disabled controls, Library, Study and reconnect passed.')
  process.exit(0)
 }
 cold().catch(e=>{console.error(e.stack.slice(0,700));process.exit(1)})
}else if(dockMode){
 const pause=ms=>new Promise(r=>setTimeout(r,ms))
 async function checkDock(){
  await pause(200)
  const dock=nodes['ts-dock']
  assert.ok(dock)
  assert.doesNotMatch(lines(dock),/Report|Create/)
  assert.match(lines(dock),/Tools/)
  assert.match(lines(dock),/Settings/)
  clickButton('Microscope tools');await pause(70)
  const menu=[...elements].find(el=>el.attrs.id==='ts-tool-list'||el.id==='ts-tool-list')
  assert.ok(menu&&!menu.hidden)
  assert.match(lines(menu),/Microscope.*Explore.*Measure.*Device/)
  clickButton('Measure');await pause(70)
  assert.equal(nodes['measure-tab-icon'].clicked,true)
  assert.ok(menu.hidden||'hidden' in menu.attrs)
  assert.ok(![...elements].some(e=>e.attrs['uk-tooltip']))
  assert.equal(ctx.location.pathname,'/')
  ctx.location.pathname='/measure'
  events.popstate.forEach(f=>f())
  await pause(80)
  assert.equal(root.hidden,true)
  nodes['measure-tab-icon'].removeAttribute('aria-current')
  nodes['report-tab-icon'].setAttribute('aria-current','page')
  nodes['report-tab-icon'].onclick()
  nodes['report-tab-content'].value='Measurement note'
  railChange();await pause(100)
  assert.equal(ctx.location.pathname,'/create')
  assert.equal(root.hidden,false)
  assert.equal(nodes['report-tab-content'].parentNode,root)
  assert.equal(nodes['report-tab-content'].value,'Measurement note')
  console.log('Grouped tools, Measure handoff, tooltip exclusion and direct AI report transfer passed.')
  process.exit(0)
 }
 checkDock().catch(e=>{console.error(e.stack.slice(0,600));process.exit(1)})
}else if(process.argv.includes('--routes')){
 const pause=ms=>new Promise(r=>setTimeout(r,ms))
 const restore=async path=>{
  ctx.location.pathname=path
  events.popstate.forEach(f=>f())
  await pause(150)
  assert.equal(ctx.location.pathname,path)
 }
 async function routes(){
   await pause(150)
   assert.equal(ctx.location.pathname,'/library')
   assert.match(lines(root.shadow),/Import photo/)
   clickButton('Menu');await pause(70)
   const menu=nodes['quick-menu']||[...elements].find(e=>e.attrs.id==='quick-menu')
   assert.match(lines(menu),/Students.*Teachers.*Settings/)
   assert.doesNotMatch(lines(menu),/Demo mode|Low power|Reduce motion|Mascots/)
   clickButton('Study');await pause(120)
   assert.equal(ctx.location.pathname,'/study')
   await restore('/scope')
   assert.match(lines(root.shadow),/Teacher access|Scope is napping/)
   await restore('/library')
   assert.match(lines(root.shadow),/Import photo/)
   await restore('/create')
   assert.equal(nodes['report-tab-icon'].clicked,true);assert.equal(root.hidden,false)
   const draft=nodes['report-tab-content']
   assert.equal(draft.slot,'ai-report');assert.equal(draft.parentNode,root)
   draft.value='Saved observation'
   await restore('/library');await restore('/create')
   assert.equal(nodes['report-tab-content'].value,'Saved observation')
   await restore('/study')
   assert.equal(root.hidden,false);assert.match(lines(root.shadow),/Flashcards/)
   await restore('/')
   assert.match(lines(root.shadow),/Open library/)
   console.log('Direct load, menu, route restoration, Scope gate and Create handoff passed.')
   process.exit(0)
 }
 routes().catch(e=>{console.error(e.stack.slice(0,600));process.exit(1)})
}else if(extended){
 const pause=ms=>new Promise(r=>setTimeout(r,ms))
 async function check(){
  await pause(200)
  for(const [button,expected] of [['Study',/Label Lab/],['Label Lab',/real slide/],['Study tools',/Spot It/],['Spot It',/real slide/],['Study tools',/Flashcards/],['Flashcards',/chlorophyll/],['Reveal answer',/Chloroplast/],['Got it',/rigid outer/],['Menu',/Settings/],['Settings',/Teacher PIN/],['Scope',/Start simulation/],['Start simulation',/Slide scan/],['Slide scan',/Histo Scan/]]){
   if(button==='Slide scan'){
    assert.doesNotMatch(lines(root.shadow),/Park/)
    clickButton('Autofocus');await pause(920);assert.match(lines(root.shadow),/Autofocus complete/)
   }
   clickButton(button);await pause(250);assert.match(lines(root.shadow),expected)
  }
  for(const mode of ['Snake Scan','Raster Scan','C-Chip Scan'])assert.ok(lines(root.shadow).includes(mode))
  clickButton('Snake Scan');await pause(100)
  const form=[...elements].reverse().find(el=>el.localName==='form')
  const submit=form.submit||form.Submit
  submit.call(form,{type:form.Submit?'Submit':'submit',target:form,currentTarget:form,preventDefault(){},timeStamp:Date.now()})
  await pause(1200)
  assert.match(lines(root.shadow),/Live preview/);assert.match(lines(root.shadow),/Live stitch/)
  await pause(8400);assert.match(lines(root.shadow),/Simulation finished/)
  console.log('Study, flashcard reveal and grading, settings and simulated Live to scan completion passed.')
  process.exit(0)
 }
 check().catch(e=>{console.error(e.message.slice(0,350));process.exit(1)})
}else{
setTimeout(()=>{
 assert.equal(ctx.location.pathname,'/')
 assert.match(lines(root.shadow),/Open library/)
 assert.equal(nodes['container-left'].inert,true)
 assert.equal([...elements].some(el=>el.localName==='iframe'),false)
 assert.ok(![...elements].some(el=>/characters|samples/.test(el.attrs.src||'')))
 assert.match(lines(root.shadow),/40×/);assert.match(lines(root.shadow),/Motorised stage/);assert.doesNotMatch(lines(root.shadow),/Add a slide/)
 assert.match(lines(root.shadow),/See the world/)
 assert.match(lines(root.shadow),/in a single drop/)
 for(const src of ['microscope','meadow'])assert.ok([...elements].some(el=>el.attrs.src?.endsWith('/field/'+src+'.webp')))
 assert.equal(live.includes('draw'),false)
 assert.doesNotMatch(lines(root.shadow),/Rotate microscope/)
 assert.ok([...elements].some(e=>e.attrs.src?.endsWith("/field/objective.webp")))
 assert.ok(!code.includes("IMG_20261214"))
 root.scrollTo({top:1125})
},220)
function fieldElement(name){return [...elements].reverse().find(x=>x.attrs.class===name)}
setTimeout(()=>{
 assert.equal([...elements].find(e=>e.localName==='header').attrs['data-away'],'')
 const scene=fieldElement('field')
 assert.equal(scene.style['--lens'],'1')
 assert.equal(scene.style['--glass'],'0')
 assert.equal(scene.style['--enter'],'-110vw')
 clickButton('Explore optics')
},360)
setTimeout(()=>{
 assert.equal(fieldElement('field').style['--glass'],'1')
 assert.equal(fieldElement('field').style['--enter'],'0vw')
 root.scrollTo({top:2210})
},760)
setTimeout(()=>{
 assert.equal(fieldElement("field").style["--details"],"1")
 assert.equal(fieldElement("tray"),undefined)
 root.scrollTo(0,0)
},820)
setTimeout(()=>{
 assert.doesNotMatch(lines(root.shadow),/Choose a slide|Explore slides|Onion skin/)
 assert.equal(fieldElement('field').style['--lens'],'0')
 assert.equal([...elements].find(e=>e.localName==='header').attrs['data-away'],undefined)
 live.length=0
 clickButton('Open library')
},880)
setTimeout(()=>{
 assert.equal(live.includes('wipe'),!reduced)
 assert.equal(ctx.location.pathname,'/library')
 assert.match(lines(root.shadow),/Saved microscope slides/)
 clickButton('Saved microscope slides')
},1450)
setTimeout(()=>{
 assert.equal(nodes['gallery-tab-icon'].clicked,true)
 assert.equal(nodes['container-left'].inert,false)
 assert.equal(root.hidden,true)
 nodes['ts-home'].onclick()
 assert.equal(root.hidden,false)
 clickButton('Create')
},2300)
setTimeout(()=>{
 assert.equal(ctx.location.pathname,'/create')
 assert.equal(nodes['report-tab-icon'].clicked,true)
 assert.equal(root.hidden,false)
 assert.equal(nodes['report-tab-content'].slot,'ai-report')
 assert.match(lines(root.shadow),/Home Library Study Scope Create/)
 console.log('Original report opens. Native mount, offline home, illustrated Home, lens zoom, clear unlabelled glass, gallery handoff and return passed. Reduced motion:',reduced)
 process.exit(0)
},3000)

}
