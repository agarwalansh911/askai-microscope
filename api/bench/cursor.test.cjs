const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict'),ts=require('typescript')
const events={},queue=new Map()
class Element{
 constructor(tag){this.tag=tag;this.style={setProperty(k,v){this[k]=v}};this.dataset={};this.attrs={};this.isConnected=true;this.offsetWidth=24}
 matches(selectors){return selectors.split(',').includes(this.tag)}
 setAttribute(k,v){this.attrs[k]=v}
 removeAttribute(k){delete this.attrs[k]}
}
const doc={documentElement:new Element('html'),body:{append(el){doc.cursor=el}},createElement:tag=>new Element(tag),addEventListener(k,f){events[k]=f}}
const media={matches:true},ctx={exports:{},Element,document:doc,window:doc,matchMedia:()=>media,MutationObserver:class{observe(){}},requestAnimationFrame(f){queue.set(1,f);return 1},cancelAnimationFrame(k){queue.delete(k)}}
vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/lib/cursor.ts','utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText,ctx)
const host=new Element('div')
ctx.exports.installCursor(host)
const move=(tag,x,buttons=0,pointerType='mouse')=>events.pointermove({pointerType,clientX:x,clientY:20,buttons,composedPath:()=>[new Element('span'),new Element(tag),host]})
move('p',20)
assert.equal(doc.cursor.dataset.mode,'idle')
assert.equal(host.attrs['data-follow'],'')
queue.get(1)(16)
move('button',120)
assert.equal(doc.cursor.dataset.mode,'over')
const position=()=>parseFloat(doc.cursor.style.transform.split('(')[1])
queue.get(1)(32)
const x=position()
assert.ok(x>20&&x<120)
assert.equal(x+parseFloat(doc.cursor.style['--dx']),120)
queue.get(1)(48)
assert.ok(position()>x&&position()<120)
move('button',120,1)
assert.equal(doc.cursor.dataset.mode,'pressed')
for(const tag of ['canvas','textarea','.puck','.view-stage']){
 move(tag,0);assert.equal(host.attrs['data-follow'],undefined)
 move('p',0)
}
move('button',40,0,'touch')
assert.equal(host.attrs['data-follow'],undefined)
doc.documentElement.dataset.tsStill='true'
move('p',0)
assert.equal(host.attrs['data-follow'],undefined)
console.log('Cursor tracking, hover, press, touch, low power and precision fallbacks passed.')
