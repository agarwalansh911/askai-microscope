const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const code=fs.readFileSync('assets/bench.js','utf8').replace('resolve("main")','window.load=resolve')
const events={},host={shadowRoot:{addEventListener(){}}}
let menu,focused
class Row{
 constructor(){this.children=[];this.style={}}
 append(el){this.children.push(el)}
 replaceChildren(){this.children=[]}
 setAttribute(k,v){this[k]=v}
 removeAttribute(k){delete this[k]}
 hasAttribute(k){return !!this[k]}
 focus(){focused=this}
 scrollIntoView(){}
}
class Select extends Row{
 constructor(name){
  super();this.name=name;this.size=0;this.selectedIndex=0;this.changes=[]
  this.options=[name+' · All','A','B'].map((label,i)=>({label,selected:i===0,matches:()=>false}))
 }
 getRootNode(){return host.shadowRoot}
 closest(){return null}
 getBoundingClientRect(){return {left:890,width:100,top:this.top,bottom:this.top+40}}
 getAttribute(){return this.name}
 dispatchEvent(e){this.changes.push(e.type)}
}
const ctx={console,setTimeout,clearTimeout,Event,URL,HTMLSelectElement:Select,innerWidth:1000,innerHeight:740,
 addEventListener(k,f){events[k]=f},document:{currentScript:{src:'http://localhost/assets/bench.js'},body:{append(el){menu=el}},createElement:()=>new Row()}}
ctx.self=ctx.window=ctx
vm.runInNewContext(code,ctx)
ctx.load('lib/menus').installMenus(host)
for(const name of ['Class','Subject','Stain','Topic']){
 const s=new Select(name)
 const pointer={pointerType:'mouse',button:0,composedPath:()=>[s],preventDefault(){this.blocked=true}}
 s.top=40;events.pointerdown(pointer)
 assert.ok(pointer.blocked);assert.match(menu.style.cssText,/left:804px.*top:86px/);assert.equal(menu.hidden,false)
 const key=key=>events.keydown({key,composedPath:()=>[focused,menu],preventDefault(){},stopPropagation(){}})
 key('ArrowDown');focused.onclick();assert.equal(s.selectedIndex,1)
 assert.deepEqual(s.changes,['input','change']);assert.equal(menu.hidden,true)
 s.top=680;events.pointerdown(pointer);assert.match(menu.style.cssText,/bottom:66px/)
 key('Escape');assert.equal(menu.hidden,true);assert.equal(focused,s)
}
console.log('Library menus passed placement, keyboard, value change and dismissal tests.')
