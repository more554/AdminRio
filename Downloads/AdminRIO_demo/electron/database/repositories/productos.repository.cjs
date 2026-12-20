const db = require('../connection.cjs');
function listar() { return db.prepare('SELECT * FROM productos WHERE activo=1 ORDER BY nombre').all(); }
function crear(p) { return db.prepare(`INSERT INTO productos (nombre,categoria,codigo,precio_compra,precio_venta,stock,stock_minimo) VALUES (@nombre,@categoria,@codigo,@precio_compra,@precio_venta,@stock,@stock_minimo)`).run(p); }
function mover(m) {
  const tx = db.transaction(() => {
    const producto = db.prepare('SELECT stock FROM productos WHERE id=? AND activo=1').get(m.producto_id);
    if (!producto) throw new Error('Producto inexistente.');
    const nuevo = m.tipo === 'entrada' ? producto.stock + m.cantidad : m.tipo === 'salida' ? producto.stock - m.cantidad : m.cantidad;
    if (nuevo < 0) throw new Error('No hay stock suficiente para esa salida.');
    db.prepare('UPDATE productos SET stock=? WHERE id=?').run(nuevo, m.producto_id);
    db.prepare('INSERT INTO movimientos_stock (producto_id,tipo,cantidad,motivo,fecha) VALUES (@producto_id,@tipo,@cantidad,@motivo,@fecha)').run(m);
  });
  return tx();
}
module.exports = { listar, crear, mover };
