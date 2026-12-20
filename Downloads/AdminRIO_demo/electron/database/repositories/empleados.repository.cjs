const db = require('../connection.cjs');

function listar(filtro = '') {
  return db.prepare(`SELECT * FROM empleados
    WHERE nombre LIKE @filtro OR apellido LIKE @filtro OR telefono LIKE @filtro OR email LIKE @filtro OR puesto LIKE @filtro
    ORDER BY estado ASC, apellido ASC, nombre ASC`).all({ filtro: `%${filtro}%` });
}
function obtenerPorId(id) { return db.prepare('SELECT * FROM empleados WHERE id = ?').get(id); }
function crear(e) {
  return db.prepare(`INSERT INTO empleados (nombre, apellido, telefono, email, direccion, fecha_ingreso, puesto, estado)
    VALUES (@nombre, @apellido, @telefono, @email, @direccion, @fecha_ingreso, @puesto, @estado)`).run(e);
}
function actualizar(e) {
  return db.prepare(`UPDATE empleados SET nombre=@nombre, apellido=@apellido, telefono=@telefono, email=@email,
    direccion=@direccion, fecha_ingreso=@fecha_ingreso, puesto=@puesto, estado=@estado, actualizado_en=CURRENT_TIMESTAMP WHERE id=@id`).run(e);
}
function eliminar(id) { return db.prepare('DELETE FROM empleados WHERE id = ?').run(id); }
module.exports = { listar, obtenerPorId, crear, actualizar, eliminar };
