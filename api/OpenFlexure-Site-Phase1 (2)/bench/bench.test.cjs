const fs=require('fs'),vm=require('vm')
const code=fs.readFileSync('assets/bench.js','utf8')
const elements=new Set(),live=[],events={}
class Element{
 constructor(name){this.localName=name;this.nodeType=1;this.childNodes=[];this.style={setProperty(){}};this.attrs={};elements.add(this)}
 get firstChild(){return this.childNodes[0]}
 get nextSibling(){const a=this.parentNode?.childNodes;return a?.[a.indexOf(this)+1]}
 insertBefore(c,next){c.remove();c.parentNode=this;this.childNodes.splice(next?this.childNodes.indexOf(next):this.childNodes.length,0,c)}
 removeChild(c){c.remove()}
 remove(){if(this.parentNode){const arr=this.parentNode.childNodes;arr.splice(arr.indexOf(this),1);this.parentNode=null}}
 setAttribute(k,v){this.attrs[k]=v}
 removeAttribute(k){delete this.attrs[k]}
 addEventListener(k,f){this[k]=f}
 removeEventListener(){}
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
 focus(){},scrollTo(){},matches(){return !!this.disabled},
 click(){this.clicked=true;this.onclick?.()}
})
for(const id of ['app','app-content','container-left','switcher-left','view-tab-icon','gallery-tab-icon','ask-ai-tab-icon'])nodes[id]=new Element('div')
nodes['view-tab-icon'].disabled=true
const doc={getElementById:key=>nodes[key],head:new Element('head'),body:new Element('body'),documentElement:{dataset:{}},
 currentScript:{src:'http://192.168.0.23:5000/assets/test/bench.js'},querySelector:()=>null,
 createElementNS:(_,n)=>new Element(n),createElement:n=>new Element(n),createTextNode:data=>Object.assign(new Element('#text'),{nodeType:3,data}),addEventListener(){},removeEventListener(){}}
const ctx={console,URL,URLSearchParams,document:doc,MutationObserver:class{observe(){}disconnect(){}},
 matchMedia:()=>({matches:process.argv.includes('--reduced')}),location:{hash:'',search:''},
 fetch:async url=>{assert.match(url,/\/manifest.json$/);return {json:async()=>require('./assets/manifest.json')}},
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
 const button=[...elements].find(el=>el.localName==='button'&&(lines(el).includes(s)||el.attrs['aria-label']===s))
 assert.ok(button,s)
 const dispatch=button.click!==Element.prototype.click?button.click:button.Click; if(!dispatch)console.log(Object.keys(button));dispatch.call(button,{type:button.Click?'Click':'click',target:button,currentTarget:button,timeStamp:Date.now()})
}
setTimeout(()=>{
 assert.match(lines(root.shadow),/Open library/)
 assert.equal(nodes['container-left'].inert,true)
 assert.equal([...elements].some(el=>el.localName==='iframe'),false)
 assert.ok([...elements].some(el=>el.attrs.src?.endsWith('tardi/idle.webp')))
 assert.ok([...elements].some(el=>el.attrs.src?.endsWith('scopey/sleepy.webp')))
 assert.ok(live.includes('draw'))
 for(const f of events.pointermove||[])f({clientX:900,pointerType:'mouse'})
},550)
setTimeout(()=>{
 assert.equal([...elements].some(el=>el.style.transform==='rotate(6deg)'),!reduced)
 assert.equal(live.filter(k=>k==='draw').length>1,!reduced)
 clickButton('Open library')
},800)
setTimeout(()=>{
 assert.equal(live.includes('wipe'),!reduced)
 assert.match(lines(root.shadow),/Saved microscope slides/)
 clickButton('Saved microscope slides')
},1450)
setTimeout(()=>{
 assert.equal(nodes['gallery-tab-icon'].clicked,true)
 assert.equal(nodes['container-left'].inert,false)
 assert.equal(root.hidden,true)
 nodes['ts-home'].onclick()
 assert.equal(root.hidden,false)
 console.log('Native mount, offline home, character URLs, rotation, gaze, gallery handoff and return passed. Reduced motion:',reduced)
 process.exit(0)
},2100)
