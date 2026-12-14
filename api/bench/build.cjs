const fs=require('fs'),ts=require('typescript'),root=require('path').dirname(require.resolve('preact/package.json'))+'/'
let bundle=fs.readFileSync(require.resolve('bcryptjs/dist/bcrypt.min.js'),'utf8')+'\n;'
for(const path of ['dist/preact.umd.js','hooks/dist/hooks.umd.js','compat/dist/compat.umd.js','jsx-runtime/dist/jsxRuntime.umd.js']) bundle+=fs.readFileSync(root+path,'utf8')+'\n;'
bundle+=`
const {preactCompat:R,preactHooks:H,jsxRuntime}=this
const __nativeImport=url=>import(url)
const modules={'bcryptjs':{default:this.dcodeIO.bcrypt},'dexie':{default:null},'react':R,'react-dom/client':{createRoot:el=>({render:v=>R.render(v,el),unmount:()=>R.render(null,el)})},'react/jsx-runtime':jsxRuntime,'motion/react':{useReducedMotion:()=>matchMedia('(prefers-reduced-motion: reduce)').matches},zustand:{create:init=>{const subs=new Set();let value=init(p=>{value={...value,...p};subs.forEach(fn=>fn(value))},()=>value);return (selector=v=>v)=>{const [s,set]=H.useState(value);H.useLayoutEffect(()=>{subs.add(set);return ()=>subs.delete(set)},[]);return selector(s)}}}}
const files={}
function resolve(path){if(path.endsWith('.css'))return {};if(modules[path])return modules[path];if(!files[path])path+='/index';const obj=modules[path]={};files[path](obj,s=>resolve(s.startsWith('.')?new URL(s,'http://app/'+path).pathname.slice(1):s));return obj}
`
for(const p of fs.readdirSync('src',{recursive:true}).filter(x=>!['components/FrameScrubber.tsx','features/Record.tsx','lib/pdf.ts'].includes(x)&&/\.tsx?$/.test(x))){
 const r=ts.transpileModule(fs.readFileSync('src/'+p,'utf8').replace('import(/* @vite-ignore */ url)','__nativeImport(url)').replaceAll('import.meta.env.DEV','true'),{reportDiagnostics:true,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}})
 if(r.diagnostics.length)throw Error(p+JSON.stringify(r.diagnostics))
 bundle+='files["'+p.replace(/\.tsx?$/,'')+'"]=(exports,require)=>{'+r.outputText+'}\n'
}
fs.writeFileSync('assets/bench.js','/*'+fs.readFileSync(root+'LICENSE')+'*/\n(function(){\n'+bundle+'resolve("main")\n}).call({});\n')
