const script=document.currentScript as HTMLScriptElement
export const asset=(path:string)=>new URL(path,script.src).href
export function metadata():Promise<{count:number;explodedOffset:number}>{
 return fetch(asset('manifest.json')).then(r=>r.json())
}
