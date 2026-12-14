import {create} from 'zustand'
type Options={demo:boolean;low:boolean;reduce:boolean}
export type Mode='full'|'quiet'|'off'
function read(key:string){try{return localStorage.getItem('ts.'+key)}catch{return null}}
function save(key:string,v:string){try{localStorage.setItem('ts.'+key,v)}catch{/* Session only */}}
const mode=read('mode')
export const useSettings=create<Options & {mode:Mode;setMode:(v:Mode)=>void;toggle:(key:keyof Options)=>void}>((set,get)=>({
 demo:read('demo')==='true',low:read('low')==='true',reduce:read('reduce')==='true',
 mode:mode==='quiet'||mode==='off'?mode:'full',
 setMode(v){save('mode',v);set({mode:v})},
 toggle(key){const next=!get()[key];set({[key]:next});save(key,String(next))}
}))
