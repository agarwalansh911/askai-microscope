import bcrypt from 'bcryptjs'
import {asset} from './media'
let until=0,tries=0
// UI confirmation only. No PIN or unlock stored by the browser.
export async function verifyPin(code:string){
 if(Date.now()<until)throw Error('Wait 30 seconds before trying again.')
 if(!/^\d{6,12}$/.test(code))return false
 const r=await fetch(asset('teacher.json'),{cache:'no-store'})
 if(!r.ok)throw Error('Teacher PIN is not configured. Run the site installer on the Jetson.')
 const {hash}=await r.json()
 if(!hash)throw Error('Teacher PIN is not configured.')
 const local=JSON.parse(localStorage.getItem("ts.localGate")||"null")
 const match=await bcrypt.compare(code,local?.base===hash?local.hash:hash)
 if(match)verifiedBase=hash
 if(match)tries=0
 else if(++tries>=5){tries=0;until=Date.now()+30000}
 return match
}

export async function changePin(current:string,next:string){
 if(!/^\d{6,12}$/.test(next))throw Error('Use 6 to 12 digits.')
 if(!await verifyPin(current))throw Error('Current PIN did not match.')
 const hash=await bcrypt.hash(next,12)
 localStorage.setItem('ts.localGate',JSON.stringify({base:verifiedBase,hash}))
}
let verifiedBase=''
