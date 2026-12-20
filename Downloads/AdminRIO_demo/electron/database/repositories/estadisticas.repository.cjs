const db = require('../connection.cjs');
function resumen(fecha) {
  const gastos = db.prepare('SELECT COUNT(*) cantidad, COALESCE(SUM(monto),0) total FROM gastos WHERE fecha=?').get(fecha);
  const ventas = db.prepare('SELECT COUNT(*) cantidad, COALESCE(SUM(importe),0) total FROM ventas WHERE fecha=?').get(fecha);
  return { fecha, gastos, ventas, balance: ventas.total - gastos.total };
}
function movimientos(fecha) {
  return db.prepare(`SELECT 'Gasto' tipo, descripcion detalle, monto importe, fecha, empleado_id FROM gastos WHERE fecha=?
    UNION ALL SELECT 'Venta', 'Venta diaria', importe, fecha, empleado_id FROM ventas WHERE fecha=? ORDER BY fecha DESC`).all(fecha, fecha);
}
module.exports = { resumen, movimientos };
