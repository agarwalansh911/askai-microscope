const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const code=fs.readFileSync('assets/bench.js','utf8').replace('resolve("main")','window.load=resolve')
const ctx={console,URL,setTimeout,clearTimeout,AbortSignal,AbortController,Blob,Uint8Array,ArrayBuffer,TextEncoder,document:{currentScript:{src:'http://192.168.0.23:5000/assets/bench.js'}}}
ctx.self=ctx.window=ctx
vm.runInNewContext(code,ctx)
const {scanner}=ctx.load('lib/scope'),{snake}=ctx.load('features/Scan')
const {siteAddress}=ctx.load('features/Settings')
let workflow='test-workflow',running=false
async function check(){
 assert.deepEqual(Array.from({length:10},(_,i)=>snake(i,5)),[0,1,2,3,4,9,8,7,6,5])
 assert.equal(siteAddress('http://192.168.0.23:5000'),'http://192.168.0.23:5000/')
 assert.throws(()=>siteAddress('javascript:bad'))
 const calls=[]
 ctx.fetch=async (url,init)=>{
  calls.push([url,init.method||'GET',init.body])
  if(url.endsWith('workflow_display_names'))return Response.json({snake:'Snake Scan'})
  if(url.endsWith('workflow_name')){
   if(init.method==='PUT')workflow=JSON.parse(init.body)
   return Response.json(workflow)
  }
  if(url.endsWith('sample_scan')&&!init.method&&!running)return Response.json([])
  if(url.endsWith('sample_scan'))return Response.json(init.method?[{id:'job'}][0]:[{status:'running',id:'job'}])
  if(url.endsWith('latest_scan_live_details'))return Response.json({image_count:12,scan_phase:'Scanning'})
  if(url.endsWith('job'))return Response.json({status:'running'})
  throw Error('unexpected '+url)
 }
 await assert.rejects(()=>scanner.start('../test'))
 assert.equal(calls.length,0)
 assert.equal(await scanner.workflow(),'test-workflow')
 await assert.rejects(()=>scanner.select('unknown'))
 await scanner.select('snake')
 assert.equal(workflow,'snake')
 running=true
 await assert.rejects(()=>scanner.select('snake'))
 assert.equal(await scanner.active(),'job')
 assert.equal(await scanner.start('demo_01'),'job')
 assert.deepEqual(calls.at(-1),['/api/v3/smart_scan/sample_scan','POST','{"scan_name":"demo_01"}'])
 assert.equal((await scanner.progress('job')).image_count,12)
 await scanner.cancel('job')
 assert.deepEqual(calls.at(-1).slice(0,2),['/api/v3/action_invocations/job','DELETE'])
 const tpl=fs.readFileSync('../pdf_template.html','utf8')
 for(const text of ['InstrumentSans.ttf','{{ title }}','Student Signature','{{ observation','{{ conclusion'])assert.ok(tpl.includes(text),text)
 assert.ok(!code.includes('features/Record'))
 console.log('Scan selection, API, cancellation, snake order, address validation and AI template checks passed.')
}
check().catch(e=>{console.error(e);process.exit(1)})
