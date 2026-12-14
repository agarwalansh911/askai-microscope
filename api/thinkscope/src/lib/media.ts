export const asset=(path:string)=>'./'+path
export function metadata():Promise<{count:number;explodedOffset:number}>{
 return fetch(asset('scope-frames/manifest.json')).then(r=>r.json())
}
