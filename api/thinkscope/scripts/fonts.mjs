import {mkdirSync,copyFileSync} from 'node:fs'
mkdirSync('public/fonts',{recursive:true})
for(const family of ['anton','bebas-neue','figtree','jetbrains-mono']){
 const variable=['figtree','jetbrains-mono'].includes(family)
 const dir='node_modules/@fontsource'+(variable?'-variable':'')+'/'+family
 copyFileSync(dir+'/files/'+family+'-latin-'+(variable?'wght':'400')+'-normal.woff2','public/fonts/'+family+'.woff2')
 copyFileSync(dir+'/LICENSE','public/fonts/'+family+'-LICENSE.txt')
}
