// Optional release step. The optimized WebPs ship with the app.
const sharp=require('sharp')
for(const [name,width] of Object.entries({microscope:780,meadow:1080,objective:960,botany:840})){
 sharp('assets/field/'+name+'.webp').resize({width,withoutEnlargement:true}).webp({quality:82}).toFile('assets/field/small'+name+'.webp').catch(e=>{console.error(e);process.exitCode=1})
}
