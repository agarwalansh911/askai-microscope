import {defineConfig} from 'vite'
export default defineConfig({
  build:{outDir:'assets',emptyOutDir:false,lib:{entry:'src/main.tsx',name:'OpenFlexureHome',formats:['iife'],fileName:()=> 'bench.js'}},
  define:{'process.env.NODE_ENV':JSON.stringify('production')}
})
