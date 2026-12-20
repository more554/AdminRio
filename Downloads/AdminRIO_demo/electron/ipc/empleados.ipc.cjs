const { ipcMain } = require('electron');
const repo = require('../database/repositories/empleados.repository.cjs');
const fechaValida = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));
function validar(d) {
  if (!d || typeof d.nombre !== 'string' || !d.nombre.trim() || typeof d.apellido !== 'string' || !d.apellido.trim()) throw new Error('Nombre y apellido son obligatorios.');
  if (typeof d.puesto !== 'string' || !d.puesto.trim()) throw new Error('Indicá el puesto o función.');
  if (!fechaValida(d.fecha_ingreso)) throw new Error('La fecha de ingreso no es válida.');
  if (!['activo','inactivo'].includes(d.estado)) throw new Error('Estado laboral inválido.');
  return { nombre:d.nombre.trim(), apellido:d.apellido.trim(), telefono:d.telefono?.trim() || null, email:d.email?.trim() || null, direccion:d.direccion?.trim() || null, fecha_ingreso:d.fecha_ingreso, puesto:d.puesto.trim(), estado:d.estado };
}
function registrarEmpleadosHandlers() {
  ipcMain.handle('empleados:listar', (_, filtro='') => repo.listar(String(filtro).trim()));
  ipcMain.handle('empleados:crear', (_, d) => repo.crear(validar(d)));
  ipcMain.handle('empleados:actualizar', (_, d) => {
    if (!Number.isInteger(d?.id) || d.id <= 0) throw new Error('Empleado inválido.');
    const r=repo.actualizar({...validar(d),id:d.id}); if (!r.changes) throw new Error('No se encontró el empleado.'); return r;
  });
  ipcMain.handle('empleados:eliminar', (_, id) => {
    if (!Number.isInteger(id) || id<=0) throw new Error('Empleado inválido.');
    try { const r=repo.eliminar(id); if (!r.changes) throw new Error('No se encontró el empleado.'); return r; }
    catch (e) { if (String(e.message).includes('FOREIGN KEY')) throw new Error('No se puede eliminar: tiene pagos de sueldo asociados. Cambiá su estado a inactivo.'); throw e; }
  });
}
module.exports = { registrarEmpleadosHandlers };
