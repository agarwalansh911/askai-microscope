const assert=require('node:assert/strict')
const {site,offline}=require('./client.cjs')
async function test(){
 const base=site()
 assert.equal(base,'http://192.168.0.23:5000/')
 assert.throws(()=>site('file:///index.html'))
 const serve=offline(__dirname+'/bundle',base)
 const get=path=>serve(new Request(new URL(path,base)))
 for(const path of ['/','/index.html','/library','/study','/scope','/create','/settings','/scan','/viewer'])assert.match(await (await get(path)).text(),/assets\/bench.js/)
 for(const file of ['bench.js','bench.css','manifest.json','field/objective.webp','field/botany.webp','field/meadow.webp','field/microscope.webp','frames/f_000.webp','characters/eugi/idle.webp','openseadragon-CzP_Un2C.js','rolldown-runtime-hePW80VL.js']){
  const r=await get('/assets/'+file)
  assert.equal(r.status,200);assert.ok((await r.arrayBuffer()).byteLength)
 }
 for(const file of ['/assets/teacher.json','/api/v3/stage/position','/assets/samples/foo.svg','/assets/%2e%2e/teacher.json'])assert.equal((await get(file)).status,404)
 assert.equal((await get('http://example.org/index.html')).status,403)
 assert.equal((await serve(new Request(base,{method:'POST'}))).status,403)
 console.log('Desktop URL, offline app assets, blocked device commands and PIN exclusion passed.')
}
test().catch(e=>{console.error(e);process.exit(1)})
