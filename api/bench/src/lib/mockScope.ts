import type {Device,Position} from './scope'
export class MockScope implements Device{
 private p={x:0,y:0,z:0}
 stream=''
 constructor(private source?:Blob){if(source)this.stream=URL.createObjectURL(source)}
 async position(){return {...this.p}}
 async jog(delta:Position){for(const k of ['x','y','z'] as const)this.p[k]+=delta[k]}
 async stop(){}
 async park(){this.p={x:0,y:0,z:0}}
 async autofocus(){await new Promise(r=>setTimeout(r,700))}
 async capture(){if(!this.source)throw Error('Import a real photo before simulating capture.');return this.source}
 dispose(){if(this.stream)URL.revokeObjectURL(this.stream)}
}

import type {Scanner} from './scope'
export function mockScanner():Scanner{
 let start=0,cancelled=false,selected='histo'
 return {
  async workflows(){return {histo:'Histo Scan',snake:'Snake Scan',raster:'Raster Scan',chip:'C-Chip Scan'}},
  async select(key){selected=key},
  async workflow(){return selected},
  async active(){return start&&!cancelled&&Date.now()-start<9000?'demo':undefined},
  async start(){start=Date.now();cancelled=false;return 'demo'},
  async progress(){
   const elapsed=Date.now()-start
   return {status:cancelled?'cancelled':elapsed>=9000?'completed':'running',image_count:Math.min(20,Math.floor(elapsed/400)),scan_phase:elapsed>=8000?'Stitching':'Scanning'}
  },
  async cancel(){cancelled=true}
 }
}
