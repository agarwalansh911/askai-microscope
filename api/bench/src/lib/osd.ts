// The microscope already serves the OpenSeadragon ES module and its runtime.
// The generated module exports a lazy CommonJS factory, not the constructor itself.
type Point={x:number;y:number}
export type ViewerAPI={
 world:{getItemAt:(i:number)=>{getContentSize:()=>Point}};destroy():void;addHandler:(name:string,handler:(e:{position:Point;quick:boolean;preventDefaultAction:boolean})=>void)=>void
 viewport:{getZoom:()=>number;getHomeZoom:()=>number;zoomTo:(zoom:number,ref?:null,now?:boolean)=>void;applyConstraints:()=>void;goHome:(now?:boolean)=>void;viewerElementToImageCoordinates:(p:Point)=>Point;imageToViewerElementCoordinates:(p:Point)=>Point;viewportToImageZoom:(zoom:number)=>number}
}
type Factory={ (options:Record<string,unknown>): ViewerAPI;Point:new(x:number,y:number)=>Point;Viewer?:unknown }
let pending:Promise<Factory>|undefined
export function loadOSD(){
 if(!pending){
  const url='/assets/openseadragon-CzP_Un2C.js'
  pending=import(/* @vite-ignore */ url).then(module=>{
   const loader=module.default||module.t
   const osd=loader?.Viewer?loader:loader()
   if(!osd?.Viewer)throw Error('OpenSeadragon unavailable.')
   return osd
  }).catch(error=>{pending=undefined;throw error})
 }
 return pending
}
