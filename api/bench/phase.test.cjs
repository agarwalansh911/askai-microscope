const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm')
const src=fs.readFileSync('assets/bench.js','utf8')
const ctx={localStorage:{getItem:()=>null},console,URL,Blob,AbortController,setTimeout,clearTimeout,setInterval,clearInterval,performance,
 document:{currentScript:{src:'http://192.168.0.23:5000/assets/test/bench.js'}},matchMedia:()=>({matches:false})}
ctx.window=ctx.self=ctx
vm.runInNewContext(src.replace('resolve("main")','window.modulesForTest=resolve'),ctx)
const load=ctx.modulesForTest
const {scope,dataPath,gallery}=load('lib/scope')
const {plan}=load('lib/tiles')
const {Jog,zero,displacement}=load('lib/jog')
const {MockScope}=load('lib/mockScope')
const {scaleInfo,distance}=load('features/Viewer')
const wait=ms=>new Promise(r=>setTimeout(r,ms))
async function test(){
 const paths=plan(513,256,256,1)
 assert.equal(paths.at(-1),'10/2_0')
 assert.equal(paths.length,14)
 assert.throws(()=>plan(1,1,0,0))
 assert.throws(()=>plan(90000,90000,256,0))
 assert.equal(distance({x:0,y:1},{x:3,y:5}),5)
 assert.equal(scaleInfo(1).label,'100 px')
 assert.equal(scaleInfo(1,.5).label,'50 µm')
 const bcrypt=load('bcryptjs').default
 const hash=bcrypt.hashSync('12345678','$2b$04$1Fm9Vg5XlW9L.xTIGVqRne')
 ctx.fetch=async url=>{assert.match(url,/teacher.json$/);return Response.json({hash})}
 const {verifyPin}=load('lib/pin')
 assert.equal(await verifyPin('00000000'),false)
 assert.equal(await verifyPin('12345678'),true)
 const calls=[]
 ctx.fetch=async (url,options)=>{
   calls.push([url,options.body&&JSON.parse(options.body)])
   if(url.endsWith('position'))return Response.json(zero())
   if(url.endsWith('list_data'))return Response.json([{path:'camera/a.jpeg',card_type:'Capture'},{path:'empty'}])
   if(url.endsWith('/output'))return new Response(new Blob(['fixture'],{type:'image/jpeg'}))
   return Response.json({id:'job',status:url.endsWith('camera/capture')?'running':'completed'})
 }
 assert.throws(()=>dataPath('../bad'))
 assert.equal(dataPath('camera/a b.jpg'),'data/camera/a%20b.jpg')
 await assert.rejects(()=>scope.jog({x:4000,y:0,z:0}))
 assert.equal(calls.length,0)
 assert.equal((await gallery()).length,1)
 assert.equal((await scope.position()).x,0)
 for(const [x,y,focus,expected] of [
  [1,0,false,[200,0,0]],[-1,0,false,[-200,0,0]],[0,1,false,[0,200,0]],[0,-1,false,[0,-200,0]],
  [0,1,true,[0,0,200]],[0,-1,true,[0,0,-200]],[1,1,false,[141,141,0]]
 ]){
  const delta=displacement(x,y,focus)
  assert.deepEqual(Object.values(delta),expected)
  await scope.jog(delta)
  assert.deepEqual(Object.values(calls.at(-1)[1]),expected)
 }
 assert.equal(displacement(0,1,true,true).z,20)
 assert.equal(displacement(-1,0,false,true).x,-20)
 assert.equal(displacement(0,.5,true).z,46)
 assert.equal(displacement(.03,0,false).x,0)
 await assert.rejects(()=>scope.jog({x:0,y:0,z:201}))
 await scope.stop()
 assert.deepEqual(calls.at(-1),['/api/v3/stage/jog',{stop:true}])
 await scope.autofocus();await scope.park()
 assert.equal((await scope.capture(true)).type,'image/jpeg')
 assert.equal(calls.at(-3)[1].retain_image,true)
 assert.equal(calls.at(-1)[0],'/api/v3/action_invocations/job/output')
 ctx.fetch=async()=>Response.json({x:0})
 await assert.rejects(scope.position)
 ctx.fetch=async()=>{throw Error('Unexpected network access')}
 const demo=new MockScope()
 await demo.jog({x:50,y:1,z:-5})
 assert.equal((await demo.position()).x,50)
 await demo.park();assert.equal((await demo.position()).x,0)
 await assert.rejects(()=>demo.capture())
 let stops=0,moves=0,complete,fault=''
 const device={position:async()=>zero(),jog:()=>{moves++;return new Promise(r=>complete=r)},stop:async()=>{stops++}}
 const jog=new Jog(device,()=>{},m=>fault=m)
 jog.start({x:1,y:0,z:0});await wait(270);assert.equal(moves,1)
 jog.stop();assert.equal(stops,1);assert.equal(jog.busy,true);complete();await wait(10)
 assert.equal(stops,2);assert.equal(jog.busy,false)
 device.position=async()=>({x:30000,y:-30000,z:20000})
 jog.start({x:3,y:-3,z:2});await wait(15)
 assert.equal(fault,'');assert.equal(moves,2);jog.stop();complete();await wait(10)
 // Use a deterministic clock to catch lost repeats and delayed starts.
 let clock=0,nextId=0,reads=0,brakes=0
 const jobs=new Map(),times=[]
 ctx.performance={now:()=>clock}
 ctx.setTimeout=(fn,ms)=>{jobs.set(++nextId,{fn,at:clock+ms});return nextId}
 ctx.clearTimeout=id=>jobs.delete(id)
 const advance=async time=>{
  clock=time
  for(const [id,job] of jobs)if(job.at<=clock){jobs.delete(id);job.fn()}
  await wait(0)
 }
 const drive=new Jog({
   position:()=>{reads++;return new Promise(()=>{})},
   jog:async d=>times.push([clock,d.x,d.z]),stop:async()=>{brakes++}
 },()=>{},assert.fail)
 drive.start(zero())
 drive.change(displacement(1,0,false))
 assert.deepEqual(times,[[0,200,0]])
 await advance(0)
 for(let t=125;t<=875;t+=125)await advance(t)
 assert.equal(times.length,8);assert.equal(reads,1)
 drive.change(zero());assert.equal(brakes,1)
 await advance(1010);assert.equal(times.length,8)
 drive.change(displacement(-1,0,false))
 assert.deepEqual(times.at(-1),[1010,-200,0])
 drive.stop()
 await advance(1500);assert.equal(times.length,9)
 console.log('200-step XYZ jogs, fine mode, immediate start, held speed, centre stop and reversal passed.')
 console.log('PIN, tile planning, calibration, v3 requests, demo isolation, jog release and continuous travel passed.')
}
test().catch(e=>{console.error(e);process.exit(1)})
