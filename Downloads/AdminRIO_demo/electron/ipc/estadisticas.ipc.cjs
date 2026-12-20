const { ipcMain } = require('electron');
const repo = require('../database/repositories/estadisticas.repository.cjs');
function registrarEstadisticasHandlers() {
  ipcMain.handle('estadisticas:resumen', (_, fecha) => repo.resumen(fecha));
  ipcMain.handle('estadisticas:movimientos', (_, fecha) => repo.movimientos(fecha));
}
module.exports = { registrarEstadisticasHandlers };
