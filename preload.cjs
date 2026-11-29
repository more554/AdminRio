const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('gestion', {
    listarGastos: () => ipcRenderer.invoke('gastos:listar'),
    guardarGasto: (datos) => ipcRenderer.invoke('gastos:guardar', datos)
});
