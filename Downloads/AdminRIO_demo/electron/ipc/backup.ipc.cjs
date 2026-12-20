const { ipcMain, dialog } = require('electron');
const db = require('../database/connection.cjs');
function registrarBackupHandlers() {
  ipcMain.handle('backup:exportar', async () => {
    const r=await dialog.showSaveDialog({title:'Guardar copia de seguridad',defaultPath:'gestion-local-respaldo.db',filters:[{name:'Base de datos SQLite',extensions:['db']}]});
    if(r.canceled||!r.filePath)return {cancelado:true};
    await db.backup(r.filePath); return {cancelado:false,ruta:r.filePath};
  });
}
module.exports={registrarBackupHandlers};
