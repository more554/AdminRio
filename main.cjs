const {app,BrowserWindow,ipcMain}=require("electron");
const path=require("path"),fs=require("fs");
const file=()=>path.join(app.getPath("userData"),"movimientos.json");
const read=()=>{try{return JSON.parse(fs.readFileSync(file(),"utf8"))}catch{return []}};
const save=x=>fs.writeFileSync(file(),JSON.stringify(x,null,2));
ipcMain.handle("list",()=>read());
ipcMain.handle("add",(_,m)=>{const a=read();const x={...m,id:Date.now().toString(),importe:Number(m.importe)};if(!x.concepto||!Number.isFinite(x.importe)||x.importe<=0)throw Error("Revisá el concepto y el importe.");a.push(x);save(a);return a});
ipcMain.handle("delete",(_,id)=>{const a=read().filter(x=>x.id!==id);save(a);return a});
function win(){const w=new BrowserWindow({width:1240,height:800,minWidth:850,minHeight:620,webPreferences:{preload:path.join(__dirname,"preload.cjs"),contextIsolation:true,nodeIntegration:false}});w.loadFile("index.html")}
app.whenReady().then(win);app.on("window-all-closed",()=>{if(process.platform!=="darwin")app.quit()});