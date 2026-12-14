// Canvas text shaping keeps names and observations in Indic scripts intact.
export function assemble(pages:Uint8Array[]){
 const parts:BlobPart[]=[], offsets=[0]
 let length=0
 function add(value:string|Uint8Array){
  const bytes=typeof value==='string'?new TextEncoder().encode(value):value
  parts.push(new Uint8Array(bytes).buffer);length+=bytes.length
 }
 function object(id:number,value:string){offsets[id]=length;add(id+' 0 obj\n'+value+'\nendobj\n')}
 add('%PDF-1.4\n')
 object(1,'<< /Type /Catalog /Pages 2 0 R >>')
 object(2,'<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>')
 pages.forEach((page,i)=>{
  const id=3+i*3
  object(id,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Photo '+(id+2)+' 0 R >> >> /Contents '+(id+1)+' 0 R >>')
  const draw='q 595 0 0 842 0 0 cm /Photo Do Q\n'
  object(id+1,'<< /Length '+draw.length+' >>\nstream\n'+draw+'endstream')
  offsets[id+2]=length
  add((id+2)+' 0 obj\n<< /Type /XObject /Subtype /Image /Width 1190 /Height 1684 /BitsPerComponent 8 /ColorSpace /DeviceRGB /Filter /DCTDecode /Length '+page.length+' >>\nstream\n')
  add(page);add('\nendstream\nendobj\n')
 })
 const at=length
 add('xref\n0 '+offsets.length+'\n0000000000 65535 f \n')
 for(const n of offsets.slice(1))add(String(n).padStart(10,'0')+' 00000 n \n')
 add('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+at+'\n%%EOF\n')
 return new Blob(parts,{type:'application/pdf'})
}
export async function reportPDF(title:string,fields:string[][],image?:Blob){
 const canvas=document.createElement('canvas');canvas.width=1190;canvas.height=1684
 const ctx=canvas.getContext('2d')!
 const pages:Uint8Array[]=[]
 let y=0
 function begin(){
  ctx.fillStyle='white';ctx.fillRect(0,0,1190,1684)
  ctx.fillStyle='#ff8a1f';ctx.fillRect(80,78,1030,12)
  ctx.fillStyle='#111016';ctx.font='bold 50px sans-serif';ctx.fillText(title,80,160,1000)
  ctx.font='24px monospace';ctx.fillText('THINKSCOPE   +   '+new Date().toLocaleDateString()+'   /   '+(pages.length+1),80,214)
  y=290
 }
 function finish(){
  const data=atob(canvas.toDataURL('image/jpeg',.93).split(',')[1])
  pages.push(Uint8Array.from(data,c=>c.charCodeAt(0)))
 }
 begin()
 if(image){
  const bmp=await createImageBitmap(image)
  const ratio=Math.min(1030/bmp.width,450/bmp.height)
  ctx.drawImage(bmp,80,y,bmp.width*ratio,bmp.height*ratio)
  y+=bmp.height*ratio+62;bmp.close()
 }
 for(const [label,value] of fields){
  if(y>1460){finish();begin()}
  ctx.font='bold 28px sans-serif';ctx.fillStyle='#902267';ctx.fillText(label,80,y);y+=46
  function line(text:string){
   if(y>1570){finish();begin()}
   ctx.fillStyle='#111016';ctx.font='32px sans-serif';ctx.fillText(text,80,y);y+=47
  }
  ctx.font='32px sans-serif'
  for(const paragraph of value.split('\n')){
   let row=''
   for(const word of paragraph.split(/\s+/)){
    if(row&&ctx.measureText(row+' '+word).width>1020){line(row);row=''}
    if(row)row+=' '
    if(ctx.measureText(word).width>1020){
     for(const ch of word){if(ctx.measureText(row+ch).width>1020){line(row);row=''}row+=ch}
    }else row+=word
   }
   line(row)
  }
  y+=20
 }
 finish()
 return assemble(pages)
}
