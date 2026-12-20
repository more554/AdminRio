const db = require('../connection.cjs');
function listar({ desde = '', hasta = '' } = {}) {
  return db.prepare(`SELECT g.*, p.nombre AS proveedor_nombre, e.nombre || ' ' || e.apellido AS empleado_nombre
    FROM gastos g LEFT JOIN proveedores p ON p.id=g.proveedor_id LEFT JOIN empleados e ON e.id=g.empleado_id
    WHERE (@desde='' OR g.fecha>=@desde) AND (@hasta='' OR g.fecha<=@hasta)
    ORDER BY g.fecha DESC, g.id DESC`).all({ desde, hasta });
}
function crear(g) { return db.prepare(`INSERT INTO gastos (proveedor_id,empleado_id,descripcion,categoria,monto,fecha)
  VALUES (@proveedor_id,@empleado_id,@descripcion,@categoria,@monto,@fecha)`).run(g); }
function obtenerResumenPorProveedor(id) { return db.prepare('SELECT COUNT(*) cantidad_gastos, COALESCE(SUM(monto),0) total_gastado, MAX(fecha) ultimo_gasto FROM gastos WHERE proveedor_id=?').get(id); }
function obtenerPorProveedor(id) { return db.prepare('SELECT * FROM gastos WHERE proveedor_id=? ORDER BY fecha DESC,id DESC').all(id); }
module.exports = { listarTodos: () => listar(), listar, crear, obtenerResumenPorProveedor, obtenerPorProveedor };
