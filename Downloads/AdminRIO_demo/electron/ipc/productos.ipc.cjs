const { ipcMain } = require('electron');
const repo = require('../database/repositories/productos.repository.cjs');
function registrarProductosHandlers() {
  ipcMain.handle('productos:listar', () => repo.listar());
  ipcMain.handle('productos:crear', (_, d) => {
    if (!d || typeof d.nombre!=='string' || !d.nombre.trim()) throw new Error('El nombre del producto es obligatorio.');
    for (const campo of ['precio_compra','precio_venta','stock','stock_minimo']) if (!Number.isFinite(d[campo]) || d[campo]<0) throw new Error(`El campo ${campo} no es válido.`);
    return repo.crear({ nombre:d.nombre.trim(), categoria:String(d.categoria||'').trim()||null, codigo:String(d.codigo||'').trim()||null, precio_compra:d.precio_compra, precio_venta:d.precio_venta, stock:d.stock, stock_minimo:d.stock_minimo });
  });
  ipcMain.handle('productos:mover-stock', (_, d) => {
    if (!d || !Number.isInteger(d.producto_id) || !['entrada','salida','ajuste'].includes(d.tipo) || !Number.isFinite(d.cantidad) || d.cantidad<=0) throw new Error('Movimiento de stock inválido.');
    return repo.mover({ producto_id:d.producto_id, tipo:d.tipo, cantidad:d.cantidad, motivo:String(d.motivo||'').trim()||null, fecha:d.fecha });
  });
}
module.exports = { registrarProductosHandlers };
