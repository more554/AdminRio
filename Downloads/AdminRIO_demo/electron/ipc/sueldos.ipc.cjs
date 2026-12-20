const { ipcMain } = require('electron');
const repo = require('../database/repositories/sueldos.repository.cjs');
const empleados = require('../database/repositories/empleados.repository.cjs');
const fechaValida = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));
function registrarSueldosHandlers() {
  ipcMain.handle('sueldos:listar', () => repo.listar());
  ipcMain.handle('sueldos:crear', (_, d) => {
    if (!d || !Number.isInteger(d.empleado_id) || !empleados.obtenerPorId(d.empleado_id)) throw new Error('Seleccioná un empleado válido.');
    if (typeof d.periodo !== 'string' || !/^\d{4}-\d{2}$/.test(d.periodo)) throw new Error('Indicá el período en formato AAAA-MM.');
    if (!Number.isFinite(d.monto) || d.monto<=0) throw new Error('El sueldo debe ser mayor a cero.');
    if (!['pendiente','pagado'].includes(d.estado)) throw new Error('Estado de pago inválido.');
    if (d.estado==='pagado' && !fechaValida(d.fecha_pago)) throw new Error('Indicá la fecha de pago.');
    return repo.crear({ empleado_id:d.empleado_id, periodo:d.periodo, monto:d.monto, fecha_pago:d.estado==='pagado'?d.fecha_pago:null, estado:d.estado, observaciones:String(d.observaciones||'').trim()||null });
  });
  ipcMain.handle('sueldos:actualizar-estado', (_, d) => {
    if (!Number.isInteger(d?.id) || !['pendiente','pagado'].includes(d.estado)) throw new Error('Datos inválidos.');
    if (d.estado==='pagado' && !fechaValida(d.fecha_pago)) throw new Error('Indicá la fecha de pago.');
    return repo.actualizarEstado(d.id,d.estado,d.estado==='pagado'?d.fecha_pago:null);
  });
}
module.exports = { registrarSueldosHandlers };
