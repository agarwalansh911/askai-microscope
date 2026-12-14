const fs=require('fs'),vm=require('vm')
const code=fs.readFileSync('ThinkScope.html','utf8').split('<script>')[1].split('</script>')[0]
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
const root=new Element('div')
const ctx={console,URL,document:{getElementById:()=>root,createElementNS:(_,n)=>new Element(n),createElement:n=>new Element(n),createTextNode:data=>Object.assign(new Element('#text'),{nodeType:3,data}),addEventListener(){},removeEventListener(){}},matchMedia:()=>({matches:process.argv.includes("--reduced")}),location:{hash:''},Image:class{naturalWidth=800},addEventListener(k,f){(events[k]??=[]).push(f)},removeEventListener(){},setInterval,clearInterval,setTimeout,clearTimeout,requestAnimationFrame:f=>setTimeout(()=>f(performance.now()),16),cancelAnimationFrame:clearTimeout,performance,scrollTo(){}}
ctx.self=ctx.window=ctx
const lines=e=>[e.data,...e.childNodes.map(lines)].filter(Boolean).join(' ')
process.on('uncaughtException',e=>{console.log(e.message,e.stack.split('\n').filter(l=>l.length<200).slice(0,8));process.exit(1)})
vm.runInNewContext(code,ctx)
const reduced=process.argv.includes('--reduced')
const assert=require('node:assert/strict')
setTimeout(()=>{
 assert.match(lines(root),/Open library/)
 assert.match(lines(root),/Slide of the day/)
 assert.ok(live.includes('draw'))
 for(const f of events.pointermove||[])f({clientX:900,pointerType:'mouse'})
},650)
setTimeout(()=>{
 const tilted=[...elements].some(el=>el.style.transform==='rotate(6deg)')
 assert.equal(tilted,!reduced)
 assert.equal(live.filter(k=>k==='draw').length>1,!reduced)
 ctx.location.hash='#/viewer'
 events.hashchange.forEach(f=>f())
},900)
setTimeout(()=>{
 assert.equal(live.includes('wipe'),!reduced)
 assert.ok(lines(root).includes('Sunflower'))
 assert.match(lines(root),/Back to library/)
 console.log('Passed offline home, canvas, gaze, navigation and transition. Reduced motion =',reduced)
 process.exit(0)
},1750)
