// Export the individual transparent atlas cells as web assets.
const sharp=require('sharp'),fs=require('fs')
const sheets=[
 ['idle','happy','wow','sleepy','thinking','sad','cheer','blink'].map(n=>'tardi/'+n),
 ['scopey/idle','scopey/sleepy','pip/idle','blobby/idle','eugi/idle','vox/idle','cellie/idle','scopey/happy']
]
async function cut(file,n){
 const {width:w,height:h,hasAlpha}=await sharp(file).metadata()
 if(!hasAlpha)throw Error('Atlas has no alpha channel')
 console.log(w,h)
 for(let i=0;i<8;i++){
 const name=sheets[n][i],dir='assets/characters/'+name.split('/')[0]
 fs.mkdirSync(dir,{recursive:true})
 const left=Math.round(i%4*w/4),top=Math.round(Math.floor(i/4)*h/2)
 await sharp(file).extract({left,top,width:Math.round((i%4+1)*w/4)-left,height:Math.round((Math.floor(i/4)+1)*h/2)-top}).resize(n?320:448,n?320:448,{fit:'contain',background:'#00000000'}).webp({quality:94,alphaQuality:95}).toFile('assets/characters/'+name+'.webp')
 }
}
cut(process.argv[2],Number(process.argv[3]))
