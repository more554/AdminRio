const { ipcMain } = require('electron');
const repo = require('../database/repositories/ventas.repository.cjs');
const empleados = require('../database/repositories/empleados.repository.cjs');
const fechaValida = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));
function registrarVentasHandlers() {
  ipcMain.handle('ventas:listar', (_, filtros) => repo.listar(filtros || {}));
  ipcMain.handle('ventas:crear-caja-rapida', (_, d) => {
    if (!d || !fechaValida(d.fecha)) throw new Error('Fecha de venta inválida.');
    if (!Array.isArray(d.items) || d.items.length === 0) throw new Error('Agregá al menos un importe a la venta.');
    const items = d.items.map((item, indice) => {
      const cantidad = Number(item.cantidad);
      const precio = Number(item.precio_unitario_centavos);
      if (!Number.isInteger(cantidad) || cantidad < 1) throw new Error(`Cantidad inválida en la línea ${indice + 1}.`);
      if (!Number.isSafeInteger(precio) || precio < 1) throw new Error(`Precio inválido en la línea ${indice + 1}.`);
      const importe = cantidad * precio;
      if (!Number.isSafeInteger(importe)) throw new Error('El importe de una línea es demasiado grande.');
      return { descripcion: String(item.descripcion || `Artículo ${indice + 1}`).trim().slice(0, 100), cantidad, precio_unitario_centavos: precio, importe_centavos: importe };
    });
    const total_centavos = items.reduce((suma, item) => suma + item.importe_centavos, 0);
    if (!Number.isSafeInteger(total_centavos) || total_centavos < 1) throw new Error('El total de la venta no es válido.');
    const recibido_centavos = Number(d.recibido_centavos);
    if (!Number.isSafeInteger(recibido_centavos) || recibido_centavos < total_centavos) throw new Error('El dinero recibido no alcanza para cubrir el total.');
    return repo.crearCajaRapida({
      fecha: d.fecha, items, total_centavos, recibido_centavos,
      observaciones: String(d.observaciones || '').trim().slice(0, 500) || null
    });
  });
  ipcMain.handle('ventas:detalle', (_, id) => {
    if (!Number.isInteger(id) || id < 1) throw new Error('Venta inválida.');
    return repo.obtenerDetalle(id);
  });
  ipcMain.handle('ventas:crear', (_, d) => {
    if (!d || !fechaValida(d.fecha)) throw new Error('Fecha de venta inválida.');
    if (!Number.isFinite(d.importe) || d.importe<=0) throw new Error('El importe debe ser mayor a cero.');
    if (!Number.isInteger(d.empleado_id) || !empleados.obtenerPorId(d.empleado_id)) throw new Error('Seleccioná el empleado responsable.');
    return repo.crear({ fecha:d.fecha, importe:d.importe, empleado_id:d.empleado_id, observaciones:String(d.observaciones || '').trim() || null });
  });
  ipcMain.handle('ventas:resumen-dia', (_, fecha) => { if (!fechaValida(fecha)) throw new Error('Fecha inválida.'); return repo.resumenDia(fecha); });
}
module.exports = { registrarVentasHandlers };
