import {cpSync,existsSync,readFileSync} from 'node:fs'
const out='../bench/assets/pop'
if(!existsSync('../bench/install.py'))throw Error('Run inside the askai/api/thinkscope checkout')
if(process.argv.includes('--portable'))cpSync('ThinkScope.html',out+'/index.html')
else{
 if(!readFileSync('dist/index.html','utf8').includes('./assets/'))throw Error('Build with relative asset URLs')
 cpSync('dist',out,{recursive:true})
}
