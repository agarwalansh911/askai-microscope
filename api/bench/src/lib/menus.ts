// Render the existing select's options outside scrolling panels. Keep the
// original control, value, form submission and Vue/React event bindings.
export function installMenus(host:HTMLElement){
 const menu=document.createElement('div')
 menu.id='ts-options'
 menu.hidden=true
 menu.setAttribute('role','listbox')
 document.body.append(menu)
 let field:HTMLSelectElement|null=null,index=0,query='',typed=0
 function close(restore=false){
   if(!field)return
   const old=field;field=null
   old.removeAttribute('aria-controls');old.removeAttribute('aria-expanded')
   menu.hidden=true;menu.replaceChildren()
   if(restore)old.focus({preventScroll:true})
 }
 function highlight(i:number){
   const rows=Array.from(menu.children) as HTMLElement[]
   if(!rows[i]||rows[i].hasAttribute('disabled'))return
   index=i
   rows.forEach((r,k)=>{r.tabIndex=k===i?0:-1})
   rows[i].focus({preventScroll:true});rows[i].scrollIntoView({block:'nearest'})
 }
 function show(select:HTMLSelectElement){
   close()
   const options=Array.from(select.options)
   if(!options.some(o=>!o.hidden&&!o.matches(':disabled')))return
   field=select;query=''
   select.focus({preventScroll:true})
   select.setAttribute('aria-controls',menu.id);select.setAttribute('aria-expanded','true')
   menu.setAttribute('aria-label',select.getAttribute('aria-label')||select.labels?.[0]?.firstChild?.textContent?.trim()||'Options')
   options.forEach((o,i)=>{
     const row=document.createElement('button')
     row.type='button';row.textContent=o.label;row.hidden=o.hidden;row.disabled=o.matches(':disabled')||o.hidden
     row.setAttribute('role','option');row.setAttribute('aria-selected',String(o.selected))
     row.onclick=()=>{
       const changed=select.selectedIndex!==i
       select.selectedIndex=i;close(true)
       if(changed)for(const name of ['input','change'])select.dispatchEvent(new Event(name,{bubbles:true,composed:true}))
     }
     menu.append(row)
   })
   const r=select.getBoundingClientRect(),below=innerHeight-r.bottom-16
   const up=below<Math.min(260,options.length*44+20)&&r.top>below
   const w=Math.min(innerWidth-24,Math.max(184,r.width))
   menu.style.cssText='width:'+w+'px;left:'+Math.max(12,Math.min(r.left,innerWidth-w-12))+'px;max-height:'+Math.max(44,Math.min(320,up?r.top-16:below))+'px;'+(up?'bottom:'+(innerHeight-r.top+6):'top:'+(r.bottom+6))+'px'
   menu.hidden=false
   highlight(options.findIndex(o=>o.selected&&!o.hidden&&!o.matches(':disabled'))<0?options.findIndex(o=>!o.hidden&&!o.matches(':disabled')):select.selectedIndex)
 }
 function target(e:Event){
   const el=e.composedPath()[0]
   return el instanceof HTMLSelectElement&&!el.multiple&&el.size<=1&&!el.disabled&&!el.closest('dialog')&&(el.getRootNode()===host.shadowRoot||el.closest('#app'))?el:null
 }
 window.addEventListener('pointerdown',e=>{
   if(e.composedPath().includes(menu))return
   const s=target(e)
   if(!s||e.button!==0||e.pointerType==='touch'){close();return}
   e.preventDefault()
   if(s===field)close(true);else show(s)
 },true)
 window.addEventListener('mousedown',e=>{if(target(e)&&e.button===0&&field)e.preventDefault()},true)
 window.addEventListener('keydown',e=>{
   const s=target(e)
   if(s&&['Enter',' ','ArrowDown','ArrowUp'].includes(e.key)){
     e.preventDefault();e.stopPropagation();show(s);return
   }
   if(!field)return
   if(e.key==='Tab'){close(true);return}
   if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close(true);return}
   if(!e.composedPath().includes(menu))return
   const rows=Array.from(menu.children) as HTMLButtonElement[]
   if(['ArrowUp','ArrowDown','Home','End'].includes(e.key)){
     e.preventDefault();e.stopPropagation()
     const d=e.key==='ArrowUp'||e.key==='End'?-1:1
     let n=e.key==='Home'?-1:e.key==='End'?rows.length:index
     for(let k=0;k<rows.length;k++){n=(n+d+rows.length)%rows.length;if(!rows[n].disabled){highlight(n);break}}
   }else if(e.key.length===1&&e.key!==' '&&!e.ctrlKey&&!e.metaKey){
     query=(Date.now()-typed>600?'':query)+e.key.toLowerCase();typed=Date.now()
     highlight(rows.findIndex(r=>!r.disabled&&r.textContent?.toLowerCase().startsWith(query)))
   }
 },true)
 const dismiss=()=>close()
 window.addEventListener('resize',dismiss);window.addEventListener('blur',dismiss)
 const scroll=(e:Event)=>{if(field&&!e.composedPath().includes(menu))close()}
 window.addEventListener('scroll',scroll,true);host.shadowRoot?.addEventListener('scroll',scroll,true)
}
