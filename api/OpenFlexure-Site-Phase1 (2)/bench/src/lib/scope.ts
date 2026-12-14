// Vue owns device operations and connection state. Navigation never simulates a hardware action.
export function enabled(key:string){
 const link=document.getElementById(key+'-tab-icon')
 return link&&!link.matches('.uk-disabled,[aria-disabled="true"],[hidden],:disabled')?link:null
}
export function openTool(key:string,leave:()=>void){
 const link=enabled(key)
 if(!link)return false
 leave()
 link.click()
 link.focus({preventScroll:true})
 return true
}
