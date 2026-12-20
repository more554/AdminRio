const db = require('../connection.cjs');
function listar() { return db.prepare(`SELECT s.*, e.nombre || ' ' || e.apellido AS empleado_nombre FROM pagos_sueldos s JOIN empleados e ON e.id=s.empleado_id ORDER BY s.periodo DESC, s.id DESC`).all(); }
function crear(p) { return db.prepare(`INSERT INTO pagos_sueldos (empleado_id,periodo,monto,fecha_pago,estado,observaciones) VALUES (@empleado_id,@periodo,@monto,@fecha_pago,@estado,@observaciones)`).run(p); }
function actualizarEstado(id, estado, fecha_pago) { return db.prepare('UPDATE pagos_sueldos SET estado=?, fecha_pago=? WHERE id=?').run(estado, fecha_pago, id); }
module.exports = { listar, crear, actualizarEstado };
