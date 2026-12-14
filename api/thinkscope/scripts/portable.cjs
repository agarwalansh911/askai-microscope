const fs=require('fs'),ts=require('typescript'),root=require('path').dirname(require.resolve('preact/package.json'))+'/'
let bundle=''
for(const path of ['dist/preact.umd.js','hooks/dist/hooks.umd.js','compat/dist/compat.umd.js','jsx-runtime/dist/jsxRuntime.umd.js']) bundle+=fs.readFileSync(root+path,'utf8')+'\n;'
bundle+=`
const R=preactCompat, H=preactHooks
function useHash(){const [hash,set]=H.useState(location.hash);H.useLayoutEffect(()=>{const h=()=>set(location.hash);addEventListener('hashchange',h);return ()=>removeEventListener('hashchange',h)},[]);const [pathname,search]=(hash.slice(1)||'/').split('?');return {pathname,search:search||'',key:hash}}
const Context=preact.createContext(null)
const router={HashRouter:({children})=>children,useLocation:()=>H.useContext(Context)||useHash(),useNavigate:()=>path=>location.hash=path,Routes:({children,location})=>{const value=location||H.useContext(Context),rows=preact.toChildArray(children);return preact.h(Context.Provider,{value},(rows.find(x=>x.props.path===value.pathname)||rows.at(-1)).props.element)},Route:()=>null,Link:({to,end,className,...p})=>preact.h('a',{href:'#'+to,className:typeof className==='function'?className({isActive:H.useContext(Context).pathname===to}):className,...p})}
router.NavLink=router.Link
const modules={'react':R,'react-dom/client':{createRoot:el=>({render:v=>R.render(v,el)})},'react/jsx-runtime':jsxRuntime,'react-router-dom':router,'motion/react':{useReducedMotion:()=>matchMedia('(prefers-reduced-motion: reduce)').matches},zustand:{create:init=>{const subs=new Set();let value=init(p=>{value={...value,...p};subs.forEach(fn=>fn(value))},()=>value);return (selector=v=>v)=>{const [s,set]=H.useState(value);H.useLayoutEffect(()=>{subs.add(set);return ()=>subs.delete(set)},[]);return selector(s)}}}}
const files={}
function resolve(path){if(path.endsWith('.css'))return {};if(modules[path])return modules[path];if(!files[path])path+='/index';const obj=modules[path]={};files[path](obj,s=>resolve(s.startsWith('.')?new URL(s,'http://app/'+path).pathname.slice(1):s));return obj}
`
for(const p of fs.readdirSync('src',{recursive:true}).filter(x=>/\.tsx?$/.test(x))){
 const r=ts.transpileModule(fs.readFileSync('src/'+p,'utf8').replaceAll('import.meta.env.DEV','true'),{reportDiagnostics:true,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}})
 if(r.diagnostics.length)console.log(p,r.diagnostics)
 bundle+='files["'+p.replace(/\.tsx?$/,'')+'"]=(exports,require)=>{'+r.outputText+'}\n'
}
const media={}
for(const p of fs.readdirSync('public',{recursive:true}).filter(x=>x.endsWith('.webp'))){
 media[p]='data:image/webp;base64,'+fs.readFileSync('public/'+p).toString('base64')
}
const css=['tokens','base','motion'].map(x=>fs.readFileSync('src/styles/'+x+'.css','utf8')).join('\n').replace(/@font-face.*\n/g,'')
const source='/*'+fs.readFileSync(root+'LICENSE')+'*/\n'+bundle+
'modules["lib/media"]={asset:path=>pictures[path],metadata:async()=>'+
'('+fs.readFileSync('public/scope-frames/manifest.json','utf8')+')};const pictures='+JSON.stringify(media)+';resolve("app/main");'
const html=fs.readFileSync('index.html','utf8').replace('<script type="module" src="/src/app/main.tsx"></script>',()=>'<style>'+css+'</style><script>'+source.replaceAll('</script','<\\/script')+'</script>')
fs.writeFileSync('ThinkScope.html',html)
