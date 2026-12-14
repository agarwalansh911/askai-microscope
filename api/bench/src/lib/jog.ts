import type {Position,Device} from './scope'
export const zero=():Position=>({x:0,y:0,z:0})
export const MAX_JOG=200
const period=125
// Normalised offsets, positive Y upwards. Keep the centre steady and give
// the focus wheel a finer response over the first half of its travel.
export function displacement(x:number,y:number,focus:boolean,fine=false):Position{
 if(focus)x=0
 const radius=Math.hypot(x,y)
 if(radius<=.04)return zero()
 const travel=(Math.min(radius,1)-.04)/.96
 const scale=fine?20:MAX_JOG
 const steps=Math.max(1,Math.round(scale*(focus?travel*travel:travel)))
 return focus?{x:0,y:0,z:Math.sign(y)*steps}:
  {x:Math.round(x/radius*steps),y:Math.round(y/radius*steps),z:0}
}
function moving(p:Position){return !!(p.x||p.y||p.z)}

// Send the first displacement immediately. Position reads are telemetry,
// never a prerequisite for every repeat. Do not queue motor commands.
export class Jog {
 private timer=0
 private active=false
 private outstanding=false
 private reading=false
 private sent=-Infinity
 private generation=0
 private target=zero()
 private stopping=0

 get busy(){return this.active||this.outstanding||this.stopping>0}
 constructor(private device:Device,private update:(p:Position)=>void,private fault:(message:string)=>void){}
 start(delta:Position){
  if(this.busy)return false
  this.active=true
  ++this.generation
  this.target=delta
  this.schedule()
  return true
 }
 change(delta:Position){
  if(!this.active)return
  const wasMoving=moving(this.target)
  this.target=delta
  if(!moving(delta)&&wasMoving){
   clearTimeout(this.timer);this.timer=0
   ++this.generation
   this.sendStop()
  }else this.schedule()
 }
 private schedule(){
  if(!this.active||this.timer||this.outstanding||this.stopping||!moving(this.target))return
  const delay=period-(performance.now()-this.sent)
  if(delay<=0){void this.tick();return}
  this.timer=window.setTimeout(()=>{this.timer=0;this.schedule()},Math.ceil(delay))
 }
 private async refresh(id:number){
  if(this.reading)return
  this.reading=true
  try{
   const p=await this.device.position()
   if(id===this.generation)this.update(p)
  }catch(e){if(id===this.generation){this.stop();this.fault(String(e))}}
  finally{this.reading=false}
 }
 private async tick(){
  const id=this.generation
  this.outstanding=true
  this.sent=performance.now()
  try{
   await this.device.jog(this.target)
   if(id===this.generation)void this.refresh(id)
  }catch(e){if(id===this.generation){this.stop();this.fault(String(e))}}
  finally{
   if(id!==this.generation)this.sendStop()
   this.outstanding=false
   this.schedule()
  }
 }
 private sendStop(){
  this.stopping++
  void this.device.stop().catch(()=>this.fault('Stop could not be confirmed. Check the microscope.')).finally(()=>{
   this.stopping--;this.schedule()
  })
 }
 stop(){
  if(!this.active)return
  clearTimeout(this.timer);this.timer=0;this.active=false
  this.generation++;this.target=zero();this.sendStop()
 }
}
