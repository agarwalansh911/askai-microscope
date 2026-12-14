const {app,BrowserWindow,session,Menu,dialog,net}=require('electron')
const path=require('node:path')
const {site,offline}=require('./client.cjs')
const home=site(process.env.THINKSCOPE_SITE)
let win,local=false,busy=false
async function connect(forceOffline=false){
 if(busy)return
 busy=true
 try{
  const protocol=session.defaultSession.protocol
  if(local){protocol.unhandle('http');local=false}
  let available=false
  if(!forceOffline){
   try{
    const response=await net.fetch(home,{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(4500)})
    available=response.ok&&(await response.text()).includes('<!-- ThinkScope:start -->')
   }catch{}
  }
  if(!available){
   protocol.handle('http',offline(path.join(__dirname,'bundle'),home));local=true
  }
  await win.loadURL(home)
  win.setTitle(local?'ThinkScope · Offline library':'ThinkScope · OpenFlexure')
 }catch(e){dialog.showErrorBox('Could not open ThinkScope',String(e))}
 finally{busy=false}
}
function launch(){
 win=new BrowserWindow({width:1360,height:900,minWidth:360,minHeight:540,backgroundColor:'#fbf9fc',webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false,webSecurity:true,webviewTag:false}})
 win.webContents.setWindowOpenHandler(()=>({action:'deny'}))
 win.webContents.on('will-navigate',(event,destination)=>{
  if(new URL(destination).origin!==new URL(home).origin){event.preventDefault();dialog.showMessageBox(win,{message:'To change desktop address, restart with THINKSCOPE_SITE set to the microscope URL.'})}
 })
 win.webContents.on('will-redirect',(e,url)=>{if(new URL(url).origin!==new URL(home).origin)e.preventDefault()})
 const choose=async offlineMode=>{
  const result=await dialog.showMessageBox(win,{message:'Reload ThinkScope? Finish any live operations first. Running scans continue on the microscope.',buttons:['Stay','Reload'],defaultId:0,cancelId:0})
  if(result.response===1)void connect(offlineMode)
 }
 Menu.setApplicationMenu(Menu.buildFromTemplate([{label:'ThinkScope',submenu:[{label:'Reconnect to microscope',click:()=>choose(false)},{label:'Open offline library',click:()=>choose(true)},{role:'quit'}]},{role:'editMenu'},{label:'Display',submenu:[{role:'resetZoom'},{role:'zoomIn'},{role:'zoomOut'},{role:'togglefullscreen'}]}]))
 void connect()
}
app.whenReady().then(()=>{
 session.defaultSession.setPermissionRequestHandler((_wc,_permission,respond)=>respond(false))
 session.defaultSession.setPermissionCheckHandler(()=>false)
 launch()
 app.on('activate',()=>{if(!BrowserWindow.getAllWindows().length)launch()})
})
app.on('window-all-closed',()=>{if(process.platform!=='darwin')app.quit()})
