import {readPosition} from './scope'

// Recheck the device even when Wi-Fi is up. Cached UI and navigator.onLine
// cannot tell whether the physical microscope answers.
export function watchScope(change:(online:boolean)=>void){
 let checking=false
 async function check(){
  if(checking||document.hidden)return
  checking=true
  let online=false
  for(let attempt=0;attempt<2;attempt++){
   try{await readPosition(attempt?3000:5000);online=true;break}
   catch{if(!attempt)await new Promise(resolve=>setTimeout(resolve,90))}
  }
  checking=false
  change(online)
 }
 document.addEventListener('visibilitychange',check)
 window.addEventListener('online',check)
 window.addEventListener('pageshow',check)
 window.addEventListener('ts-recheck',check)
 window.setInterval(check,6000)
 void check()
}

let announced=false
const key='ts.disconnected'
export function offlineNotice(online:boolean){
 try{announced=sessionStorage.getItem(key)==='yes'}catch{}
 if(online){
  announced=false
  try{sessionStorage.removeItem(key)}catch{}
 }else if(!announced){
  announced=true
  try{sessionStorage.setItem(key,'yes')}catch{}
  return 'Microscope offline. It may be powered off or disconnected. Saved slides and Study are still available.'
 }
 return ''
}
