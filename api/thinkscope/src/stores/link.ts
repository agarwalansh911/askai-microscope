import {create} from 'zustand'
import {MockScope} from '../lib/mockScope'
import {scope} from '../lib/scope'
type Status='offline'|'searching'|'connected'
let request=0
export const useLink=create<{status:Status;connect:(demo:boolean)=>Promise<void>}>(set=>({
 status:'offline',
 async connect(demo){
  const id=++request
  set({status:'searching'})
  const ok=await (demo?new MockScope():scope).probe().catch(()=>false)
  if(demo)await new Promise(resolve=>setTimeout(resolve,650))
  if(id===request)set({status:ok?'connected':'offline'})
 }
}))
