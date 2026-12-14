const path=require('node:path')
const fs=require('node:fs/promises')
function site(input='http://192.168.0.23:5000'){
 const url=new URL(input)
 if(url.protocol!=='http:'||url.username||url.password||!['/','/index.html'].includes(url.pathname)||url.search)throw Error('Expected the OpenFlexure HTTP site address')
 return url.origin+'/'
}
const types={'.ttf':'font/ttf','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.json':'application/json'}
function offline(root,home){
 const origin=new URL(home).origin
 return async function serve(req){
  const url=new URL(req.url)
  if(url.origin!==origin||req.method!=='GET')return new Response(null,{status:403})
  const file=url.pathname
  if(['/','/index.html','/library','/study','/scope','/create','/settings','/viewer','/scan'].includes(file)){
   // Minimal host for the exact extension used by the live site. No native tabs.
   return new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ThinkScope · Offline</title><div id="app" data-offline="true"><div id="app-content"><div id="switcher-left" hidden></div></div></div><script defer src="/assets/bench.js"></script>',{headers:{'content-type':'text/html; charset=utf-8','content-security-policy':"default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; object-src 'none'; base-uri 'none'"}})
  }
  if(!/^\/assets\/(fonts\/InstrumentSans\.ttf|bench\.(js|css)|theme\.css|manifest\.json|field\/(small)?(microscope|meadow|objective|botany)\.webp|frames\/f_\d{3}\.webp|characters\/[a-z]+\/[a-z]+\.webp|openseadragon-CzP_Un2C\.js|rolldown-runtime-hePW80VL\.js)$/.test(file))return new Response(null,{status:404})
  try{return new Response(await fs.readFile(path.join(root,file)),{headers:{'content-type':types[path.extname(file)]}})}
  catch{return new Response(null,{status:404})}
 }
}
module.exports={site,offline}
