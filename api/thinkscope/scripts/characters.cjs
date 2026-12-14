// Original vector toy studies. Each pose is independent and replaceable.
const fs=require('node:fs'), sharp=require('sharp')
const palettes={tardi:['#ffc3e1','#f260af','#a11570'],pip:['#fff9a1','#ffd23f','#f38718'],blobby:['#ccfff1','#7fe0b0','#1e9977'],eugi:['#edffa3','#84e186','#11855d'],vox:['#cafdaf','#6fda91','#238962'],cellie:['#e3ffb2','#99eb89','#34865d'],scopey:['#fd96d2','#c2379d','#731053']}
const el=(x,y,rx,ry,fill='url(#skin)',extra='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`
const line=(d,color='#291629',width=4)=>`<path d="${d}" stroke="${color}" stroke-linecap="round" stroke-linejoin="round" stroke-width="${width}" fill="none"/>`
function draw(name,mood){
 const [light,mid,deep]=palettes[name],scope=name==='scopey',tardi=name==='tardi'
 const closed=['happy','blink','sleepy'].includes(mood),cheer=mood==='cheer',sad=mood==='sad'
 const grad=(id,a,b,c)=>`<radialGradient id="${id}" cx=".33" cy=".19" r=".85"><stop stop-color="${a}"/><stop offset=".58" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`
 let svg='<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 240 240"><defs>'+grad('skin',light,mid,deep)+grad('eye','#60415a','#28182c','#0e0c14')+grad('pink','#fff1ed','#ffc4d8','#f18ba9')+grad('foot','#fff292','#ffa237','#e85a15')+grad('dark','#65616e','#302e38','#111016')+'</defs>'
 if(tardi){
   svg+=el(120,152,75,70)+el(120,141,81,55)+el(120,173,53,44,'url(#pink)')
   for(const s of [-1,1]){
     for(let i=3;i>=0;i--){
       const x=120+s*[81,70,56,34][i],y=[133,165,192,209][i]
       const rot=s*(i===0?(cheer||s===1?-133:-48):[-30,-56,-35,-14][i])
       svg+='<g transform="translate('+x+' '+y+') rotate('+rot+')">'+el(0,0,19,27)
       for(const n of [-1,0,1])svg+=el(9*n,20-Math.abs(n)*2,5,7,'url(#foot)')
       svg+='</g>'
     }
   }
   svg+=el(119,93,94,80)+el(120,96,91,76)+el(120,109,76,60,'url(#pink)')
   svg+=el(91,36,17,6,'white','opacity=".49" transform="rotate(-19 91 36)"')+el(119,29,6,4,'white','opacity=".56"')
   svg+=el(120,127,23,17,'url(#skin)')
 }else if(scope){
   svg+='<rect x="35" y="172" width="171" height="48" rx="19" fill="url(#dark)"/><rect x="51" y="84" width="138" height="108" rx="24" fill="url(#skin)"/><path d="M61 57V22L164 9Q185 9 185 40V96H145V60Z" fill="url(#dark)"/>'
   svg+=el(103,64,27,16,'url(#dark)')+el(193,138,23,24,'url(#foot)')+el(121,111,52,51,'url(#dark)')+el(121,111,41,40,'white')
 }else if(name==='pip'){
   for(let i=0;i<46;i++){const a=i*Math.PI/23;svg+=line('M'+(120+73*Math.cos(a))+' '+(120+95*Math.sin(a))+'l'+14*Math.cos(a)+' '+14*Math.sin(a),'#ffc245',5)}
   svg+=el(120,120,78,100)+el(144,54,17,14,'#fff9be')+el(80,171,13,13,'#ea9923')
 }else if(name==='blobby'){
   svg+='<path fill="url(#skin)" d="M30 99Q-6 34 67 49C97 62 127 0 161 27S154 73 202 81Q249 93 215 135C179 157 233 188 195 208Q170 223 144 203C104 168 84 250 48 209S68 159 24 145Q2 130 30 99"/>'
   svg+=el(146,59,21,18,'#58beac')+el(71,166,14,12,'#bbffe7')
 }else if(name==='cellie'){
   svg+='<rect x="18" y="34" width="204" height="188" rx="54" fill="url(#skin)"/><rect x="35" y="47" width="170" height="155" rx="40" fill="#c6f5eb"/>'
   svg+=el(120,47,42,30,'#9c61ba')
   for(let i=0;i<4;i++)svg+=el(62+i*38,175,15,8,'url(#skin)')
 }else if(name==='vox'){
   svg+=el(120,120,105,105)
   for(let i=0;i<23;i++)svg+=el(120+87*Math.sin(i*2*Math.PI/23),120+87*Math.cos(i*2*Math.PI/23),12,12)
   svg+=el(103,165,22,22)+el(148,161,12,12)
 }else{
   svg+=line('M115 53Q116 11 182 20T225 4',mid,6)+'<path d="M120 32C219 32 199 160 120 232C38 157 28 32 120 32" fill="url(#skin)"/>'+el(156,74,11,10,'#e0525e')
   for(let i=0;i<3;i++)svg+=el(98+22*i,165,8,13,'#299558')
 }
 for(const x of scope?[120]:[84,156]){
   const y=scope?110:104,r=scope?30:mood==='wow'?24:19
   if(!scope)svg+=el(x+(x<120?-14:14),y+22,14,7,'#f46a8a','opacity=".66"')
   if(closed)svg+=line('M'+(x-14)+' '+y+'q14 '+(mood==='happy'?-20:14)+' 28 0','#241326',6)
   else{
     svg+=el(x,y,r,r+3,'url(#eye)')+el(x-6,y-8-(mood==='thinking'?5:0),r*.35,r*.35,'white')+el(x+7,y+7,3,3,'white')
     if(sad)svg+=el(x+8,y+25,4,7,'#98d5ef')
   }
 }
 const y=scope?170:130
 if(cheer||mood==='wow')svg+=el(120,y,cheer?14:9,12,'#331529')+el(120,y+7,cheer?9:6,4,'#f37f9f')
 else svg+=line('M110 '+y+'q10 '+(sad?-12:closed?4:13)+' 20 0')
 return svg+'</svg>'
}
;(async()=>{for(const name in palettes){
 const dir='public/characters/'+name
 fs.mkdirSync(dir,{recursive:true})
 for(const mood of ['idle','happy','blink','cheer','sleepy','wow','thinking','sad'])
 await sharp(Buffer.from(draw(name,mood))).resize(name==='tardi'?448:240).webp({quality:89}).toFile(dir+'/'+mood+'.webp')
}})()
